const express = require('express');
const router = express.Router();
const { verifyToken, resolveTenant } = require('../middleware/auth');
const { listServices, createService, publishService, cancelService } = require('../controllers/serviceController');

router.use(verifyToken, resolveTenant);

router.get('/services', listServices);
router.post('/services', createService);
router.post('/services/:id/publish', publishService);
router.post('/services/:id/cancel', cancelService);

module.exports = router;
