const axios = require('axios');

// Middleware pour vérifier le token JWT auprès du service d'authentification
exports.verifyToken = async (req, res, next) => {
  try {
    // Vérifier si le header d'autorisation est présent et commence par 'Bearer'
    if (
      !req.headers.authorization ||
      !req.headers.authorization.startsWith('Bearer')
    ) {
      return res.status(401).json({
        success: false,
        message: 'Non autorisé, aucun token fourni'
      });
    }

    const token = req.headers.authorization.split(' ')[1];
    
    // Appeler le service d'authentification pour vérifier le token
    const authServiceUrl = process.env.AUTH_SERVICE_URL || 'http://localhost:3001';
    
    try {
      const response = await axios.get(`${authServiceUrl}/api/auth/verify-token`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      
      // Si la requête réussit, ajouter les informations de l'utilisateur à la requête
      if (response.data && response.data.success) {
        req.user = response.data.user;
        next();
      } else {
        throw new Error('Token non valide');
      }
    } catch (error) {
      console.error('Erreur de vérification du token:', error.message);
      return res.status(401).json({
        success: false,
        message: 'Non autorisé, token invalide'
      });
    }
  } catch (error) {
    console.error('Erreur du middleware d\'authentification:', error);
    return res.status(500).json({
      success: false,
      message: 'Erreur du serveur pendant la vérification du token'
    });
  }
}; 