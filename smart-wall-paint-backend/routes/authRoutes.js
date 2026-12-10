const express = require('express');
const router = express.Router();

console.log('AUTH ROUTES FILE LOADED');

const { registerUser, loginUser } = require('../controllers/authController');
const protect = require('../middleware/authMiddleware');

// Registration API
router.post('/register', registerUser);

// Login API
router.post('/login', loginUser);

// Protected Profile API
router.get('/profile', protect, (req, res) => {
    res.json({
        message: 'Protected route accessed successfully!',
        user: req.user
    });
});

module.exports = router;
