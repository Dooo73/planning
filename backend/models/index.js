const Sequelize = require('sequelize');
const sequelize = require('../database');

const Tenant = require('./tenant')(sequelize, Sequelize.DataTypes);
const User = require('./user')(sequelize, Sequelize.DataTypes);
const Service = require('./service')(sequelize, Sequelize.DataTypes);

Tenant.hasMany(User, { foreignKey: 'tenantId' });
User.belongsTo(Tenant, { foreignKey: 'tenantId' });

Tenant.hasMany(Service, { foreignKey: 'tenantId' });
Service.belongsTo(Tenant, { foreignKey: 'tenantId' });

module.exports = { sequelize, Sequelize, Tenant, User, Service };
