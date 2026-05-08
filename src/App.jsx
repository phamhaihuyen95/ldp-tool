// src/App.jsx
import { useState } from 'react'
import { useAuth } from './hooks/useAuth'
import LoginPage from './pages/LoginPage'
import Dashboard from './pages/Dashboard'
import Editor from './pages/Editor'
import './styles.css'

export default function App() {
  const { user, loading, login, logout, token } = useAuth()
  const [view, setView] = useState('dashboard') // 'dashboard' | 'editor'
  const [activeProject, setActiveProject] = useState(null)

  if (loading) return (
    <div className="loading-screen">
      <div className="loader" />
      <p>Loading...</p>
    </div>
  )

  if (!user) return <LoginPage onLogin={login} />

  const openProject = (project) => {
    setActiveProject(project)
    setView('editor')
  }

  const newProject = () => {
    setActiveProject(null)
    setView('editor')
  }

  return (
    <div className="app">
      <header className="app-header">
        <div className="logo">LDP <span>Clone</span></div>
        <nav className="header-nav">
          <button className={`nav-btn ${view==='dashboard'?'active':''}`} onClick={() => setView('dashboard')}>
            📁 Projects
          </button>
          {view === 'editor' && (
            <button className="nav-btn active">✏️ Editor</button>
          )}
        </nav>
        <div className="header-right">
          <span className="user-email">{user.email}</span>
          <button className="btn btn-ghost btn-sm" onClick={logout}>Logout</button>
        </div>
      </header>

      <main className="app-main">
        {view === 'dashboard'
          ? <Dashboard token={token} onOpen={openProject} onNew={newProject} />
          : <Editor token={token} project={activeProject} onBack={() => setView('dashboard')} />
        }
      </main>
    </div>
  )
}
