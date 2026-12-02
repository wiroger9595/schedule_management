#!/usr/bin/env node
// 一次啟動全部開發服務：資料庫 → API → 管理後台 → 介紹頁 → App
//
//   npm run dev                      全部開
//   npm run dev -- --only api,admin  只開指定的
//   npm run dev -- --skip app        全部開，但略過 App
//   npm run dev -- --device <id>     App 指定裝置（flutter devices 查得到 id）
//
// 服務名稱：db, api, admin, web, app。Ctrl+C 會一起關掉。
// App 跑起來後，在這個終端機輸入 r / R 再按 Enter，一樣可以 hot reload / hot restart。

import { spawn, spawnSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const IS_WIN = process.platform === 'win32'

// ── 參數 ────────────────────────────────────────────────
const args = process.argv.slice(2)
const flag = (name) => {
  const i = args.indexOf(`--${name}`)
  return i >= 0 ? args[i + 1] : undefined
}
const ALL = ['db', 'api', 'admin', 'web', 'app']
const only = flag('only')?.split(',').map((s) => s.trim())
const skip = flag('skip')?.split(',').map((s) => s.trim()) ?? []
const device = flag('device')
const wanted = (name) => (only ? only.includes(name) : true) && !skip.includes(name)

for (const n of [...(only ?? []), ...skip]) {
  if (!ALL.includes(n)) {
    console.error(`不認得的服務名稱「${n}」，可用：${ALL.join(', ')}`)
    process.exit(1)
  }
}

// ── 小工具 ──────────────────────────────────────────────
const COLORS = { db: 90, api: 36, admin: 35, web: 33, app: 32 }
const tag = (name) => `\x1b[${COLORS[name] ?? 37}m${name.padEnd(5)}\x1b[0m │`
const log = (name, msg) => console.log(`${tag(name)} ${msg}`)

function has(cmd) {
  const r = spawnSync(IS_WIN ? 'where' : 'which', [cmd], { stdio: 'ignore' })
  return r.status === 0
}

function pickPython() {
  const candidates = IS_WIN
    ? ['server/venv/Scripts/python.exe', 'server/.venv/Scripts/python.exe', '.venv/Scripts/python.exe', 'venv/Scripts/python.exe']
    : ['server/venv/bin/python', 'server/.venv/bin/python', '.venv/bin/python', 'venv/bin/python']
  for (const c of candidates) if (existsSync(join(ROOT, c))) return join(ROOT, c)
  if (!IS_WIN && has('python3')) return 'python3'
  return 'python'
}

const children = []
let stopping = false

// Windows 要透過 shell 才找得到 npm.cmd / flutter.bat；整串指令自己組好，避免 Node 的參數拼接警告
const quote = (a) => (/[\s"]/.test(a) ? `"${a.replace(/"/g, '\\"')}"` : a)
const spawnArgs = (cmd, cmdArgs) => (IS_WIN ? [[cmd, ...cmdArgs].map(quote).join(' '), []] : [cmd, cmdArgs])

function run(name, cmd, cmdArgs, cwd, { stdin = false } = {}) {
  const child = spawn(...spawnArgs(cmd, cmdArgs), {
    cwd: join(ROOT, cwd),
    shell: IS_WIN,
    stdio: [stdin ? 'pipe' : 'ignore', 'pipe', 'pipe'],
    env: { ...process.env, FORCE_COLOR: '1' },
  })
  const pipe = (stream) => {
    let buf = ''
    stream.on('data', (d) => {
      buf += d.toString()
      const lines = buf.split(/\r?\n/)
      buf = lines.pop()
      for (const l of lines) if (l.trim()) log(name, l)
    })
  }
  pipe(child.stdout)
  pipe(child.stderr)
  // Ctrl+C 時終端機會把訊號直接送給子程式（130 = SIGINT、143 = SIGTERM），這是正常關閉
  child.on('exit', (code, signal) => log(name, stopping || signal || code === 130 || code === 143 ? '已關閉' : code === 0 ? '已結束' : `\x1b[31m已停止（exit ${code}）\x1b[0m`))
  children.push(child)
  return child
}

function ensureDeps(name, dir) {
  if (existsSync(join(ROOT, dir, 'node_modules'))) return
  log(name, `第一次執行，安裝 ${dir} 的套件…`)
  const r = spawnSync(...spawnArgs('npm', ['install', '--no-audit', '--no-fund']), { cwd: join(ROOT, dir), stdio: 'inherit', shell: IS_WIN })
  if (r.status !== 0) throw new Error(`${dir} 的 npm install 失敗`)
}

function shutdown() {
  if (stopping) return
  stopping = true
  console.log('\n正在關閉全部服務…')
  for (const c of children) {
    if (c.exitCode !== null) continue
    if (IS_WIN) spawnSync('taskkill', ['/pid', String(c.pid), '/T', '/F'], { stdio: 'ignore' })
    else c.kill('SIGINT')
  }
  // 資料庫容器保留在背景，下次啟動比較快；要關的話跑 docker compose stop
  setTimeout(() => process.exit(0), 1500)
}
process.on('SIGINT', shutdown)
process.on('SIGTERM', shutdown)

// ── 啟動 ────────────────────────────────────────────────
console.log('\x1b[1m行程管家 · 開發環境\x1b[0m（Ctrl+C 全部關閉）\n')

if (wanted('db')) {
  if (has('docker')) {
    log('db', '用 docker compose 啟動 PostgreSQL 與 Redis…')
    const r = spawnSync('docker', ['compose', 'up', '-d', '--wait', 'postgres', 'redis'], { cwd: ROOT, stdio: 'inherit' })
    log('db', r.status === 0 ? 'PostgreSQL :5432、Redis :6379 已就緒' : '\x1b[31mdocker compose 啟動失敗，請確認 Docker 有開\x1b[0m')
  } else {
    log('db', '找不到 docker，略過；請確認本機的 PostgreSQL（:5432）和 Redis（:6379）已經在跑')
  }
}

if (wanted('api')) {
  const py = pickPython()
  log('api', `啟動 FastAPI → http://localhost:7800（${py}）`)
  run('api', py, ['run.py'], 'server')
}

if (wanted('admin')) {
  ensureDeps('admin', 'dashboard')
  log('admin', '啟動管理後台 → http://localhost:5173')
  run('admin', 'npm', ['run', 'dev', '--', '--strictPort'], 'dashboard')
}

if (wanted('web')) {
  ensureDeps('web', 'web')
  log('web', '啟動介紹頁 → http://localhost:9512')
  run('web', 'npm', ['run', 'dev'], 'web')
}

if (wanted('app')) {
  if (has('flutter')) {
    const appArgs = ['run', ...(device ? ['-d', device] : [])]
    log('app', `flutter ${appArgs.join(' ')}（輸入 r 再按 Enter 熱重載、R 熱重啟、q 結束 App）`)
    const app = run('app', 'flutter', appArgs, 'mobile', { stdin: true })
    // 把鍵盤輸入轉給 flutter，讓 r / R / q 照常可用
    process.stdin.on('data', (d) => app.stdin.writable && app.stdin.write(d))
  } else {
    log('app', '找不到 flutter，略過 App（其他服務照常啟動）')
  }
}
