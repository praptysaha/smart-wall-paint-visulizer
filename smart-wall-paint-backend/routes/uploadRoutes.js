
const express = require('express');
const router = express.Router();

const upload = require('../middleware/uploadMiddleware');
const { uploadImage } = require('../controllers/uploadController');
const protect = require('../middleware/authMiddleware');

// Upload Room Image (Login required)
router.post('/image', protect, upload.single('image'), uploadImage);

module.exports = router;
