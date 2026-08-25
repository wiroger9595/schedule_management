# Backend — CLAUDE.md

## FastAPI Patterns
- Routes in `app/api/endpoints/`, registered in `app/api/router.py`
- DB session via `Depends(get_session)` — never create sessions manually
- Auth via `Depends(get_current_user)` — returns `User` object
- Pydantic schemas in `app/schemas/`, SQLModel models in `app/models/`
- Repository pattern: all DB queries go through `*Repository` classes in `app/repositories/`

## Adding a New Endpoint
1. Add Pydantic schema to `app/schemas/`
2. Add route to existing endpoint file (or new file in `app/api/endpoints/`)
3. Register in `app/api/router.py` if new file

## Adding a DB Column
1. Add field to SQLModel in `app/models/`
2. Add `ALTER TABLE ... ADD COLUMN IF NOT EXISTS ...` to `run_migration.py`
3. Run: `python run_migration.py`

## AI Service (`ai_service.py`)
- Model: `gpt-oss-120b` via Cerebras（備援 `gemma-4-31b`，同一把 key）
- 模型名稱寫死在 `AIService.__init__`，換之前先 `client.models.list()` 確認帳號當下有什麼 ——
  `zai-glm-4.7` 和 `gemini-2.0-flash` 都是被供應商下架後才發現的
- 呼叫參數不要寫在呼叫點，一律走 `model_profile.profile_for()`；供應商回「不支援某參數」
  時 `classify_failure()` 會自動降級重打（BYOK 的未知模型靠這個活）
- `process_conversation(messages, context)` → returns dict with `is_complete`, `title`, `start_time`, `end_time`, `location`, `participants`
- Always strip markdown code fences before `json.loads()`
- Time rule: if user says "下午六點" with no date → use today's date, don't ask

## LangGraph (`schedule_graph.py`)
- `ScheduleState(TypedDict)`: input fields + output fields
- Node `collect_info_node` → calls AI
- Node `validate_location_node` → calls HERE pipeline
- Router `route_after_collect`: only goes to validate_location when `is_complete=True` AND location present
- Singleton: `schedule_graph = _build_graph()`

## HERE Service (`here_service.py`)
- `search_places_enhanced(query, lat, lon, radius)` → 從地圖畫面（radius 公尺）向外環狀擴張：viewport → ×4 → ×16 → 全台，該圈湊滿 5 筆好結果就停；不夠才 Nominatim + Google Places
- 排序是分層的：內圈永遠贏外圈，`_name_score` 只決定同圈內的順序；回傳含 `distance`（距畫面中心公尺）
- `validate_location(name, lat, lon)` → returns `(result, needs_confirm, candidates)`
- `_coords_match_address(address, lat, lon)` → city bbox sanity check
- Taiwan-wide search: `in=circle:23.9,120.9;r=250000` (NOT countryCode)
- Google Places requires `GOOGLE_PLACES_API_KEY` env var

## Push Notifications (`push_service.py`)
- `push_service.send(token, title, body, data)` → never raises, returns bool
- Firebase initialized from `FIREBASE_SERVICE_ACCOUNT_JSON` env var (JSON string) or `GOOGLE_APPLICATION_CREDENTIALS` (file path)

## Subscription / Schedule Quota (`billing.py`)
- 付費買的是「解除行程數量上限」（2026-08-25 改版，舊版是賣 AI 對話次數）
- free：手上同時最多 `FREE_SCHEDULE_LIMIT` 個未取消行程（預設 10）；pro 不限
- 算「目前存在的數量」不是累計，取消/刪除舊行程會釋出名額
- BYOK 不影響行程上限 —— 儲存、推播、地圖 API 成本跟他用誰的 AI 無關
- `schedule_quota_service.can_create(session, user)` → 兩條建立路徑的守門員：
  `POST /schedules`（回 402）與 chat 建立行程處（回 `quota_exceeded=True`）
- AI 對話本身不再計次；`ai_quota_service` 只剩方案判斷 + BYOK provider 解析
- `byok_service.normalize_base_url()` 擋內網位址（SSRF），存檔前 `verify_credentials()` 打 `GET /models` 驗 key + 模型名稱（不跑 completion；端點沒有 /models 就放行）
- plan 由 RevenueCat 維護：`POST /billing/webhook`（即時）+ `POST /billing/sync`（對帳）
- `CANCELLATION` 不收回權益，等 `EXPIRATION`

## Environment Variables
```
DATABASE_URL, SECRET_KEY, CEREBRAS_API_KEY
GEMINI_API_KEY + GEMINI_MODEL  # 兩個都設才會註冊 Gemini 備援；model 名稱不寫死在 code
HERE_API_KEY, GOOGLE_PLACES_API_KEY
FIREBASE_SERVICE_ACCOUNT_JSON (or GOOGLE_APPLICATION_CREDENTIALS)
AI_KEY_ENC_SECRET            # 加密用戶 API key，未設則退回 JWT_SECRET_KEY
FREE_SCHEDULE_LIMIT          # 預設 10（免費版同時保有的行程數上限）
REVENUECAT_WEBHOOK_AUTH      # RevenueCat 後台設的 Authorization header 值
REVENUECAT_SECRET_KEY        # REST API 對帳用（sk_...）
REVENUECAT_ENTITLEMENT_ID    # 預設 pro
```
