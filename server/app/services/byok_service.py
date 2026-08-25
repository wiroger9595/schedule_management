"""
BYOK（Bring Your Own Key）— pro 用戶自帶的 OpenAI 相容端點。

支援任意端點意味著 base_url 是用戶輸入的，會被我們的伺服器主動連線，
所以存進 DB 之前一定要擋掉內網位址（SSRF），並實際打一次確認 key 有效。
"""
from __future__ import annotations

import ipaddress
import logging
import socket
from typing import Optional, Tuple
from urllib.parse import urlparse

from openai import APIConnectionError, APIResponseValidationError, APIStatusError, OpenAI
from pydantic import ValidationError

from ..core.crypto import decrypt
from ..models.user import User

logger = logging.getLogger(__name__)

# 驗證只打 GET /models，不跑推論，所以不必為模型冷啟動留餘裕
VERIFY_TIMEOUT_SECONDS = 10.0


def normalize_base_url(raw: str) -> str:
    """
    正規化並檢查 base_url，不合法時 raise ValueError（訊息直接給用戶看）。
    回傳去掉結尾斜線的 URL。
    """
    url = (raw or "").strip().rstrip("/")
    if not url:
        raise ValueError("請填寫 API 位址")

    parsed = urlparse(url)
    if parsed.scheme != "https":
        raise ValueError("API 位址必須是 https 開頭")
    if not parsed.hostname:
        raise ValueError("API 位址格式不正確")

    _reject_internal_host(parsed.hostname)
    return url


def _reject_internal_host(hostname: str):
    """把 hostname 解析成 IP，落在內網 / loopback / 保留網段就拒絕。"""
    try:
        infos = socket.getaddrinfo(hostname, None)
    except socket.gaierror:
        raise ValueError(f"無法解析網域：{hostname}")

    for info in infos:
        ip = ipaddress.ip_address(info[4][0])
        if (ip.is_private or ip.is_loopback or ip.is_link_local
                or ip.is_reserved or ip.is_multicast or ip.is_unspecified):
            raise ValueError("不接受指向內部網路的 API 位址")


def verify_credentials(base_url: str, api_key: str, model: str) -> Tuple[bool, Optional[str]]:
    """
    用 GET /models 確認 key / model 組合可用，回傳 (成功, 錯誤訊息)。
    存進 DB 前一定要跑這個，否則用戶要等到聊天時才發現填錯。

    刻意不打 chat.completions：那會受模型冷啟動、thinking 預算影響而超時，
    還要花用戶的 token，但能得到的結論跟 /models 一樣（key 有效、模型存在）。
    """
    try:
        client = OpenAI(api_key=api_key, base_url=base_url, timeout=VERIFY_TIMEOUT_SECONDS)
        model_ids = [m.id for m in client.models.list().data]
    except APIStatusError as e:
        if e.status_code in (401, 403):
            return False, "API key 無效"
        if e.status_code == 429:
            return False, "這個 key 目前已達供應商的速率上限，請稍後再試"
        # 自架端點 / 代理常常沒實作 /models，不該因此擋掉一組其實能用的設定
        if e.status_code == 404:
            logger.info(f"[BYOK] {base_url} 沒有 /models，略過模型檢查")
            return True, None
        return False, f"連線失敗：{str(e)[:100]}"
    except APIConnectionError as e:
        return False, f"連線失敗：{str(e)[:100]}"
    except (APIResponseValidationError, ValidationError) as e:
        # 回得出東西但不是標準格式，同樣視為「這家不支援 /models」
        logger.info(f"[BYOK] {base_url} 的 /models 格式非標準，略過模型檢查：{str(e)[:200]}")
        return True, None
    except Exception as e:
        logger.info(f"[BYOK] verify failed: {str(e)[:200]}")
        return False, f"連線失敗：{str(e)[:100]}"

    # 清單是空的（部分代理如此）就沒得比對，別誤擋
    if model_ids and not any(mid.lower() == model.lower() for mid in model_ids):
        return False, f"找不到模型 {model}，請確認模型名稱"
    return True, None


def build_provider(user: User) -> Optional[tuple]:
    """
    組出 ai_service 用的 provider tuple (client, model, label)。
    key 解不開（例如加密 secret 被換過）就回 None，呼叫端退回免費額度流程。
    """
    api_key = decrypt(user.ai_api_key_enc)
    if not api_key or not user.ai_base_url or not user.ai_model:
        return None
    return (
        OpenAI(api_key=api_key, base_url=user.ai_base_url),
        user.ai_model,
        f"BYOK/{user.ai_model}",
    )
