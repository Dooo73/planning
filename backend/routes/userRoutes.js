const express = require('express');
const { createUser, loginUser } = require('../controllers/userController'); // Importe les deux fonctions
const router = express.Router();

// Route pour ajouter un nouvel utilisateur
router.post('/user', createUser);

// Route pour la connexion d'un utilisateur
router.post('/login', loginUser);

// Exporte toutes tes routes
module.exports = router;
