const router = require('express').Router();
const Task = require('../models/Task');
const Project = require('../models/Project');
const auth = require('../middleware/auth');

const getProject = async (projectId, userId) => {
  const project = await Project.findById(projectId);
  if (!project) return null;
  const member = project.members.find(m => m.user.toString() === userId.toString());
  return member ? { project, role: member.role } : null;
};

// Get tasks for a project
router.get('/project/:projectId', auth, async (req, res) => {
  try {
    const info = await getProject(req.params.projectId, req.user._id);
    if (!info) return res.status(403).json({ message: 'Access denied' });
    const tasks = await Task.find({ project: req.params.projectId })
      .populate('assignedTo', 'name email').populate('createdBy', 'name email');
    res.json(tasks);
  } catch (e) { res.status(500).json({ message: e.message }); }
});

// Create task (Admin only)
router.post('/', auth, async (req, res) => {
  try {
    const { title, description, projectId, assignedTo, priority, dueDate } = req.body;
    if (!title || !projectId) return res.status(400).json({ message: 'Title and project required' });
    const info = await getProject(projectId, req.user._id);
    if (!info) return res.status(403).json({ message: 'Access denied' });
    if (info.role !== 'Admin') return res.status(403).json({ message: 'Admin only' });
    const task = await Task.create({
      title, description, project: projectId,
      assignedTo: assignedTo || null,
      createdBy: req.user._id,
      priority, dueDate
    });
    await task.populate('assignedTo', 'name email');
    await task.populate('createdBy', 'name email');
    res.status(201).json(task);
  } catch (e) { res.status(500).json({ message: e.message }); }
});

// Update task
router.put('/:id', auth, async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: 'Task not found' });
    const info = await getProject(task.project, req.user._id);
    if (!info) return res.status(403).json({ message: 'Access denied' });
    
    if (info.role === 'Admin') {
      // Admin can update everything
      Object.assign(task, req.body);
    } else {
      // Member can only update status of assigned tasks
      const isAssigned = task.assignedTo?.toString() === req.user._id.toString();
      if (!isAssigned) return res.status(403).json({ message: 'Not your task' });
      if (req.body.status) task.status = req.body.status;
    }
    await task.save();
    await task.populate('assignedTo', 'name email');
    await task.populate('createdBy', 'name email');
    res.json(task);
  } catch (e) { res.status(500).json({ message: e.message }); }
});

// Delete task (Admin only)
router.delete('/:id', auth, async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: 'Task not found' });
    const info = await getProject(task.project, req.user._id);
    if (!info || info.role !== 'Admin') return res.status(403).json({ message: 'Admin only' });
    await task.deleteOne();
    res.json({ message: 'Task deleted' });
  } catch (e) { res.status(500).json({ message: e.message }); }
});

module.exports = router;
