const jwt = require('jsonwebtoken');
const President = require('../models/President');

// Middleware pour protéger les routes
exports.protect = async (req, res, next) => {
  let token;
  
  // Vérifier si le header d'autorisation est présent et commence par 'Bearer'
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    try {
      // Extraire le token du header
      token = req.headers.authorization.split(' ')[1];
      
      // Vérifier le token
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      
      // Ajouter l'utilisateur à la requête (sans le mot de passe)
      req.user = await President.findById(decoded.id).select('-password');
      
      next();
    } catch (error) {
      console.error('Erreur d\'authentification:', error);
      return res.status(401).json({
        success: false,
        message: 'Non autorisé, token invalide'
      });
    }
  }

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Non autorisé, aucun token fourni'
    });
  }
};

// Middleware pour vérifier si l'utilisateur est le président
exports.isPresident = (req, res, next) => {
  if (req.user && req.user.username === 'president') {
    next();
  } else {
    return res.status(403).json({
      success: false,
      message: 'Accès refusé, autorisation insuffisante'
    });
  }
}; 