const express = require('express');
const { createUser, loginUser, listUsers, deleteUser } = require('../controllers/userController');
const { verifyToken, verifyRole } = require('../middleware/verifyToken');
const router = express.Router();

// Route pour afficher la liste des utilisateurs (accessible uniquement par les superviseurs)
router.get('/users', verifyToken, verifyRole('SUPERVISEUR'), listUsers);

// Route pour ajouter un nouvel utilisateur (la méthode POST sur '/api/users')
router.post('/users', verifyToken, createUser);

// Route pour la connexion d'un utilisateur
router.post('/login', loginUser);

// Ajouter cette ligne dans UserRoutes.js
router.delete('/users/:id', verifyToken, verifyRole('SUPERVISEUR'), deleteUser);


module.exports = router;
