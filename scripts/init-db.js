// scripts/init-db.js
require('dotenv').config();
const bcrypt = require('bcrypt');

// 1) Connexion Sequelize (réutilise ta config existante)
const sequelize = require('../backend/database');

// 2) Modèles + associations (réutilise ton agrégateur)
const { UserModel, Tenant } = require('../backend/models/sequelizeModels');

(async () => {
  try {
    console.log('→ Connexion à PostgreSQL…');
    await sequelize.authenticate();

    console.log('→ Création/Reset des tables à partir des modèles…');
    // Base vide => OK pour force:true (drop + create)
    await sequelize.sync({ force: true });

    console.log('→ Création du tenant de démo…');
    const tenant = await Tenant.create({ name: 'Entreprise Démo' });

    console.log('→ Création de l’utilisateur admin (hash du mot de passe)…');
    const passwordHash = await bcrypt.hash('admin123', 10);

    await UserModel.create({
      username: 'admin',
      password: passwordHash,
      role: 'SUPERVISEUR',     // d’après ton ENUM
      firstName: 'Admin',       // obligatoires dans ton modèle
      lastName: 'Démo',         // obligatoires dans ton modèle
      // status: 'ACTIF',       // inutile: par défaut ACTIF
      // phoneNumber: null,     // optionnel
      // position: null,        // optionnel
      tenantId: tenant.id       // FK obligatoire pour multi-tenant
    });

    console.log('✅ Base initialisée.');
    console.log('   Tenant :', tenant.name);
    console.log('   Admin  : username=admin / password=admin123');
    process.exit(0);
  } catch (err) {
    console.error('❌ Erreur init DB :', err);
    process.exit(1);
  }
})();
