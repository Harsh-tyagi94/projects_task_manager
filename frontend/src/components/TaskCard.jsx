import './TaskCard.css'

const STATUS_OPTIONS = ['To Do', 'In Progress', 'Done']

export default function TaskCard({ task, isAdmin, currentUser, onEdit, onDelete, onStatusChange }) {
  const isAssigned = task.assignedTo?._id === currentUser._id
  const canChangeStatus = isAdmin || isAssigned
  const isOverdue = task.dueDate && new Date(task.dueDate) < new Date() && task.status !== 'Done'

  const priorityClass = { Low: 'badge-low', Medium: 'badge-medium', High: 'badge-high' }
  const statusClass = { 'To Do': 'badge-todo', 'In Progress': 'badge-inprogress', 'Done': 'badge-done' }

  return (
    <div className={`task-card ${isOverdue ? 'overdue' : ''}`}>
      <div className="task-card-top">
        <span className={`badge ${priorityClass[task.priority]}`}>{task.priority}</span>
        <div style={{display:'flex',gap:6}}>
          {isAdmin && <button className="icon-btn" title="Edit" onClick={onEdit}>✏️</button>}
          {isAdmin && <button className="icon-btn" title="Delete" onClick={onDelete}>🗑️</button>}
        </div>
      </div>
      <h4 className="task-title">{task.title}</h4>
      {task.description && <p className="task-desc">{task.description}</p>}
      <div className="task-meta">
        {task.assignedTo && <span>👤 {task.assignedTo.name}</span>}
        {task.dueDate && (
          <span style={{ color: isOverdue ? 'var(--danger)' : 'var(--muted)' }}>
            {isOverdue ? '⚠️' : '📅'} {new Date(task.dueDate).toLocaleDateString()}
          </span>
        )}
      </div>
      {canChangeStatus && (
        <select
          value={task.status}
          onChange={e => onStatusChange(e.target.value)}
          className={`status-select ${statusClass[task.status]}`}
        >
          {STATUS_OPTIONS.map(s => <option key={s} value={s}>{s}</option>)}
        </select>
      )}
    </div>
  )
}
