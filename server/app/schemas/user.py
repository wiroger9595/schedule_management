from pydantic import BaseModel, field_validator
from typing import Optional
from datetime import datetime

# 對應 mobile add_schedule_screen.transportModes 的 value
TRANSPORT_MODES = {"car", "motorcycle", "transit", "bike", "walk"}


class UserRead(BaseModel):
    user_id: str
    email: Optional[str] = None
    full_name: Optional[str] = None
    phone: Optional[str] = None
    line_id: Optional[str] = None
    profile_image_path: Optional[str] = None
    public_id: Optional[str] = None
    language: Optional[str] = None
    status: str = "Y"
    default_sending: Optional[str] = None
    line_user_id: Optional[str] = None
    fcm_token: Optional[str] = None
    default_transport_mode: Optional[str] = None
    default_duration_minutes: Optional[int] = None
    default_reminder_before_start_minutes: Optional[int] = None
    default_reminder_before_leave_minutes: Optional[int] = None
    google_id: Optional[str] = None
    apple_id: Optional[str] = None
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class UserUpdate(BaseModel):
    full_name: Optional[str] = None
    phone: Optional[str] = None
    email: Optional[str] = None
    line_id: Optional[str] = None
    language: Optional[str] = None
    default_sending: Optional[str] = None
    line_user_id: Optional[str] = None
    default_transport_mode: Optional[str] = None
    default_duration_minutes: Optional[int] = None
    default_reminder_before_start_minutes: Optional[int] = None
    default_reminder_before_leave_minutes: Optional[int] = None

    @field_validator("default_transport_mode")
    @classmethod
    def _check_transport_mode(cls, v):
        if v is not None and v not in TRANSPORT_MODES:
            raise ValueError(f"transport mode must be one of {sorted(TRANSPORT_MODES)}")
        return v

    @field_validator(
        "default_duration_minutes",
        "default_reminder_before_start_minutes",
        "default_reminder_before_leave_minutes",
    )
    @classmethod
    def _check_minutes(cls, v):
        # 上限一天：提醒提前量再長就跨日了，多半是誤填
        if v is not None and not (1 <= v <= 1440):
            raise ValueError("minutes must be between 1 and 1440")
        return v


class ProfilePictureUpdate(BaseModel):
    image_url: str
