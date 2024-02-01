//userRoutes.js

const express = require('express');
const { createUser, loginUser, listUsers, deleteUser, getUser, updateUser, resetPassword  } = require('../controllers/userController');
const { verifyToken, verifyRole } = require('../middleware/verifyToken');
const router = express.Router();

// Route pour afficher la liste des utilisateurs (accessible uniquement par les superviseurs)
router.get('/users', verifyToken, verifyRole('SUPERVISEUR'), listUsers);

// Route pour ajouter un nouvel utilisateur (la méthode POST sur '/api/users')
router.post('/users', verifyToken, createUser);

// Route pour la connexion d'un utilisateur
router.post('/login', loginUser);

// Route pour supprimer un utilisateur
router.delete('/users/:id', verifyToken, verifyRole('SUPERVISEUR'), deleteUser);

// Route pour récupérer un utilisateur spécifique
router.get('/users/:id', verifyToken, verifyRole('SUPERVISEUR'), getUser);

// Route pour mettre à jour un utilisateur
router.put('/users/:id', verifyToken, verifyRole('SUPERVISEUR'), updateUser);

// Route pour réinitialiser le mot de passe
router.post('/users/:userId/reset-password', verifyToken, verifyRole('SUPERVISEUR'), resetPassword);

module.exports = router;
