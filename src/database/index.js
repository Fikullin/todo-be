const fs = require("fs");
const path = require("path");

const DB_PATH = path.resolve(__dirname, "../../data/db.json");

async function readDB() {
  try {
    const raw = await fs.promises.readFile(DB_PATH, "utf8");
    return JSON.parse(raw);
  } catch (err) {
    if (err.code === "ENOENT") {
      const init = { tasks: [], projects: [] };
      await writeDB(init);
      return init;
    }
    throw err;
  }
}

async function writeDB(data) {
  await fs.promises.mkdir(path.dirname(DB_PATH), { recursive: true });
  await fs.promises.writeFile(DB_PATH, JSON.stringify(data, null, 2), "utf8");
}

async function getTasks() {
  const db = await readDB();
  return db.tasks || [];
}

async function getProjects() {
  const db = await readDB();
  return db.projects || [];
}

async function addTask(task) {
  const db = await readDB();
  db.tasks = db.tasks || [];
  db.tasks.unshift(task);
  await writeDB(db);
  return task;
}

async function updateTask(id, patch) {
  const db = await readDB();
  db.tasks = db.tasks || [];
  const idx = db.tasks.findIndex((t) => String(t.id) === String(id));
  if (idx === -1) return null;
  db.tasks[idx] = { ...db.tasks[idx], ...patch };
  await writeDB(db);
  return db.tasks[idx];
}

async function removeTask(id) {
  const db = await readDB();
  const before = db.tasks.length;
  db.tasks = (db.tasks || []).filter((t) => String(t.id) !== String(id));
  if (db.tasks.length === before) return false;
  await writeDB(db);
  return true;
}

async function addProject(project) {
  const db = await readDB();
  db.projects = db.projects || [];
  db.projects.unshift(project);
  await writeDB(db);
  return project;
}

async function removeProject(id) {
  const db = await readDB();
  const before = db.projects.length;
  db.projects = (db.projects || []).filter((p) => String(p.id) !== String(id));
  // clear project ref from tasks
  db.tasks = (db.tasks || []).map((t) => (t.project === id ? { ...t, project: undefined } : t));
  if (db.projects.length === before) {
    await writeDB(db);
    return false;
  }
  await writeDB(db);
  return true;
}

module.exports = {
  getTasks,
  addTask,
  updateTask,
  removeTask,
  getProjects,
  addProject,
  removeProject,
  readDB,
  writeDB,
};
