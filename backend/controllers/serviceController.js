const { Service } = require('../models');
const { forceTenantWhere } = require('../utils/tenantScope');

async function listServices(req, res) {
  const { date, status } = req.query;
  const where = forceTenantWhere(req.tenantId, {});
  if (date) where.date = date;
  if (status) where.status = status;
  const services = await Service.findAll({ where, order: [['date','ASC'], ['startTime','ASC']] });
  res.json(services);
}

async function createService(req, res) {
  const payload = { ...req.body, tenantId: req.tenantId };
  if (req.user.role === 'CONSEILLER') payload.status = 'BROUILLON';
  if (req.user.role === 'AGENT') return res.status(403).json({ error: 'Lecture seule' });
  const s = await Service.create(payload);
  res.status(201).json(s);
}

async function publishService(req, res) {
  if (req.user.role !== 'SUPERVISEUR') return res.status(403).json({ error: 'Réservé au superviseur' });
  const s = await Service.findOne({ where: forceTenantWhere(req.tenantId, { id: req.params.id }) });
  if (!s) return res.status(404).json({ error: 'Service introuvable' });
  await s.update({ status: 'VALIDE' });
  res.json(s);
}

async function cancelService(req, res) {
  if (req.user.role !== 'SUPERVISEUR') return res.status(403).json({ error: 'Réservé au superviseur' });
  const s = await Service.findOne({ where: forceTenantWhere(req.tenantId, { id: req.params.id }) });
  if (!s) return res.status(404).json({ error: 'Service introuvable' });
  await s.update({ status: 'ANNULE' });
  res.json(s);
}

module.exports = { listServices, createService, publishService, cancelService };
