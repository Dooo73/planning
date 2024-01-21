const express = require('express');
const { createUser, loginUser, listUsers } = require('../controllers/userController');
const { verifyToken, verifyRole } = require('../middleware/verifyToken');
const router = express.Router();


router.get('/users', verifyToken, verifyRole('SUPERVISEUR'), listUsers); // Utilise verifyToken et verifyRole

// Route pour ajouter un nouvel utilisateur
router.post('/user', verifyToken, createUser);

// Route pour la connexion d'un utilisateur
router.post('/login', loginUser);

// Route protégée qui nécessite un rôle SUPERVISEUR
router.get('/some-protected-route', verifyRole('SUPERVISEUR'), (req, res) => {
    // La logique de la route ici
});

module.exports = router;
