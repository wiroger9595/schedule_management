"""
訂閱方案判斷 + chat 用的 AI provider 解析。

付費買的是「解除行程數量上限」，計費門檻在 schedule_quota_service —— AI 對話
本身不再計次（2026-08-25 改版前是每月 free 5 / pro 100 次）。這裡只剩兩件事：
判斷 plan 是不是有效的 pro，以及決定這次對話要走用戶自己的端點還是我們的 key。

BYOK（自帶 key）只影響「AI token 誰出錢」，不影響行程數量上限。
"""
from __future__ import annotations

import logging
from datetime import datetime, timezone

from ..models.user import User

logger = logging.getLogger(__name__)


def is_pro(user: User) -> bool:
    """plan 是 pro 且未過期。到期時間由 RevenueCat webhook 維護。"""
    if (user.plan or "free") != "pro":
        return False
    expires = user.plan_expires_at
    if expires is None:
        return True
    # DB 欄位是 TIMESTAMPTZ，但舊資料可能是 naive，統一補上 UTC 再比
    if expires.tzinfo is None:
        expires = expires.replace(tzinfo=timezone.utc)
    return expires > datetime.now(timezone.utc)


def has_own_key(user: User) -> bool:
    return bool(user.ai_api_key_enc and user.ai_base_url and user.ai_model)


def uses_own_key(user: User) -> bool:
    """設好 key 就走自己的端點，不分方案。"""
    return has_own_key(user)


def get_status(user: User) -> dict:
    """方案本身的狀態。行程額度由 schedule_quota_service.get_status 補上。"""
    return {
        "plan": "pro" if is_pro(user) else "free",
        "plan_expires_at": user.plan_expires_at.isoformat() if user.plan_expires_at else None,
        "using_own_key": uses_own_key(user),
    }


def resolve_for_chat(user: User) -> dict:
    """
    決定這次對話走誰的 AI，回傳：
      using_own_key – 是否走用戶自己的端點
      providers     – 傳給 ai_service.process_conversation 的 provider list
                      （None = 用我們預設的 cascade）

    AI 對話本身不再有次數限制，額度守門在建立行程時（schedule_quota_service）。
    """
    if uses_own_key(user):
        from .byok_service import build_provider
        provider = build_provider(user)
        if provider:
            return {"using_own_key": True, "providers": [provider]}
        # key 解不開（加密 secret 換過）→ 當作沒設，退回我們的 key
        logger.warning(f"[quota] user {user.user_id} BYOK key unusable, falling back to our key")

    return {"using_own_key": False, "providers": None}
