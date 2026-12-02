import { Search, X, ChevronLeft, ChevronRight } from 'lucide-react'
import { statusMeta } from '../status'

export function SearchField({ value, onChange, onEnter, placeholder, className = '' }: {
  value: string; onChange: (v: string) => void; onEnter: () => void; placeholder: string; className?: string
}) {
  return (
    <div className={`relative ${className}`}>
      <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted pointer-events-none" />
      <input
        value={value}
        onChange={e => onChange(e.target.value)}
        onKeyDown={e => e.key === 'Enter' && onEnter()}
        placeholder={placeholder}
        className="field pl-10 pr-9"
      />
      {value && (
        <button
          onClick={() => onChange('')}
          aria-label="清除"
          className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-lg text-muted hover:text-ink hover:bg-sand transition"
        >
          <X size={14} />
        </button>
      )}
    </div>
  )
}

export function DateRange({ label, from, to, onFrom, onTo }: {
  label: string; from: string; to: string; onFrom: (v: string) => void; onTo: (v: string) => void
}) {
  return (
    <fieldset className="min-w-0">
      <legend className="text-xs font-bold text-soft mb-1.5">{label}</legend>
      <div className="flex items-center gap-2">
        <input type="date" value={from} onChange={e => onFrom(e.target.value)} className="field min-w-0 flex-1" aria-label={`${label}（從）`} />
        <span className="text-soft text-sm">至</span>
        <input type="date" value={to} onChange={e => onTo(e.target.value)} className="field min-w-0 flex-1" aria-label={`${label}（至）`} />
      </div>
    </fieldset>
  )
}

export function StatusPill({ code }: { code: string }) {
  const { label, tone } = statusMeta(code)
  return <span className={`pill ${tone}`}>{label}</span>
}

export function PageHeader({ title, count, unit }: { title: string; count?: number; unit?: string }) {
  return (
    <header className="flex items-baseline justify-between gap-4">
      <h1 className="text-[28px] font-black tracking-tight">{title}</h1>
      {count !== undefined && (
        <span className="text-soft text-sm font-semibold">共 <b className="text-ink">{count.toLocaleString()}</b> {unit}</span>
      )}
    </header>
  )
}

export function TableState({ cols, children }: { cols: number; children: React.ReactNode }) {
  return (
    <tr><td colSpan={cols} className="text-center py-20 text-soft text-sm">{children}</td></tr>
  )
}

export function Pager({ page, totalPages, onPage }: { page: number; totalPages: number; onPage: (p: number) => void }) {
  if (totalPages <= 1) return null
  return (
    <nav className="flex items-center gap-2 justify-end" aria-label="分頁">
      <button onClick={() => onPage(Math.max(1, page - 1))} disabled={page === 1} className="btn-quiet px-3">
        <ChevronLeft size={16} /> 上一頁
      </button>
      <span className="text-sm text-soft font-semibold px-2">{page} / {totalPages}</span>
      <button onClick={() => onPage(Math.min(totalPages, page + 1))} disabled={page === totalPages} className="btn-quiet px-3">
        下一頁 <ChevronRight size={16} />
      </button>
    </nav>
  )
}
