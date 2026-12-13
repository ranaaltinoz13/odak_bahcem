import { useEffect, useMemo, useState } from 'react'
import './App.css'

const TASKS_KEY = 'odak-bahcem-tasks'
const SESSIONS_KEY = 'odak-bahcem-sessions'
const DURATIONS = [25, 40, 50]

function readStorage(key, fallback) {
  try {
    const value = localStorage.getItem(key)
    return value ? JSON.parse(value) : fallback
  } catch {
    return fallback
  }
}

function formatTime(seconds) {
  const minutes = Math.floor(seconds / 60).toString().padStart(2, '0')
  const remainingSeconds = (seconds % 60).toString().padStart(2, '0')
  return `${minutes}:${remainingSeconds}`
}

function Plant({ stage }) {
  return (
    <div className={`plant plant-stage-${Math.min(stage, 4)}`} aria-label={`Bahçe seviyesi ${stage}`}>
      <span className="plant-sun" />
      <span className="plant-cloud cloud-one" />
      <span className="plant-cloud cloud-two" />
      <span className="plant-ground" />
      <span className="plant-stem" />
      <span className="leaf leaf-left" />
      <span className="leaf leaf-right" />
      {stage >= 2 && <span className="leaf leaf-top" />}
      {stage >= 3 && <span className="flower"><i /></span>}
      {stage >= 4 && <span className="butterfly">✦</span>}
      <span className="pot"><i /><i /><i /></span>
    </div>
  )
}

