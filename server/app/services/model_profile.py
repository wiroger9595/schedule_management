"""
模型呼叫參數 profile + 失敗降級規則。

為什麼需要這層：BYOK 讓用戶自己填 base_url / model，把 temperature=0.1、
timeout=8、tool_choice="required"、response_format=json_object 寫死的話，
reasoning 系模型（只吃預設 temperature）、thinking 系模型（8 秒跑不完）、
不支援 tool_choice 的端點會 100% 失敗 —— 而且各家錯誤訊息長相都不一樣。

策略是「已知模型用實測值，未知模型用保守起點，剩下讓對方告訴我們」：
呼叫失敗時看供應商回的錯誤，逐項放寬參數重打，而不是預先猜對方支援什麼。
"""
import re
from dataclasses import dataclass, replace
from typing import Optional, Tuple

# 未知模型光 reasoning 就可能超過 8 秒，會被 _should_skip_provider 的 "timeout"
# 判成連線失敗、整家 provider 被跳過，所以放寬。
_UNKNOWN_TIMEOUT = 30.0

# 內建 cascade 各模型的實測 timeout（秒），見 AIService.__init__。
# 兩個 Cerebras 模型穩態都約 1~3 秒，但冷啟動實測落在 3.2~18.9 秒之間 ——
# timeout 是「放棄改打下一家」的上限而不是目標值，抓太緊只會讓第一次對話
# 白白 fallback，所以照最慘的冷啟動再留一倍餘裕。
_KNOWN_TIMEOUTS = {
    "gpt-oss-120b": 30.0,
    "gemma-4-31b": 30.0,
    "llama-3.3-70b-versatile": 8.0,
    "qwen/qwen-2.5-72b-instruct": 8.0,
    "deepseek/deepseek-chat": 8.0,
}

# qwen3 / qwen-3 都要中，但不能誤中 qwen-2.5 或 qwen32b 這種
_QWEN3_RE = re.compile(r"qwen-?3\b")


@dataclass(frozen=True)
class CallOptions:
    """一次 chat.completions.create 的可降級參數。"""
    tools_enabled: bool = True
    tool_choice: Optional[str] = "required"
    temperature: Optional[float] = 0.1
    json_mode: bool = True          # 只有 tools_enabled=False 時才會送出
    timeout: float = _UNKNOWN_TIMEOUT  # profile_for() 一律會覆寫，這是保守的底
    no_think_directive: bool = False

    def as_kwargs(self, tools: Optional[list] = None) -> dict:
        kwargs: dict = {"timeout": self.timeout}
        if self.temperature is not None:
            kwargs["temperature"] = self.temperature
        if self.tools_enabled and tools:
            kwargs["tools"] = tools
            if self.tool_choice:
                kwargs["tool_choice"] = self.tool_choice
        elif self.json_mode:
            kwargs["response_format"] = {"type": "json_object"}
        if self.no_think_directive:
            kwargs["extra_body"] = {"thinking": {"type": "disabled", "budget_tokens": 0}}
        return kwargs

    def apply_no_think(self, messages: list) -> list:
        """
        Qwen-3 專用：/no_think 是 chat template 層的 directive，各家都吃；
        extra_body 是供應商自訂欄位，Cerebras 可能默默忽略，所以兩個都下。
        """
        if not self.no_think_directive or not messages:
            return messages
        if messages[0].get("role") != "system":
            return messages
        return ([{"role": "system", "content": "/no_think\n" + messages[0]["content"]}]
                + list(messages[1:]))


def profile_for(model: str) -> CallOptions:
    m = (model or "").lower()

    if _QWEN3_RE.search(m):
        return CallOptions(no_think_directive=True,
                           timeout=_KNOWN_TIMEOUTS.get(m, _UNKNOWN_TIMEOUT))

    # 未知模型（BYOK）：只放寬 timeout，其餘維持嚴格起點 —— 支援的模型不該
    # 因為別人不支援而被降級，不支援的會在第一次呼叫就被 classify_failure 接手
    return CallOptions(timeout=_KNOWN_TIMEOUTS.get(m, _UNKNOWN_TIMEOUT))


# 供應商在抱怨「這個參數我不支援」時會出現的字眼。單看參數名不夠：
# "rate limit for tool-use models" 也含 tool，那是限流不是不支援。
_COMPLAINT_HINTS = (
    "not supported", "not support", "unsupported", "unsupport", "isn't supported",
    "invalid", "unrecognized", "unknown", "not permitted", "not allowed",
    "cannot be used", "must be", "only the default", "only supports", "only support",
    "400",
)


def _is_param_complaint(s: str) -> bool:
    return any(h in s for h in _COMPLAINT_HINTS)


def classify_failure(err: Exception, opts: CallOptions) -> Tuple[Optional[CallOptions], str]:
    """
    看錯誤決定要不要放寬某個參數再打一次。
    回傳 (新的 CallOptions, 降級原因)；(None, "") 代表這不是參數問題。

    ⚠️ 呼叫端必須把這個判斷排在「跳過這個 provider」之前。舊版先跳 provider，
    而 skip 的關鍵字含 "unsupported" —— BYOK 只有一個 provider，等於用戶填了
    不支援 tool_choice 的端點就直接看到「AI 忙碌中」，永遠走不到 JSON 退路。
    """
    s = str(err).lower()
    if not _is_param_complaint(s):
        return None, ""

    # temperature 先處理：reasoning 系模型（只接受預設值）最常見，而且放棄
    # temperature 比放棄 tool calling 便宜得多
    if opts.temperature is not None and "temperature" in s:
        return replace(opts, temperature=None), "temperature"

    if opts.tools_enabled and opts.tool_choice and "tool_choice" in s:
        return replace(opts, tool_choice="auto"), "tool_choice=auto"

    if opts.tools_enabled and any(k in s for k in ("tool", "function call", "function_call", "functions")):
        return replace(opts, tools_enabled=False), "tools→JSON mode"

    if opts.json_mode and any(k in s for k in ("response_format", "json_object", "json mode", "json_schema")):
        return replace(opts, json_mode=False), "response_format 拿掉"

    return None, ""
