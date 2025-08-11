const bcrypt = require('bcrypt');
const { User } = require('../models');
const { forceTenantWhere } = require('../utils/tenantScope');

async function listUsers(req, res) {
  const { page = 1, limit = 10, all } = req.query;
  const opts = { where: forceTenantWhere(req.tenantId) };
  if (!all) {
    const l = Number(limit) || 10;
    const p = Number(page) || 1;
    opts.limit = l;
    opts.offset = (p - 1) * l;
  }
  const { rows, count } = await User.findAndCountAll(opts);
  res.json({ data: rows, count });
}

async function createUser(req, res) {
  const { username, password, role, ...rest } = req.body;
  const hash = await bcrypt.hash(password, 10);
  const user = await User.create({ username, password: hash, role, tenantId: req.tenantId, ...rest });
  res.status(201).json(user);
}

async function getUser(req, res) {
  const user = await User.findOne({ where: forceTenantWhere(req.tenantId, { id: req.params.id }) });
  if (!user) return res.status(404).json({ error: 'Utilisateur introuvable' });
  res.json(user);
}

async function updateUser(req, res) {
  const user = await User.findOne({ where: forceTenantWhere(req.tenantId, { id: req.params.id }) });
  if (!user) return res.status(404).json({ error: 'Utilisateur introuvable' });
  const data = { ...req.body };
  if (data.password) data.password = await bcrypt.hash(data.password, 10);
  await user.update(data);
  res.json(user);
}

async function deleteUser(req, res) {
  const user = await User.findOne({ where: forceTenantWhere(req.tenantId, { id: req.params.id }) });
  if (!user) return res.status(404).json({ error: 'Utilisateur introuvable' });
  await user.destroy();
  res.status(204).end();
}

module.exports = { listUsers, createUser, getUser, updateUser, deleteUser };
