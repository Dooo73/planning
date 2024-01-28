// user.js
module.exports = (sequelize, DataTypes) => {
  const UserModel = sequelize.define('User', {
    username: {
      type: DataTypes.STRING,
      unique: true,
      allowNull: false
    },
    password: {
      type: DataTypes.STRING,
      allowNull: false
    },
    role: {
      type: DataTypes.ENUM('SUPERVISEUR', 'CONSEILLER', 'AGENT'),
      allowNull: false
    },
    firstName: {
      type: DataTypes.STRING,
      allowNull: false
    },
    lastName: {
      type: DataTypes.STRING,
      allowNull: false
    },
    phoneNumber: {
      type: DataTypes.STRING,
      allowNull: true // Peut-être facultatif ?
    },
    status: {
      type: DataTypes.ENUM('ACTIF', 'INACTIF'),
      allowNull: false,
      defaultValue: 'ACTIF'
    },
    position: {
      type: DataTypes.STRING, // Ou ENUM si tu as une liste définie de postes
      allowNull: true
    },
    position2: {
      type: DataTypes.STRING,
      allowNull: true
    },
    position3: {
      type: DataTypes.STRING,
      allowNull: true
    }
  }, {
    tableName: 'users', // Force Sequelize à utiliser le nom de table 'users' au lieu de 'Users' ou 'User'
    timestamps: true, // Active les champs timestamps (createdAt, updatedAt) si ta table les utilise
    // D'autres options de configuration peuvent être ici
  });

  return UserModel;
};
