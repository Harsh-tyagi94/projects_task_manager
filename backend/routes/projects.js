const router = require('express').Router();
const Project = require('../models/Project');
const User = require('../models/User');
const auth = require('../middleware/auth');

// Get all projects for current user
router.get('/', auth, async (req, res) => {
  try {
    const projects = await Project.find({
      $or: [{ admin: req.user._id }, { 'members.user': req.user._id }]
    }).populate('admin', 'name email').populate('members.user', 'name email');
    res.json(projects);
  } catch (e) { res.status(500).json({ message: e.message }); }
});

// Create project
router.post('/', auth, async (req, res) => {
  try {
    const { name, description } = req.body;
    if (!name) return res.status(400).json({ message: 'Project name required' });
    const project = await Project.create({
      name, description,
      admin: req.user._id,
      members: [{ user: req.user._id, role: 'Admin' }]
    });
    await project.populate('admin', 'name email');
    await project.populate('members.user', 'name email');
    res.status(201).json(project);
  } catch (e) { res.status(500).json({ message: e.message }); }
});

// Get single project
router.get('/:id', auth, async (req, res) => {
  try {
    const project = await Project.findById(req.params.id)
      .populate('admin', 'name email').populate('members.user', 'name email');
    if (!project) return res.status(404).json({ message: 'Project not found' });
    const isMember = project.members.some(m => m.user._id.toString() === req.user._id.toString());
    if (!isMember) return res.status(403).json({ message: 'Access denied' });
    res.json(project);
  } catch (e) { res.status(500).json({ message: e.message }); }
});

// Add member (Admin only)
router.post('/:id/members', auth, async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ message: 'Project not found' });
    if (project.admin.toString() !== req.user._id.toString())
      return res.status(403).json({ message: 'Admin only' });
    const { email } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ message: 'User not found' });
    const already = project.members.some(m => m.user.toString() === user._id.toString());
    if (already) return res.status(400).json({ message: 'Already a member' });
    project.members.push({ user: user._id, role: 'Member' });
    await project.save();
    await project.populate('members.user', 'name email');
    res.json(project);
  } catch (e) { res.status(500).json({ message: e.message }); }
});

// Remove member (Admin only)
router.delete('/:id/members/:userId', auth, async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ message: 'Project not found' });
    if (project.admin.toString() !== req.user._id.toString())
      return res.status(403).json({ message: 'Admin only' });
    if (req.params.userId === req.user._id.toString())
      return res.status(400).json({ message: 'Cannot remove yourself' });
    project.members = project.members.filter(m => m.user.toString() !== req.params.userId);
    await project.save();
    res.json({ message: 'Member removed' });
  } catch (e) { res.status(500).json({ message: e.message }); }
});

// Delete project (Admin only)
router.delete('/:id', auth, async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ message: 'Project not found' });
    if (project.admin.toString() !== req.user._id.toString())
      return res.status(403).json({ message: 'Admin only' });
    await project.deleteOne();
    res.json({ message: 'Project deleted' });
  } catch (e) { res.status(500).json({ message: e.message }); }
});

module.exports = router;
