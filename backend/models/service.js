module.exports = (sequelize, DataTypes) => {
  const Service = sequelize.define('Service', {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    date: { type: DataTypes.DATEONLY, allowNull: false },
    startTime: { type: DataTypes.TIME, allowNull: true },
    endTime: { type: DataTypes.TIME, allowNull: true },
    period: { type: DataTypes.ENUM('MATIN','APRES_MIDI','JOURNEE'), allowNull: true },
    type: { type: DataTypes.ENUM('INHUMATION','CREMATION','CONVOI','AUTRE'), allowNull: false },
    location: { type: DataTypes.STRING, allowNull: false },
    agency: { type: DataTypes.STRING, allowNull: true },
    company: { type: DataTypes.STRING, allowNull: true },
    counselor: { type: DataTypes.STRING, allowNull: true },
    deceasedName: { type: DataTypes.STRING, allowNull: true },
    masterOfCeremony: { type: DataTypes.STRING, allowNull: true },
    porters: { type: DataTypes.ARRAY(DataTypes.STRING), allowNull: true },
    status: { type: DataTypes.ENUM('BROUILLON','VALIDE','ANNULE'), defaultValue: 'BROUILLON' },
    tenantId: { type: DataTypes.INTEGER, allowNull: false }
  }, {
    tableName: 'services',
    timestamps: true
  });
  return Service;
};
