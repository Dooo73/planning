const express = require('express');
const router = express.Router();
const { verifyToken, verifyRole, resolveTenant } = require('../middleware/auth');
const { listUsers, createUser, getUser, updateUser, deleteUser } = require('../controllers/userController');

router.use(verifyToken, resolveTenant);

router.get('/users', verifyRole('SUPERVISEUR'), listUsers);
router.post('/users', verifyRole('SUPERVISEUR'), createUser);
router.get('/users/:id', verifyRole('SUPERVISEUR'), getUser);
router.put('/users/:id', verifyRole('SUPERVISEUR'), updateUser);
router.delete('/users/:id', verifyRole('SUPERVISEUR'), deleteUser);

module.exports = router;
