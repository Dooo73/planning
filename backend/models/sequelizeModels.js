const Sequelize = require('sequelize');
const sequelize = require('../database'); // Ajuste le chemin si nécessaire

const user = require('./user')(sequelize, Sequelize.DataTypes);
const Tenant = require('./tenant')(sequelize, Sequelize.DataTypes);

// Relations One-to-Many entre Tenant et user
Tenant.hasMany(user);
user.belongsTo(Tenant);

module.exports = {
  user,
  Tenant
  // Exporte d'autres modèles si nécessaire
};

