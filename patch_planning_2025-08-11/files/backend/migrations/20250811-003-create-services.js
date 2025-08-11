'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('services', {
      id: { type: Sequelize.INTEGER, autoIncrement: true, primaryKey: true },
      date: { type: Sequelize.DATEONLY, allowNull: false },
      startTime: { type: Sequelize.TIME },
      endTime: { type: Sequelize.TIME },
      period: { type: Sequelize.ENUM('MATIN','APRES_MIDI','JOURNEE') },
      type: { type: Sequelize.ENUM('INHUMATION','CREMATION','CONVOI','AUTRE'), allowNull: false },
      location: { type: Sequelize.STRING, allowNull: false },
      agency: { type: Sequelize.STRING },
      company: { type: Sequelize.STRING },
      counselor: { type: Sequelize.STRING },
      deceasedName: { type: Sequelize.STRING },
      masterOfCeremony: { type: Sequelize.STRING },
      porters: { type: Sequelize.ARRAY(Sequelize.STRING) },
      status: { type: Sequelize.ENUM('BROUILLON','VALIDE','ANNULE'), defaultValue: 'BROUILLON' },
      tenantId: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: 'tenants', key: 'id' },
        onDelete: 'CASCADE'
      },
      createdAt: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.fn('now') },
      updatedAt: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.fn('now') }
    });
  },
  async down(queryInterface) {
    await queryInterface.dropTable('services');
    await queryInterface.sequelize.query('DROP TYPE IF EXISTS "enum_services_period";');
    await queryInterface.sequelize.query('DROP TYPE IF EXISTS "enum_services_type";');
    await queryInterface.sequelize.query('DROP TYPE IF EXISTS "enum_services_status";');
  }
};
