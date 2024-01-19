module.exports = (sequelize, DataTypes) => {
    const Tenant = sequelize.define('tenant', {
      // Définition des champs pour le tenant
      // Par exemple:
      name: {
        type: DataTypes.STRING,
        allowNull: false
      }
      // Ajoute d'autres champs nécessaires ici
    });
  
    return Tenant;
  };
  