import { api, ScheduleRow } from '../api'
import { Search, X } from 'lucide-react'
import { SearchField, DateRange, PageHeader, TableState, Pager, StatusPill } from '../components/ui'
import { SCHEDULE_STATUS } from '../status'
import { usePagedFilters } from '../usePagedFilters'
import { fmtDate, fmtDateTime } from '../format'

const STATUS_OPTIONS = [
  { value: '', label: '全部狀態' },
  ...Object.entries(SCHEDULE_STATUS).map(([value, { label }]) => ({ value, label })),
]

const EMPTY = { q: '', status: '', dateFrom: '', dateTo: '', createdFrom: '', createdTo: '' }

const fetchSchedules = (page: number, f: typeof EMPTY) =>
  api.schedules(page, f.q, f.status, f.dateFrom, f.dateTo, f.createdFrom, f.createdTo)

export default function Schedules() {
  const { items, total, page, setPage, totalPages, loading, error, input, setField, apply, reset, hasFilter } =
    usePagedFilters<typeof EMPTY, ScheduleRow>(EMPTY, fetchSchedules)

  return (
    <div className="space-y-6">
      <PageHeader title="行程" count={total} unit="筆" />

      {/* Filter bar */}
      <section className="panel p-5">
        <div className="grid gap-4 md:grid-cols-[1fr_180px] items-end">
          <SearchField value={input.q} onChange={setField('q')} onEnter={apply} placeholder="搜尋標題（部分文字即可）" />
          <select value={input.status} onChange={e => setField('status')(e.target.value)} className="field" aria-label="行程狀態">
            {STATUS_OPTIONS.map(s => (
              <option key={s.value} value={s.value}>{s.label}</option>
            ))}
          </select>
        </div>
        <div className="grid gap-4 lg:grid-cols-2 mt-4">
          <DateRange label="開始時間" from={input.dateFrom} to={input.dateTo} onFrom={setField('dateFrom')} onTo={setField('dateTo')} />
          <DateRange label="建立時間" from={input.createdFrom} to={input.createdTo} onFrom={setField('createdFrom')} onTo={setField('createdTo')} />
        </div>
        <div className="flex gap-2 mt-4">
          <button onClick={apply} className="btn-act"><Search size={15} /> 搜尋</button>
          {hasFilter && (
            <button onClick={reset} className="btn-quiet"><X size={14} /> 清除篩選</button>
          )}
        </div>
      </section>

      {/* Table */}
      <section className="panel overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-line">
              {['開始時間', '標題', '地點', '狀態', '建立日期'].map(h => (
                <th key={h} scope="col" className="text-left px-6 py-4 text-xs font-bold text-soft">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-line/70">
            {loading ? (
              <TableState cols={5}>載入中…</TableState>
            ) : error ? (
              <TableState cols={5}><span className="text-danger font-semibold">讀取失敗：{error}</span></TableState>
            ) : items.length === 0 ? (
              <TableState cols={5}>{hasFilter ? '沒有符合篩選的行程，試著放寬條件。' : '還沒有行程。'}</TableState>
            ) : items.map(s => (
              <tr key={s.schedule_id} className="hover:bg-ground/70 transition">
                <td className="px-6 py-4 font-bold whitespace-nowrap">{fmtDateTime(s.meeting_start_time)}</td>
                <td className="px-6 py-4 font-bold max-w-[260px] truncate whitespace-nowrap" title={s.title}>{s.title}</td>
                <td className="px-6 py-4 text-soft max-w-[200px] truncate" title={s.meeting_location ?? undefined}>{s.meeting_location ?? '—'}</td>
                <td className="px-6 py-4"><StatusPill code={s.status} /></td>
                <td className="px-6 py-4 text-soft whitespace-nowrap">{fmtDate(s.created_at)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <Pager page={page} totalPages={totalPages} onPage={setPage} />
    </div>
  )
}
