const { Task } = require("../models");

async function list(req, res) {
  const tasks = await Task.findAll({ order: [['createdAt', 'DESC']] });
  res.json(tasks.map((t) => t.toJSON()));
}

async function create(req, res) {
  const { title, project, due, done, description } = req.body;
  if (!title) return res.status(400).json({ error: "title required" });
  const task = await Task.create({ title, project, due: due || null, done: Boolean(done), description: description || null });
  res.status(201).json(task.toJSON());
}

async function toggle(req, res) {
  const { id } = req.params;
  const { done } = req.body;
  const [count] = await Task.update({ done }, { where: { id } });
  if (count === 0) return res.status(404).json({ error: "not found" });
  const t = await Task.findByPk(id);
  res.json(t.toJSON());
}

async function get(req, res) {
  const { id } = req.params;
  const t = await Task.findByPk(id);
  if (!t) return res.status(404).json({ error: 'not found' });
  res.json(t.toJSON());
}

async function update(req, res) {
  const { id } = req.params;
  const { title, project, due, done, description } = req.body;
  // build update object only with provided fields to avoid overwriting existing values with null/undefined
  const updateData = {};
  if (Object.prototype.hasOwnProperty.call(req.body, 'title')) updateData.title = title;
  if (Object.prototype.hasOwnProperty.call(req.body, 'project')) updateData.project = project;
  if (Object.prototype.hasOwnProperty.call(req.body, 'due')) updateData.due = due || null;
  if (Object.prototype.hasOwnProperty.call(req.body, 'done')) updateData.done = Boolean(done);
  if (Object.prototype.hasOwnProperty.call(req.body, 'description')) updateData.description = description || null;

  const [count] = await Task.update(updateData, { where: { id } });
  if (count === 0) return res.status(404).json({ error: 'not found' });
  const t = await Task.findByPk(id);
  res.json(t.toJSON());
}

async function remove(req, res) {
  const { id } = req.params;
  const count = await Task.destroy({ where: { id } });
  if (count === 0) return res.status(404).json({ error: "not found" });
  res.status(204).send();
}

module.exports = { list, create, toggle, get, update, remove };
