
const express = require('express');
const router = express.Router();

const {
    saveProject,
    getMyProjects,
    deleteProject
} = require('../controllers/projectController');

const protect = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

// Save Project (Login required)
router.post(
    '/save',
    protect,
    upload.single('editedImage'),
    saveProject
);

// Get All Saved Projects (Login required)
router.get(
    '/my-projects',
    protect,
    getMyProjects
);

// Delete Saved Project (Login required)
router.delete(
    '/:id',
    protect,
    deleteProject
);

module.exports = router;
