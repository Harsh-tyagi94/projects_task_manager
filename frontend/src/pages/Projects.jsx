import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../api/axios'
import Navbar from '../components/Navbar'
import { useAuth } from '../context/AuthContext'
import './Projects.css'

export default function Projects() {
  const [projects, setProjects] = useState([])
  const [showModal, setShowModal] = useState(false)
  const [form, setForm] = useState({ name: '', description: '' })
  const [error, setError] = useState('')
  const { user } = useAuth()
  const navigate = useNavigate()

  useEffect(() => { fetchProjects() }, [])

  const fetchProjects = () => api.get('/projects').then(r => setProjects(r.data))

  const createProject = async e => {
    e.preventDefault(); setError('')
    try {
      await api.post('/projects', form)
      setShowModal(false); setForm({ name: '', description: '' })
      fetchProjects()
    } catch (e) { setError(e.response?.data?.message || 'Error') }
  }

  return (
    <>
      <Navbar />
      <div className="projects-page">
        <div className="projects-header">
          <div>
            <h1>My Projects</h1>
            <p>Manage your team's work in one place</p>
          </div>
          <button className="btn btn-primary" onClick={() => setShowModal(true)}>+ New Project</button>
        </div>

        {projects.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📋</div>
            <h3>No projects yet</h3>
            <p>Create your first project to get started</p>
          </div>
        ) : (
          <div className="projects-grid">
            {projects.map(p => {
              const isAdmin = p.admin._id === user._id
              return (
                <div key={p._id} className="project-card" onClick={() => navigate(`/projects/${p._id}`)}>
                  <div className="project-card-header">
                    <div className="project-icon">{p.name[0].toUpperCase()}</div>
                    {isAdmin && <span className="badge badge-inprogress">Admin</span>}
                  </div>
                  <h3>{p.name}</h3>
                  <p>{p.description || 'No description'}</p>
                  <div className="project-meta">
                    <span>👥 {p.members.length} member{p.members.length !== 1 ? 's' : ''}</span>
                    <span>{new Date(p.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h3>New Project</h3>
            <form onSubmit={createProject}>
              <div className="form-group">
                <label>Project Name</label>
                <input placeholder="e.g. Website Redesign" value={form.name}
                  onChange={e => setForm({...form, name: e.target.value})} required />
              </div>
              <div className="form-group">
                <label>Description (optional)</label>
                <textarea rows={3} placeholder="What's this project about?"
                  value={form.description} onChange={e => setForm({...form, description: e.target.value})} />
              </div>
              {error && <p className="error-msg">{error}</p>}
              <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
                <button type="button" className="btn btn-ghost" style={{flex:1}} onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" style={{flex:1}}>Create</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  )
}
