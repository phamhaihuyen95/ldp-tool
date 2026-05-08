// src/pages/Dashboard.jsx
import { useState, useEffect } from 'react'
import { listProjects, deleteProject } from '../utils/api'

export default function Dashboard({ token, onOpen, onNew }) {
  const [projects, setProjects] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => { fetchProjects() }, [])

  async function fetchProjects() {
    setLoading(true)
    try {
      const list = await listProjects(token)
      setProjects(list || [])
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  async function handleDelete(id, name) {
    if (!confirm(`Xóa project "${name}"?`)) return
    try {
      await deleteProject(id, token)
      setProjects(p => p.filter(x => x.id !== id))
    } catch (e) { alert(e.message) }
  }

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <div>
          <h1>Projects của bạn</h1>
          <p className="muted">{projects.length} landing page đã lưu</p>
        </div>
        <button className="btn btn-primary" onClick={onNew}>+ New Project</button>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <div className="projects-grid">
          {[1,2,3].map(i => <div key={i} className="project-card skeleton" />)}
        </div>
      ) : projects.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">📄</div>
          <h3>Chưa có project nào</h3>
          <p>Tạo project đầu tiên bằng cách import landing page từ URL hoặc paste HTML</p>
          <button className="btn btn-primary" onClick={onNew}>Tạo project mới →</button>
        </div>
      ) : (
        <div className="projects-grid">
          {projects.map(p => (
            <div key={p.id} className="project-card">
              <div className="project-card-body" onClick={() => onOpen(p)}>
                <div className="project-icon">📄</div>
                <h3 className="project-name">{p.name}</h3>
                <div className="project-meta">
                  <span>📦 {p.sectionCount || 0} sections</span>
                  <span>🕒 {formatDate(p.updatedAt)}</span>
                </div>
              </div>
              <div className="project-actions">
                <button className="btn btn-ghost btn-sm" onClick={() => onOpen(p)}>✏️ Chỉnh sửa</button>
                <button className="btn btn-danger btn-sm" onClick={() => handleDelete(p.id, p.name)}>🗑️</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function formatDate(iso) {
  if (!iso) return ''
  const d = new Date(iso)
  return d.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' })
}
