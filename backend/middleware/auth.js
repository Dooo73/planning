const jwt = require('jsonwebtoken');

function verifyToken(req, res, next) {
  const header = req.headers['authorization'];
  if (!header) return res.status(403).json({ error: 'Token requis' });
  const parts = header.split(' ');
  if (parts.length !== 2 || parts[0] !== 'Bearer') return res.status(400).json({ error: 'Format Bearer invalide' });
  try {
    const decoded = jwt.verify(parts[1], process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (e) {
    return res.status(401).json({ error: 'Token invalide' });
  }
}

function verifyRole(role) {
  return (req, res, next) => {
    if (!req.user || req.user.role !== role) return res.status(403).json({ error: 'Accès refusé' });
    next();
  };
}

function resolveTenant(req, res, next) {
  if (req.user && req.user.tenantId) {
    req.tenantId = req.user.tenantId;
    return next();
  }
  const headerTenant = req.headers['x-tenant-id'];
  if (process.env.NODE_ENV !== 'production' && headerTenant) {
    req.tenantId = Number(headerTenant);
    return next();
  }
  return res.status(400).json({ error: 'tenantId manquant' });
}

module.exports = { verifyToken, verifyRole, resolveTenant };
