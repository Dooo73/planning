//sequelizeModels.js

const Sequelize = require('sequelize');
const sequelize = require('../database'); // Ajuste le chemin si nécessaire

const UserModel = require('./user')(sequelize, Sequelize.DataTypes);
const Tenant = require('./tenant')(sequelize, Sequelize.DataTypes);

// Relations One-to-Many entre Tenant et user
Tenant.hasMany(UserModel);
UserModel.belongsTo(Tenant);

module.exports = {
  UserModel,
  Tenant
  // Exporte d'autres modèles si nécessaire
};

