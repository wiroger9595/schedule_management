// Schedule status — mirrors server/app/models/enums.py (Status) and mobile ScheduleStatus;
// labels match mobile/assets/i18n/zh-TW.json (status*).
export const SCHEDULE_STATUS: Record<string, { label: string; tone: string }> = {
  PD: { label: '待確認', tone: 'bg-[#FBEFD3] text-[#7A4F08]' },
  AT: { label: '進行中', tone: 'bg-[#DDEFF3] text-[#0F5E7A]' },
  AD: { label: '出席', tone: 'bg-[#DDF0E4] text-[#22693F]' },
  NG: { label: '不參加', tone: 'bg-danger-tint text-danger' },
  NA: { label: '未出席', tone: 'bg-sand text-soft' },
  CL: { label: '已取消', tone: 'bg-sand text-soft line-through decoration-1' },
  CS: { label: '即將開始', tone: 'bg-[#ECE3F5] text-[#5D3E8A]' },
}

export function statusMeta(code: string) {
  return SCHEDULE_STATUS[code] ?? { label: code, tone: 'bg-sand text-soft' }
}
