// user.js
module.exports = (sequelize, DataTypes) => {
    const user = sequelize.define('user', {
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
        allowNull: false
      },
      position: {
        type: DataTypes.STRING, // Ou ENUM si tu as une liste définie de postes
        allowNull: true
      },
      // ...
    });
  
    return user;
  };
  