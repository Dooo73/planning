const express = require('express');
const { createUser, loginUser } = require('../controllers/userController');
const verifyToken = require('../middleware/verifyToken'); // Assure-toi que le chemin est correct
const router = express.Router();

// Route pour ajouter un nouvel utilisateur
router.post('/user', verifyToken, createUser);

// Route pour la connexion d'un utilisateur
router.post('/login', loginUser);

// Exporte toutes tes routes
module.exports = router;
