const sequelize = require('../database/sequelize');
const { DataTypes } = require('sequelize');

const defineProject = require('./project');
const defineTask = require('./task');
const defineUser = require('./user');

const Project = defineProject(sequelize, DataTypes);
const Task = defineTask(sequelize, DataTypes);
const User = defineUser(sequelize, DataTypes);

// Associations: keep foreign key named 'project' to match existing API
Project.hasMany(Task, { foreignKey: 'project', sourceKey: 'id', as: 'tasks' });
Task.belongsTo(Project, { foreignKey: 'project', targetKey: 'id', as: 'projectInfo' });

module.exports = {
  sequelize,
  Project,
  Task,
  User,
};
