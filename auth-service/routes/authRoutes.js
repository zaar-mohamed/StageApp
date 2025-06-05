const express = require('express');
const { login, getMe, initializePresident } = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

// Routes publiques
router.post('/login', login);
router.get('/initialize', initializePresident);

// Routes protégées (nécessitent un token JWT)
router.get('/me', protect, getMe);

// Route pour vérifier la validité du token (utile pour le frontend)
router.get('/verify-token', protect, (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Token valide',
    user: {
      id: req.user._id,
      username: req.user.username
    }
  });
});

module.exports = router; 