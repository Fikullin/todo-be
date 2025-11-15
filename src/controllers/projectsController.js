const { Project, Task } = require("../models");

async function list(req, res) {
  const projects = await Project.findAll({ order: [['createdAt', 'DESC']] });
  res.json(projects.map((p) => p.toJSON()));
}

async function create(req, res) {
  const { name, description, deadline, priority, status } = req.body;
  if (!name) return res.status(400).json({ error: "name required" });
  const p = await Project.create({ name, description: description || null, deadline: deadline ? new Date(deadline) : null, priority: priority || 'low', status: status || 'not_started' });
  res.status(201).json(p.toJSON());
}

async function remove(req, res) {
  const { id } = req.params;
  // remove project and clear project field in tasks
  const ok = await Project.destroy({ where: { id } });
  if (ok === 0) return res.status(404).json({ error: "not found" });
  await Task.update({ project: null }, { where: { project: id } });
  res.status(204).send();
}

module.exports = { list, create, remove };
