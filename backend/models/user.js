module.exports = (sequelize, DataTypes) => {
  const User = sequelize.define('User', {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    username: { type: DataTypes.STRING, unique: true, allowNull: false },
    password: { type: DataTypes.STRING, allowNull: false },
    role: { type: DataTypes.ENUM('SUPERVISEUR', 'CONSEILLER', 'AGENT'), allowNull: false },
    firstName: { type: DataTypes.STRING },
    lastName: { type: DataTypes.STRING },
    email: { type: DataTypes.STRING },
    phone: { type: DataTypes.STRING },
    position1: { type: DataTypes.STRING },
    position2: { type: DataTypes.STRING },
    position3: { type: DataTypes.STRING },
    tenantId: { type: DataTypes.INTEGER, allowNull: false }
  }, {
    tableName: 'users',
    timestamps: true
  });
  return User;
};
