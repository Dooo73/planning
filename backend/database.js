// Importe Sequelize
const Sequelize = require('sequelize');

// Configure la connexion à la base de données
const sequelize = new Sequelize('base_donnes_planning', 'do', '8092', {
  host: 'localhost',
  dialect: 'postgres',
});

// Exporte l'instance de Sequelize
module.exports = sequelize;
