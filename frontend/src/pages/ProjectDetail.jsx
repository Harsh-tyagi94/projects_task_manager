import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import api from '../api/axios'
import Navbar from '../components/Navbar'
import { useAuth } from '../context/AuthContext'
import TaskCard from '../components/TaskCard'
import './ProjectDetail.css'

export default function ProjectDetail() {
  const { id } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()

  const [project, setProject] = useState(null)
  const [tasks, setTasks] = useState([])
  const [dashboard, setDashboard] = useState(null)
  const [tab, setTab] = useState('tasks')
  const [showTaskModal, setShowTaskModal] = useState(false)
  const [showMemberModal, setShowMemberModal] = useState(false)
  const [editTask, setEditTask] = useState(null)
  const [error, setError] = useState('')
  const [memberEmail, setMemberEmail] = useState('')
  const [taskForm, setTaskForm] = useState({ title: '', description: '', assignedTo: '', priority: 'Medium', dueDate: '' })

  useEffect(() => { fetchAll() }, [id])

  const fetchAll = async () => {
    try {
      const [p, t, d] = await Promise.all([
        api.get(`/projects/${id}`),
        api.get(`/tasks/project/${id}`),
        api.get(`/dashboard/${id}`)
      ])
      setProject(p.data); setTasks(t.data); setDashboard(d.data)
    } catch { navigate('/') }
  }

  const isAdmin = project?.admin?._id === user?._id

  const openCreateTask = () => {
    setEditTask(null)
    setTaskForm({ title: '', description: '', assignedTo: '', priority: 'Medium', dueDate: '' })
    setShowTaskModal(true)
  }

  const openEditTask = (task) => {
    setEditTask(task)
    setTaskForm({
      title: task.title,
      description: task.description || '',
      assignedTo: task.assignedTo?._id || '',
      priority: task.priority,
      dueDate: task.dueDate ? task.dueDate.slice(0, 10) : ''
    })
    setShowTaskModal(true)
  }

  const saveTask = async e => {
    e.preventDefault(); setError('')
    try {
      const payload = { ...taskForm, projectId: id, assignedTo: taskForm.assignedTo || null }
      if (editTask) await api.put(`/tasks/${editTask._id}`, payload)
      else await api.post('/tasks', payload)
      setShowTaskModal(false)
      fetchAll()
    } catch (e) { setError(e.response?.data?.message || 'Error') }
  }

  const deleteTask = async (taskId) => {
    if (!confirm('Delete this task?')) return
    await api.delete(`/tasks/${taskId}`)
    fetchAll()
  }

  const updateStatus = async (taskId, status) => {
    await api.put(`/tasks/${taskId}`, { status })
    fetchAll()
  }

  const addMember = async e => {
    e.preventDefault(); setError('')
    try {
      await api.post(`/projects/${id}/members`, { email: memberEmail })
      setMemberEmail(''); setShowMemberModal(false)
      fetchAll()
    } catch (e) { setError(e.response?.data?.message || 'Error') }
  }

  const removeMember = async (userId) => {
    if (!confirm('Remove this member?')) return
    await api.delete(`/projects/${id}/members/${userId}`)
    fetchAll()
  }

  const deleteProject = async () => {
    if (!confirm('Delete this entire project?')) return
    await api.delete(`/projects/${id}`)
    navigate('/')
  }

  if (!project) return <div style={{display:'flex',alignItems:'center',justifyContent:'center',height:'100vh',color:'var(--muted)'}}>Loading...</div>

  const statusGroups = ['To Do', 'In Progress', 'Done']
  const statusKey = s => s.toLowerCase().replace(' ', '')

  return (
    <>
      <Navbar />
      <div className="detail-page">
        {/* Header */}
        <div className="detail-header">
          <div style={{display:'flex',alignItems:'center',gap:12}}>
            <button className="btn btn-ghost btn-sm" onClick={() => navigate('/')}>← Back</button>
            <div>
              <h1>{project.name}</h1>
              {project.description && <p>{project.description}</p>}
            </div>
          </div>
          <div style={{display:'flex',gap:8,flexWrap:'wrap'}}>
            {isAdmin && <>
              <button className="btn btn-ghost btn-sm" onClick={() => { setError(''); setShowMemberModal(true) }}>👥 Manage Members</button>
              <button className="btn btn-primary btn-sm" onClick={openCreateTask}>+ Add Task</button>
              <button className="btn btn-danger btn-sm" onClick={deleteProject}>Delete Project</button>
            </>}
          </div>
        </div>

        {/* Tabs */}
        <div className="tabs">
          {['tasks', 'dashboard', 'members'].map(t => (
            <button key={t} className={`tab ${tab === t ? 'active' : ''}`} onClick={() => setTab(t)}>
              {t === 'tasks' ? '📋 Tasks' : t === 'dashboard' ? '📊 Dashboard' : '👥 Members'}
            </button>
          ))}
        </div>

        {/* Tasks Tab */}
        {tab === 'tasks' && (
          <div className="kanban">
            {statusGroups.map(status => (
              <div key={status} className="kanban-col">
                <div className="kanban-col-header">
                  <span>{status}</span>
                  <span className="col-count">{tasks.filter(t => t.status === status).length}</span>
                </div>
                <div className="kanban-cards">
                  {tasks.filter(t => t.status === status).map(task => (
                    <TaskCard
                      key={task._id}
                      task={task}
                      isAdmin={isAdmin}
                      currentUser={user}
                      onEdit={() => openEditTask(task)}
                      onDelete={() => deleteTask(task._id)}
                      onStatusChange={(s) => updateStatus(task._id, s)}
                    />
                  ))}
                  {tasks.filter(t => t.status === status).length === 0 && (
                    <div className="kanban-empty">No tasks</div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Dashboard Tab */}
        {tab === 'dashboard' && dashboard && (
          <div className="dashboard">
            <div className="stats-grid">
              <div className="stat-card">
                <div className="stat-num">{dashboard.total}</div>
                <div className="stat-label">Total Tasks</div>
              </div>
              <div className="stat-card">
                <div className="stat-num" style={{color:'var(--muted)'}}>{dashboard.byStatus['To Do']}</div>
                <div className="stat-label">To Do</div>
              </div>
              <div className="stat-card">
                <div className="stat-num" style={{color:'#5ba3f5'}}>{dashboard.byStatus['In Progress']}</div>
                <div className="stat-label">In Progress</div>
              </div>
              <div className="stat-card">
                <div className="stat-num" style={{color:'var(--success)'}}>{dashboard.byStatus['Done']}</div>
                <div className="stat-label">Done</div>
              </div>
              <div className="stat-card">
                <div className="stat-num" style={{color:'var(--danger)'}}>{dashboard.overdue}</div>
                <div className="stat-label">Overdue</div>
              </div>
            </div>

            {Object.keys(dashboard.perUser).length > 0 && (
              <div className="card" style={{marginTop:24}}>
                <h3 style={{marginBottom:16, fontSize:16}}>Tasks Per User</h3>
                {Object.entries(dashboard.perUser).map(([name, count]) => (
                  <div key={name} className="user-row">
                    <span>{name}</span>
                    <div className="bar-wrap">
                      <div className="bar" style={{width: `${(count / dashboard.total) * 100}%`}} />
                    </div>
                    <span style={{fontSize:13, color:'var(--muted)', minWidth:20}}>{count}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Members Tab */}
        {tab === 'members' && (
          <div style={{maxWidth:600}}>
            {isAdmin && (
              <div style={{marginBottom:16, display:'flex', justifyContent:'flex-end'}}>
                <button className="btn btn-primary btn-sm" onClick={() => { setError(''); setShowMemberModal(true) }}>+ Add Member</button>
              </div>
            )}
            <div className="card">
              {project.members.map(m => (
                <div key={m.user._id} className="member-row">
                  <div className="member-avatar">{m.user.name[0].toUpperCase()}</div>
                  <div style={{flex:1}}>
                    <div style={{fontWeight:500}}>{m.user.name}</div>
                    <div style={{fontSize:12, color:'var(--muted)'}}>{m.user.email}</div>
                  </div>
                  <span className={`badge ${m.role === 'Admin' ? 'badge-inprogress' : 'badge-todo'}`}>{m.role}</span>
                  {isAdmin && m.user._id !== user._id && (
                    <button className="btn btn-danger btn-sm" onClick={() => removeMember(m.user._id)}>Remove</button>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Task Modal */}
      {showTaskModal && (
        <div className="modal-overlay" onClick={() => setShowTaskModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h3>{editTask ? 'Edit Task' : 'New Task'}</h3>
            <form onSubmit={saveTask}>
              <div className="form-group">
                <label>Title</label>
                <input placeholder="Task title" value={taskForm.title}
                  onChange={e => setTaskForm({...taskForm, title: e.target.value})} required />
              </div>
              <div className="form-group">
                <label>Description</label>
                <textarea rows={2} placeholder="Optional description"
                  value={taskForm.description} onChange={e => setTaskForm({...taskForm, description: e.target.value})} />
              </div>
              <div className="form-group">
                <label>Assign To</label>
                <select value={taskForm.assignedTo} onChange={e => setTaskForm({...taskForm, assignedTo: e.target.value})}>
                  <option value="">Unassigned</option>
                  {project.members.map(m => (
                    <option key={m.user._id} value={m.user._id}>{m.user.name}</option>
                  ))}
                </select>
              </div>
              <div style={{display:'grid', gridTemplateColumns:'1fr 1fr', gap:12}}>
                <div className="form-group">
                  <label>Priority</label>
                  <select value={taskForm.priority} onChange={e => setTaskForm({...taskForm, priority: e.target.value})}>
                    <option>Low</option><option>Medium</option><option>High</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Due Date</label>
                  <input type="date" value={taskForm.dueDate}
                    onChange={e => setTaskForm({...taskForm, dueDate: e.target.value})} />
                </div>
              </div>
              {error && <p className="error-msg">{error}</p>}
              <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
                <button type="button" className="btn btn-ghost" style={{flex:1}} onClick={() => setShowTaskModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" style={{flex:1}}>{editTask ? 'Save' : 'Create'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Member Modal */}
      {showMemberModal && (
        <div className="modal-overlay" onClick={() => setShowMemberModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h3>Add Member</h3>
            <form onSubmit={addMember}>
              <div className="form-group">
                <label>Member Email</label>
                <input type="email" placeholder="member@email.com" value={memberEmail}
                  onChange={e => setMemberEmail(e.target.value)} required />
              </div>
              {error && <p className="error-msg">{error}</p>}
              <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
                <button type="button" className="btn btn-ghost" style={{flex:1}} onClick={() => setShowMemberModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" style={{flex:1}}>Add</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  )
}
