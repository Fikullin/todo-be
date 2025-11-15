const express = require('express');
const router = express.Router();
const { User } = require('../models');
const { authenticate, requireAdmin } = require('../middleware/auth');

// List users (admin only)
router.get('/', authenticate, requireAdmin, async (req, res) => {
  const users = await User.findAll({ order: [['createdAt', 'DESC']] });
  res.json(users.map(u => u.toJSON()));
});

// Create user (admin only)
router.post('/', authenticate, requireAdmin, async (req, res) => {
  const { username, password, role } = req.body;
  if (!username || !password) return res.status(400).json({ error: 'username and password required' });
  const existing = await User.findOne({ where: { username } });
  if (existing) return res.status(409).json({ error: 'username exists' });
  const bcrypt = require('bcryptjs');
  const hash = await bcrypt.hash(password, 10);
  const user = await User.create({ username, password: hash, role: role || 'user' });
  res.status(201).json({ id: user.id, username: user.username, role: user.role });
});

// delete user (admin only)
router.delete('/:id', authenticate, requireAdmin, async (req, res) => {
  const { id } = req.params;
  const count = await User.destroy({ where: { id } });
  if (count === 0) return res.status(404).json({ error: 'not found' });
  res.status(204).send();
});

module.exports = router;
