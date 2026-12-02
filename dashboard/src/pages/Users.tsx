import { api, UserRow } from '../api'
import { X } from 'lucide-react'
import { SearchField, DateRange, PageHeader, TableState, Pager } from '../components/ui'
import { usePagedFilters } from '../usePagedFilters'
import { fmtDate } from '../format'

const STATUS_OPTIONS = [
  { value: '', label: '全部狀態' },
  { value: 'Y', label: '啟用' },
  { value: 'N', label: '停用' },
]

const EMPTY = { name: '', email: '', status: '', createdFrom: '', createdTo: '' }

const fetchUsers = (page: number, f: typeof EMPTY) =>
  api.users(page, '', f.name, f.email, f.status, f.createdFrom, f.createdTo)

export default function Users() {
  const { items, total, page, setPage, totalPages, loading, error, input, setField, apply, reset, hasFilter } =
    usePagedFilters<typeof EMPTY, UserRow>(EMPTY, fetchUsers)

  return (
    <div className="space-y-6">
      <PageHeader title="用戶" count={total} unit="位" />

      {/* Filter Bar */}
      <section className="panel p-5">
        <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-[1fr_1fr_160px_minmax(340px,1.3fr)] items-end">
          <SearchField value={input.name} onChange={setField('name')} onEnter={apply} placeholder="搜尋姓名" />
          <SearchField value={input.email} onChange={setField('email')} onEnter={apply} placeholder="搜尋 Email" />
          <select value={input.status} onChange={e => setField('status')(e.target.value)} className="field" aria-label="帳號狀態">
            {STATUS_OPTIONS.map(s => (
              <option key={s.value} value={s.value}>{s.label}</option>
            ))}
          </select>
          <DateRange label="註冊日期" from={input.createdFrom} to={input.createdTo} onFrom={setField('createdFrom')} onTo={setField('createdTo')} />
        </div>
        <div className="flex gap-2 mt-4">
          <button onClick={apply} className="btn-act">套用篩選</button>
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
              {['姓名', 'Email', '狀態', '語言', '註冊日期'].map(h => (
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
              <TableState cols={5}>{hasFilter ? '沒有符合篩選的用戶，試著放寬條件。' : '還沒有用戶。'}</TableState>
            ) : items.map(u => (
              <tr key={u.user_id} className="hover:bg-ground/70 transition">
                <td className="px-6 py-4 font-bold whitespace-nowrap">{u.full_name ?? '—'}</td>
                <td className="px-6 py-4 text-soft whitespace-nowrap">{u.email ?? '—'}</td>
                <td className="px-6 py-4">
                  <span className={`pill ${u.status === 'Y' ? 'bg-[#DDF0E4] text-[#22693F]' : 'bg-danger-tint text-danger'}`}>
                    {u.status === 'Y' ? '啟用' : '停用'}
                  </span>
                </td>
                <td className="px-6 py-4 text-soft">{u.language ?? '—'}</td>
                <td className="px-6 py-4 text-soft whitespace-nowrap">{fmtDate(u.created_at)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <Pager page={page} totalPages={totalPages} onPage={setPage} />
    </div>
  )
}
