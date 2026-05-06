const router = require('express').Router();
const Task = require('../models/Task');
const Project = require('../models/Project');
const auth = require('../middleware/auth');

router.get('/:projectId', auth, async (req, res) => {
  try {
    const project = await Project.findById(req.params.projectId);
    if (!project) return res.status(404).json({ message: 'Project not found' });
    const isMember = project.members.some(m => m.user.toString() === req.user._id.toString());
    if (!isMember) return res.status(403).json({ message: 'Access denied' });

    const tasks = await Task.find({ project: req.params.projectId })
      .populate('assignedTo', 'name');

    const total = tasks.length;
    const byStatus = {
      'To Do': tasks.filter(t => t.status === 'To Do').length,
      'In Progress': tasks.filter(t => t.status === 'In Progress').length,
      'Done': tasks.filter(t => t.status === 'Done').length,
    };
    const overdue = tasks.filter(t => t.dueDate && new Date(t.dueDate) < new Date() && t.status !== 'Done').length;

    const perUser = {};
    tasks.forEach(t => {
      if (t.assignedTo) {
        const key = t.assignedTo.name;
        perUser[key] = (perUser[key] || 0) + 1;
      }
    });

    res.json({ total, byStatus, overdue, perUser });
  } catch (e) { res.status(500).json({ message: e.message }); }
});

module.exports = router;
