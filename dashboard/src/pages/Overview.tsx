import { useEffect, useState } from 'react'
import { api, Stats } from '../api'
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts'
import { PageHeader } from '../components/ui'
import { SCHEDULE_STATUS, statusMeta } from '../status'

const SERIES = [
  { key: '用戶', color: '#13789E' },
  { key: '行程', color: '#8A5A0B' },
] as const

function Figure({ label, value, sub }: { label: string; value: number; sub?: string }) {
  return (
    <div className="bg-card px-7 py-6 min-w-0">
      <p className="text-soft text-sm font-bold">{label}</p>
      <p className="text-[40px] leading-none font-black mt-3 tracking-tight">{value.toLocaleString()}</p>
      <p className="text-soft text-sm font-semibold mt-2 min-h-5">{sub}</p>
    </div>
  )
}

function ChartTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-ink text-white rounded-ctl px-4 py-3 text-sm shadow-lift">
      <p className="font-bold mb-1.5">{label}</p>
      {payload.map((p: any) => (
        <p key={p.dataKey} className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full" style={{ background: p.color }} />
          {p.dataKey} <b className="ml-auto pl-4">{p.value}</b>
        </p>
      ))}
    </div>
  )
}

export default function Overview() {
  const [stats, setStats] = useState<Stats | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    api.stats().then(setStats).catch(e => setError(e.message))
  }, [])

  if (error) return <p role="alert" className="text-danger font-semibold">讀取失敗：{error}</p>
  if (!stats) return <p className="text-soft">載入中…</p>

  const { users, schedules, contacts, attends, charts } = stats

  // Merge daily charts
  const chartData = charts.daily_users.map((d, i) => ({
    date: d.date,
    用戶: d.count,
    行程: charts.daily_schedules[i]?.count ?? 0,
  }))

  // Known statuses first in a stable order, unknown codes after
  const order = Object.keys(SCHEDULE_STATUS)
  const rank = (code: string) => (order.includes(code) ? order.indexOf(code) : order.length)
  const statusEntries = Object.entries(schedules.status_breakdown)
    .sort(([a], [b]) => rank(a) - rank(b))
  const statusMax = Math.max(1, ...statusEntries.map(([, n]) => n))

  return (
    <div className="space-y-6">
      <div>
        <PageHeader title="總覽" />
        <p className="text-soft text-[17px] font-semibold mt-1">
          本週新增 <b className="text-ink">{users.new_this_week.toLocaleString()}</b> 位用戶、<b className="text-ink">{schedules.new_this_week.toLocaleString()}</b> 筆行程。
        </p>
      </div>

      <section className="panel overflow-hidden grid grid-cols-2 xl:grid-cols-4 gap-px bg-line">
        <Figure label="用戶" value={users.total} sub={`本週 +${users.new_this_week} · 本月 +${users.new_this_month}`} />
        <Figure label="行程" value={schedules.total} sub={`本週 +${schedules.new_this_week}`} />
        <Figure label="聯絡人" value={contacts.total} />
        <Figure label="出席紀錄" value={attends.total} />
      </section>

      <div className="grid xl:grid-cols-[1fr_380px] gap-6">
        <section className="panel p-7">
          <div className="flex items-baseline justify-between gap-4 mb-5">
            <h2 className="text-lg font-black">近 14 天新增</h2>
            <ul className="flex gap-5 text-sm font-semibold text-soft">
              {SERIES.map(s => (
                <li key={s.key} className="flex items-center gap-2">
                  <span className="w-3 h-[3px] rounded-full" style={{ background: s.color }} />{s.key}
                </li>
              ))}
            </ul>
          </div>
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={chartData} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
              <CartesianGrid vertical={false} stroke="#F1E7DA" />
              <XAxis dataKey="date" tick={{ fontSize: 12, fill: '#6F625A' }} tickLine={false} axisLine={{ stroke: '#E9DCCB' }} />
              <YAxis tick={{ fontSize: 12, fill: '#6F625A' }} tickLine={false} axisLine={false} allowDecimals={false} />
              <Tooltip content={<ChartTooltip />} cursor={{ stroke: '#D9C8B2', strokeWidth: 1 }} />
              {SERIES.map(s => (
                <Line key={s.key} type="monotone" dataKey={s.key} stroke={s.color} strokeWidth={2} dot={false}
                  activeDot={{ r: 5, stroke: '#fff', strokeWidth: 2 }} />
              ))}
            </LineChart>
          </ResponsiveContainer>
        </section>

        <section className="panel p-7">
          <h2 className="text-lg font-black mb-5">行程狀態</h2>
          {statusEntries.length === 0 ? (
            <p className="text-soft text-sm">還沒有行程。</p>
          ) : (
            <ul className="space-y-3.5">
              {statusEntries.map(([code, count]) => (
                <li key={code} className="grid grid-cols-[88px_1fr_48px] items-center gap-3 text-sm">
                  <span className="font-bold">{statusMeta(code).label}</span>
                  <span className="h-2.5 rounded-full bg-sand overflow-hidden">
                    <span className="block h-full rounded-full bg-ink/80" style={{ width: `${(count / statusMax) * 100}%` }} />
                  </span>
                  <span className="text-right font-bold">{count.toLocaleString()}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  )
}
