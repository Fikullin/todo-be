/*
  One-off script to create an initial admin user.
  Usage:
    node scripts/createAdmin.js --username admin --password secret

  It reads DB connection from env and will create the user if not exists.
*/
require('dotenv').config();
const bcrypt = require('bcryptjs');
const { sequelize, User } = require('../src/models');

(async function main() {
  // simple arg parsing to avoid an extra dependency
  const args = process.argv.slice(2);
  const parsed = {};
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a.startsWith('--')) {
      const key = a.slice(2);
      const val = args[i + 1] && !args[i + 1].startsWith('--') ? args[i + 1] : true;
      parsed[key] = val;
      if (val !== true) i++;
    } else if (a.startsWith('-')) {
      const key = a.slice(1);
      const val = args[i + 1] && !args[i + 1].startsWith('-') ? args[i + 1] : true;
      parsed[key] = val;
      if (val !== true) i++;
    }
  }

  const username = parsed.username || parsed.u || 'admin';
  const password = parsed.password || parsed.p || 'admin123';

  try {
    await sequelize.authenticate();
    await sequelize.sync();

    const existing = await User.findOne({ where: { username } });
    if (existing) {
      console.log('User already exists:', username);
      process.exit(0);
    }

    const hash = await bcrypt.hash(password, 10);
    const user = await User.create({ username, password: hash, role: 'admin' });
    console.log('Created admin user:', user.username, user.id);
    process.exit(0);
  } catch (err) {
    console.error('Failed to create admin', err);
    process.exit(1);
  }
})();
