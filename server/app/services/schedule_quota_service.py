"""
行程數量額度 — 建立行程前的唯一守門員。

規則
────
- free：手上同時最多 FREE_SCHEDULE_LIMIT 個未取消行程（預設 10）
- pro ：不限

算的是「目前存在的數量」而不是累計建立次數，所以取消或刪掉舊行程就會釋出名額。
自帶 AI key（BYOK）不影響這個限制 —— 行程的儲存、推播、地圖 API 成本都在我們身上，
跟他用誰的 AI 無關。
"""
from __future__ import annotations

import logging
import os
from typing import Optional

from sqlalchemy import func
from sqlmodel import Session, select

from ..models.enums import Status
from ..models.schedule import Schedule
from ..models.user import User
from .ai_quota_service import is_pro

logger = logging.getLogger(__name__)

FREE_SCHEDULE_LIMIT = int(os.getenv("FREE_SCHEDULE_LIMIT", "10"))


def limit_for(user: User) -> Optional[int]:
    """這個用戶的行程數上限；None = 不限。"""
    return None if is_pro(user) else FREE_SCHEDULE_LIMIT


def count_active(session: Session, user_id: str) -> int:
    """使用者自己建立、且尚未取消的行程數。

    只算 user_id（建立者），不算他被邀請參加的 —— 別人的行程不該吃掉他的名額。
    """
    stmt = (
        select(func.count())
        .select_from(Schedule)
        .where(Schedule.user_id == user_id)
        .where(Schedule.status != Status.CANCEL.value)
    )
    return session.exec(stmt).one()


def can_create(session: Session, user: User) -> tuple[bool, int, Optional[int]]:
    """回傳 (可不可以再建一個, 目前數量, 上限)。上限為 None 時一律可建。"""
    limit = limit_for(user)
    used = count_active(session, user.user_id)
    return (limit is None or used < limit), used, limit


def get_status(session: Session, user: User) -> dict:
    """給 GET /billing/status 和前端額度顯示用。"""
    limit = limit_for(user)
    used = count_active(session, user.user_id)
    return {
        "schedule_limit": limit,
        "schedule_used": used,
        "schedule_remaining": None if limit is None else max(0, limit - used),
        # 給 paywall 標示「免費版上限幾個」用，pro 用戶也拿得到
        "free_schedule_limit": FREE_SCHEDULE_LIMIT,
    }


def limit_reached_message(used: int, limit: int) -> str:
    """額度用完時給使用者看的訊息，chat 與 REST 兩條建立路徑共用。"""
    return (
        f"免費版最多只能同時保有 {limit} 個行程（目前 {used} 個）。"
        "取消或刪除用不到的舊行程就能繼續新增，或是訂閱 Pro 解除上限 🙌"
    )
