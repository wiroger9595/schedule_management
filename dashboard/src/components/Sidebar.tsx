import { NavLink } from 'react-router-dom'
import { LayoutDashboard, Users, CalendarDays, LogOut, CalendarCheck } from 'lucide-react'

const links = [
  { to: '/', label: '總覽', icon: LayoutDashboard },
  { to: '/users', label: '用戶', icon: Users },
  { to: '/schedules', label: '行程', icon: CalendarDays },
]

// Rail on desktop; a compact top bar below md so the content keeps the full width
export default function Sidebar({ onLogout }: { onLogout: () => void }) {
  return (
    <aside className="bg-sand shrink-0 flex items-center gap-2 px-3 py-2 md:w-60 md:flex-col md:items-stretch md:gap-0 md:p-0">
      <div className="flex items-center gap-3 md:px-6 md:pt-7 md:pb-6">
        <span className="w-10 h-10 rounded-ctl bg-act grid place-items-center text-white shrink-0">
          <CalendarCheck size={20} strokeWidth={2.4} />
        </span>
        <div className="hidden md:block">
          <p className="font-black text-lg leading-tight">行程管家</p>
          <p className="text-soft text-xs font-semibold">管理後台</p>
        </div>
      </div>

      <nav className="flex flex-1 gap-1 md:flex-col md:px-3 md:space-y-1 md:gap-0">
        {links.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              `flex items-center gap-2 md:gap-3 px-3 md:px-4 py-2.5 md:py-3 rounded-ctl text-[15px] font-bold transition
              ${isActive ? 'bg-card text-ink shadow-lift [&>svg]:text-act' : 'text-soft hover:bg-sand-deep hover:text-ink'}`
            }
          >
            <Icon size={19} />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="md:px-3 md:py-5">
        <button
          onClick={onLogout}
          aria-label="登出"
          className="flex items-center gap-3 px-3 md:px-4 py-2.5 md:py-3 w-full rounded-ctl text-[15px] font-semibold text-soft hover:text-ink hover:bg-sand-deep transition"
        >
          <LogOut size={19} />
          <span className="hidden md:inline">登出</span>
        </button>
      </div>
    </aside>
  )
}
