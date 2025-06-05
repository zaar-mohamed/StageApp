const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const morgan = require('morgan');
const dotenv = require('dotenv');
const path = require('path');
const authRoutes = require('./routes/authRoutes');
const fs = require('fs');

// Charger les variables d'environnement de façon simple
dotenv.config();

// Vérifier si le fichier .env existe et afficher son contenu pour debug
const envPath = path.join(__dirname, '.env');
if (fs.existsSync(envPath)) {
  console.log('Le fichier .env existe à:', envPath);
  console.log('Contenu du fichier .env:');
  console.log(fs.readFileSync(envPath, 'utf8'));
} else {
  console.log('ATTENTION: Le fichier .env n\'existe PAS à:', envPath);
}

// Afficher les variables d'environnement
console.log('Variables d\'environnement chargées:');
console.log('MONGO_URI:', process.env.MONGO_URI);
console.log('JWT_SECRET:', process.env.JWT_SECRET ? '******' : 'NON DÉFINI');
console.log('NODE_ENV:', process.env.NODE_ENV);
console.log('PORT:', process.env.PORT);

const app = express();
const PORT = process.env.PORT || 3001;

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
  .then(() => console.log('Connexion à MongoDB réussie'))
  .catch((err) => console.error('Erreur de connexion MongoDB:', err));

// Routes
app.use('/api/auth', authRoutes);

// Route de santé
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'Auth service is healthy' });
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
  console.log(`Service d'authentification démarré sur le port ${PORT}`);
}); 