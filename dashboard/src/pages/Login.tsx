import { useState } from 'react'
import { CalendarCheck } from 'lucide-react'
import { api } from '../api'

export default function Login({ onLogin }: { onLogin: () => void }) {
  const [key, setKey] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')
    localStorage.setItem('admin_key', key)
    try {
      await api.stats()
      onLogin()
    } catch {
      localStorage.removeItem('admin_key')
      setError('金鑰不對，請再確認一次')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen grid place-items-center bg-ground px-4">
      <div className="panel p-10 w-full max-w-sm">
        <span className="w-12 h-12 rounded-ctl bg-act grid place-items-center text-white">
          <CalendarCheck size={24} strokeWidth={2.4} />
        </span>
        <h1 className="text-[28px] font-black mt-6 leading-tight">行程管家<br />管理後台</h1>
        <p className="text-soft text-sm mt-2 mb-8">輸入管理金鑰登入。</p>
        <form onSubmit={handleSubmit} className="space-y-4">
          <label className="block">
            <span className="text-xs font-bold text-soft">管理金鑰</span>
            <input
              type="password"
              autoComplete="current-password"
              value={key}
              onChange={e => setKey(e.target.value)}
              className="field mt-1.5 py-3"
              aria-invalid={!!error}
              required
            />
          </label>
          {error && <p role="alert" className="text-danger text-sm font-semibold">{error}</p>}
          <button type="submit" disabled={loading || !key} className="btn-act w-full py-3.5 text-base">
            {loading ? '驗證中…' : '登入'}
          </button>
        </form>
      </div>
    </div>
  )
}