function App() {
  const [tasks, setTasks] = useState(() => readStorage(TASKS_KEY, [
    { id: 1, title: 'Sunum taslağını gözden geçir', done: false },
    { id: 2, title: 'Günlük okuma hedefimi tamamla', done: true },
  ]))
  const [sessions, setSessions] = useState(() => readStorage(SESSIONS_KEY, []))
  const [duration, setDuration] = useState(25)
  const [secondsLeft, setSecondsLeft] = useState(25 * 60)
  const [isRunning, setIsRunning] = useState(false)
  const [newTask, setNewTask] = useState('')
  const [activeTab, setActiveTab] = useState('Bugün')

  useEffect(() => localStorage.setItem(TASKS_KEY, JSON.stringify(tasks)), [tasks])
  useEffect(() => localStorage.setItem(SESSIONS_KEY, JSON.stringify(sessions)), [sessions])

  useEffect(() => {
    if (!isRunning) return undefined
    const timer = window.setInterval(() => {
      setSecondsLeft((seconds) => {
        if (seconds <= 1) {
          window.clearInterval(timer)
          setIsRunning(false)
          setSessions((current) => [{ id: Date.now(), minutes: duration, completedAt: new Date().toISOString() }, ...current])
          return 0
        }
        return seconds - 1
      })
    }, 1000)
    return () => window.clearInterval(timer)
  }, [isRunning, duration])

  const todaySessions = useMemo(() => {
    const today = new Date().toDateString()
    return sessions.filter((session) => new Date(session.completedAt).toDateString() === today)
  }, [sessions])
  const weekDays = useMemo(() => {
    const today = new Date()
    const firstDay = new Date(today)
    firstDay.setHours(0, 0, 0, 0)
    firstDay.setDate(firstDay.getDate() - 6)
    return Array.from({ length: 7 }, (_, index) => {
      const date = new Date(firstDay)
      date.setDate(firstDay.getDate() + index)
      const daySessions = sessions.filter((session) => new Date(session.completedAt).toDateString() === date.toDateString())
      const minutes = daySessions.reduce((total, session) => total + session.minutes, 0)
      return { label: new Intl.DateTimeFormat('tr-TR', { weekday: 'narrow' }).format(date), minutes, count: daySessions.length, isToday: date.toDateString() === today.toDateString() }
    })
  }, [sessions])
  const weekSessions = weekDays.reduce((total, day) => total + day.count, 0)
  const todayMinutes = todaySessions.reduce((total, session) => total + session.minutes, 0)
  const completedTasks = tasks.filter((task) => task.done).length
  const plantStage = Math.min(sessions.length, 4)
  const progress = Math.min((todayMinutes / 100) * 100, 100)
  const chartMax = Math.max(...weekDays.map((day) => day.minutes), 25)
  const timerProgress = Math.max(0, (1 - secondsLeft / (duration * 60)) * 100)

  function chooseDuration(minutes) {
    setDuration(minutes)
    setSecondsLeft(minutes * 60)
    setIsRunning(false)
  }

  function resetTimer() {
    setIsRunning(false)
    setSecondsLeft(duration * 60)
  }

  function finishSession() {
    setIsRunning(false)
    setSecondsLeft(duration * 60)
    setSessions((current) => [{ id: Date.now(), minutes: duration, completedAt: new Date().toISOString() }, ...current])
  }

  function addTask(event) {
    event.preventDefault()
    const title = newTask.trim()
    if (!title) return
    setTasks((current) => [{ id: Date.now(), title, done: false }, ...current])
    setNewTask('')
  }

  function toggleTask(id) {
    setTasks((current) => current.map((task) => task.id === id ? { ...task, done: !task.done } : task))
  }

  function deleteTask(id) {
    setTasks((current) => current.filter((task) => task.id !== id))
  }

  return (
    <main className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="#home" aria-label="Odak Bahçem ana sayfa">
          <span className="brand-mark">✿</span>
          <span>odak<span>bahçem</span></span>
        </a>
        <div className="nav-label">ÇALIŞMA ALANI</div>
        <nav className="main-nav" aria-label="Ana menü">
          <a className="nav-item selected" href="#home"><span>⌂</span> Bugün</a>
          <a className="nav-item" href="#focus"><span>◷</span> Odak seansı</a>
          <a className="nav-item" href="#tasks"><span>☑</span> Görevler <b>{tasks.filter((task) => !task.done).length}</b></a>
        </nav>
        <div className="sidebar-bottom">
          <div className="sidebar-note"><span className="note-sprout">♧</span><p>Her küçük adım,<br />biraz daha büyütür.</p></div>
          <div className="profile"><div className="avatar">E</div><div><strong>Benim alanım</strong><small>Kendi ritminde ilerle</small></div><span className="more">···</span></div>
        </div>
      </aside>

      <section className="workspace" id="home">
        <header className="topbar"><div className="breadcrumb">Çalışma alanı <span>/</span> <strong>Bugün</strong></div><div className="date-chip"><span>☼</span> {new Intl.DateTimeFormat('tr-TR', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date())}</div></header>
        <div className="page-content">
          <section className="welcome-row">
            <div><p className="eyebrow">YAVAŞLA, ODAKLAN, BÜYÜ</p><h1>Merhaba, bugün<br /><em>kendine alan aç.</em></h1><p className="welcome-copy">Küçük bir odak anı bile gününü değiştirebilir.</p></div>
            <div className="weather-note"><span>☀</span><div><strong>Bugün için güzel bir gün</strong><small>Bahçen seni bekliyor</small></div></div>
          </section>

          <section className="dashboard-grid">
            <article className="card focus-card" id="focus">
              <div className="card-heading"><div><span className="section-icon">◷</span><div><h2>Odak zamanı</h2><p>Kendine küçük bir mola ver.</p></div></div><button className="icon-button" onClick={resetTimer} aria-label="Sayacı sıfırla" title="Sayacı sıfırla">↺</button></div>
              <div className="timer-wrap"><div className="timer-ring" style={{ '--timer-progress': `${timerProgress}%` }}><div className="timer-inner"><span className="timer-caption">DERİN NEFES AL</span><strong>{formatTime(secondsLeft)}</strong><span className="timer-state">{isRunning ? 'Odaklanma sürüyor' : 'Hazır olduğunda başla'}</span></div></div></div>
              <div className="duration-picker" aria-label="Seans süresi">
                {DURATIONS.map((minutes) => <button key={minutes} className={duration === minutes ? 'duration active' : 'duration'} disabled={isRunning} onClick={() => chooseDuration(minutes)}>{minutes} <small>dk</small></button>)}
              </div>
              <div className="focus-actions"><button className="start-button" onClick={() => { if (secondsLeft === 0) setSecondsLeft(duration * 60); setIsRunning((running) => !running) }}><span>{isRunning ? 'Ⅱ' : '▶'}</span>{isRunning ? 'Duraklat' : 'Odaklanmaya başla'}</button><button className="complete-button" onClick={finishSession}>Seansı tamamla</button></div>
              <p className="gentle-hint">✦ Her tamamlanan seans bahçene bir filiz ekler.</p>
            </article>

            <article className="card garden-card">
              <div className="card-heading"><div><span className="section-icon garden-icon">♧</span><div><h2>Benim bahçem</h2><p>Bugünkü odağın burada büyüyor.</p></div></div><span className="level-badge">Seviye {plantStage + 1}</span></div>
              <div className="garden-scene"><Plant stage={plantStage} /><div className="garden-caption"><span>✿</span><div><strong>{plantStage === 0 ? 'İlk filizin için hazır' : plantStage < 3 ? 'Güzel büyüyorsun' : 'Bahçen canlanıyor'}</strong><small>{sessions.length === 0 ? 'İlk seansını tamamla ve başla' : `${sessions.length} toplam seansla bahçen büyüyor`}</small></div></div></div>
              <div className="garden-stats"><div><strong>{todaySessions.length.toString().padStart(2, '0')}</strong><span>tamamlanan seans</span></div><i /><div><strong>{todayMinutes}<small> dk</small></strong><span>odak süresi</span></div><i /><div><strong>{completedTasks}<small> / {tasks.length}</small></strong><span>görev tamamlandı</span></div></div>
              <div className="goal-progress"><div className="progress-label"><span>Günlük odak hedefi</span><strong>{todayMinutes} / 100 dk</strong></div><div className="progress-track"><span style={{ width: `${progress}%` }} /></div></div>
            </article>
          </section>

          <section className="lower-grid">
            <article className="card tasks-card" id="tasks">
              <div className="card-heading tasks-heading"><div><span className="section-icon tasks-icon">☑</span><div><h2>Bugünün görevleri</h2><p>Birer birer, acele etmeden.</p></div></div><span className="task-count">{completedTasks} / {tasks.length}</span></div>
              <form className="task-form" onSubmit={addTask}><span>＋</span><input value={newTask} onChange={(event) => setNewTask(event.target.value)} placeholder="Yeni bir görev ekle..." aria-label="Yeni görev" /><button type="submit">Ekle</button></form>
              <div className="task-list">{tasks.length === 0 ? <p className="empty-state">Henüz görev yok. Kendine küçük bir hedef ekle 🌱</p> : tasks.map((task) => <div className={`task-row ${task.done ? 'task-done' : ''}`} key={task.id}><button className="check-button" onClick={() => toggleTask(task.id)} aria-label={task.done ? 'Görevi tamamlanmadı yap' : 'Görevi tamamla'}>{task.done ? '✓' : ''}</button><span>{task.title}</span><button className="delete-task" onClick={() => deleteTask(task.id)} aria-label="Görevi sil">×</button></div>)}</div>
              <div className="task-footer"><span>✦</span> Bugün kendin için yaptığın her şey değerli.</div>
            </article>

            <article className="card history-card">
              <div className="card-heading"><div><span className="section-icon history-icon">⌁</span><div><h2>Odak geçmişim</h2><p>İlerlemene bir göz at.</p></div></div></div>
              <div className="history-tabs">{['Bugün', 'Hafta'].map((tab) => <button key={tab} className={activeTab === tab ? 'tab active' : 'tab'} onClick={() => setActiveTab(tab)}>{tab}</button>)}</div>
              <div className="history-summary"><div className="history-number">{activeTab === 'Bugün' ? todaySessions.length : weekSessions}<span>seans</span></div><div className="history-total">{activeTab === 'Bugün' ? todayMinutes : weekDays.reduce((total, day) => total + day.minutes, 0)}<span> toplam dakika</span></div></div>
              <div className="week-chart" aria-label="Son yedi günlük odak grafiği">{weekDays.map((day, index) => <div className={`chart-day ${day.isToday ? 'today' : ''}`} key={`${day.label}-${index}`} title={`${day.minutes} dakika`}><div className="chart-bar"><span style={{ height: `${day.minutes ? Math.max((day.minutes / chartMax) * 100, 8) : 0}%` }} /></div><small>{day.label}</small></div>)}</div>
              <div className="history-foot"><span className="tiny-leaf">✿</span><span>Her gün yeniden başlayabilirsin.</span></div>
            </article>
          </section>
          <footer className="page-footer"><span>Odak Bahçem</span><span>Bir nefes. Bir seans. Bir filiz. <i>✿</i></span></footer>
        </div>
      </section>
    </main>
  )
}

export default App
