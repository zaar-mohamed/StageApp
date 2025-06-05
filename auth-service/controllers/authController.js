const jwt = require('jsonwebtoken');
const President = require('../models/President');

// Générer un token JWT
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: '24h'
  });
};

// @desc    Authentifier l'utilisateur (président) et obtenir un token
// @route   POST /api/auth/login
// @access  Public
exports.login = async (req, res) => {
  try {
    const { username, password } = req.body;

    // Vérifier si le username et le password sont fournis
    if (!username || !password) {
      return res.status(400).json({
        success: false,
        message: "Veuillez fournir un nom d'utilisateur et un mot de passe"
      });
    }

    // Vérifier si l'utilisateur existe
    const president = await President.findOne({ username }).select('+password');
    if (!president) {
      return res.status(401).json({
        success: false,
        message: "Identifiants invalides"
      });
    }

    // Vérifier si le mot de passe correspond
    const isMatch = await president.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Identifiants invalides"
      });
    }

    // Créer le token
    const token = generateToken(president._id);

    return res.status(200).json({
      success: true,
      token
    });
  } catch (error) {
    console.error('Erreur de login:', error);
    return res.status(500).json({
      success: false,
      message: 'Erreur du serveur',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Obtenir l'utilisateur actuellement connecté
// @route   GET /api/auth/me
// @access  Private
exports.getMe = async (req, res) => {
  try {
    const president = await President.findById(req.user._id);
    res.status(200).json({
      success: true,
      data: {
        _id: president._id,
        username: president.username
      }
    });
  } catch (error) {
    console.error('Erreur de récupération du profil:', error);
    return res.status(500).json({
      success: false,
      message: 'Erreur du serveur',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Initialiser le compte président si non existant
// @route   GET /api/auth/initialize
// @access  Public (mais idéalement devrait être protégé ou exécuté au démarrage uniquement)
exports.initializePresident = async (req, res) => {
  try {
    await President.initialize();
    res.status(200).json({
      success: true,
      message: 'Compte président initialisé ou déjà existant'
    });
  } catch (error) {
    console.error('Erreur d\'initialisation du compte président:', error);
    return res.status(500).json({
      success: false,
      message: 'Erreur du serveur',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
}; 