import { useEffect, useState } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Sidebar from './components/Sidebar'
import Login from './pages/Login'
import Overview from './pages/Overview'
import Users from './pages/Users'
import Schedules from './pages/Schedules'

export default function App() {
  const [authed, setAuthed] = useState(!!localStorage.getItem('admin_key'))

  useEffect(() => {
    const logout = () => setAuthed(false)
    window.addEventListener('admin-logout', logout)
    return () => window.removeEventListener('admin-logout', logout)
  }, [])

  if (!authed) return <Login onLogin={() => setAuthed(true)} />

  return (
    <BrowserRouter>
      <div className="flex flex-col md:flex-row h-screen overflow-hidden">
        <Sidebar onLogout={() => { localStorage.removeItem('admin_key'); setAuthed(false) }} />
        <main className="flex-1 min-w-0 overflow-y-auto px-4 py-6 md:px-10 md:py-9">
          <Routes>
            <Route path="/" element={<Overview />} />
            <Route path="/users" element={<Users />} />
            <Route path="/schedules" element={<Schedules />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  )
}
