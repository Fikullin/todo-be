const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { User } = require('../models');

const JWT_SECRET = process.env.JWT_SECRET || process.env.APP_SECRET || 'change-me';
const TOKEN_EXPIRES = process.env.TOKEN_EXPIRES || '7d';

async function register(req, res) {
  const { username, password } = req.body;
  if (!username || !password) return res.status(400).json({ error: 'username and password required' });
  const existing = await User.scope('withPassword').findOne({ where: { username } });
  if (existing) return res.status(409).json({ error: 'username already exists' });
  const hash = await bcrypt.hash(password, 10);
  const user = await User.create({ username, password: hash });
  res.status(201).json({ id: user.id, username: user.username, role: user.role });
}

async function login(req, res) {
  const { username, password } = req.body;
  if (!username || !password) return res.status(400).json({ error: 'username and password required' });
  // request the password attribute explicitly to avoid scope issues
  const user = await User.findOne({ where: { username }, attributes: ['id', 'username', 'password', 'role'] });
  if (!user) return res.status(401).json({ error: 'invalid credentials' });
  const ok = await bcrypt.compare(password, user.password);
  if (!ok) return res.status(401).json({ error: 'invalid credentials' });
  const token = jwt.sign({ id: user.id, username: user.username, role: user.role }, JWT_SECRET, { expiresIn: TOKEN_EXPIRES });
  res.json({ token, user: { id: user.id, username: user.username, role: user.role } });
}

async function me(req, res) {
  const u = req.user;
  if (!u) return res.status(401).json({ error: 'not authenticated' });
  res.json(u);
}

module.exports = { register, login, me };
