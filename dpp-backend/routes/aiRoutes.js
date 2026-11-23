const express = require('express');
const router = express.Router();
const aiController = require('../controllers/aiController');
const authMiddleware = require('../middleware/authMiddleware');

// Endpoint per l'estrazione multimodale della composizione tessile
router.post('/analyze-material', authMiddleware, aiController.handleUpload, aiController.analyzeMaterial);

module.exports = router;