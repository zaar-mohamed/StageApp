const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const morgan = require('morgan');
const dotenv = require('dotenv');
const path = require('path');

// Importer les routes
const dataRoutes = require('./routes/dataRoutes');
const { verifyToken } = require('./middleware/authMiddleware');
// Importer le service de modèles
const { initializeModels } = require('./services/modelService');

// Charger les variables d'environnement avec chemin explicite
dotenv.config({ path: path.join(__dirname, '.env') });

// Vérifier les variables d'environnement
console.log('MONGO_URI:', process.env.MONGO_URI);
console.log('NODE_ENV:', process.env.NODE_ENV);

const app = express();
const PORT = process.env.PORT || 3002;

// Middleware
app.use(cors());
app.use(morgan('dev'));
app.use(express.json());

// Connexion à MongoDB avec options explicites pour IPv4
// Vérifier si MONGO_URI est défini
const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/commune';
mongoose
  .connect(mongoUri, {
    useNewUrlParser: true, 
    useUnifiedTopology: true,
    family: 4 // Force IPv4
  })
  .then(() => {
    console.log('Connexion à MongoDB réussie');
    // Initialiser les modèles après la connexion à MongoDB
    return initializeModels();
  })
  .then(() => {
    console.log('Modèles initialisés avec succès');
  })
  .catch((err) => console.error('Erreur de connexion MongoDB:', err));

// Middleware globaux
app.use('/api/data', verifyToken);

// Routes
app.use('/api/data', dataRoutes);

// Route de santé
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'Data service is healthy' });
});

// Gestionnaire d'erreurs
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    message: 'Une erreur est survenue sur le serveur',
    error: process.env.NODE_ENV === 'development' ? err.message : {}
  });
});

// Démarrage du serveur
app.listen(PORT, () => {
  console.log(`Service de gestion des données démarré sur le port ${PORT}`);
}); 