const fs = require('fs').promises;
const path = require('path');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const csvParser = require('csv-parser');
const { createReadStream } = require('fs');

// Charger les variables d'environnement avec chemin explicite
dotenv.config({ path: path.join(__dirname, '.env') });

// Vérifier les variables d'environnement
console.log('MONGO_URI:', process.env.MONGO_URI);
console.log('NODE_ENV:', process.env.NODE_ENV);
console.log('CSV_DIRECTORY:', process.env.CSV_DIRECTORY);

// Connexion à MongoDB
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
    importData();
  })
  .catch((err) => console.error('Erreur de connexion MongoDB:', err));

// Fonction pour normaliser le nom de collection
const normalizeCollectionName = (fileName) => {
  // Enlever l'extension .csv s'il y en a une
  let name = fileName.replace(/\.csv$/i, '');
  
  // Remplacer les espaces et caractères spéciaux par des underscores
  name = name.replace(/[^a-zA-Z0-9\u0600-\u06FF]/g, '_');
  
  return name;
};

// Fonction pour importer les données CSV dans MongoDB
const importData = async () => {
  try {
    const csvDirectory = process.env.CSV_DIRECTORY || path.join(__dirname, '../csv-files');
    console.log(`Recherche des fichiers CSV dans: ${csvDirectory}`);
    
    // Lire le répertoire
    const files = await fs.readdir(csvDirectory);
    
    // Filtrer uniquement les fichiers CSV
    const csvFiles = files.filter(file => file.toLowerCase().endsWith('.csv'));
    console.log(`Fichiers CSV trouvés: ${csvFiles.length}`);
    
    // Pour chaque fichier CSV
    for (const file of csvFiles) {
      const filePath = path.join(csvDirectory, file);
      console.log(`Traitement du fichier: ${file}`);
      
      // Lire le contenu du fichier
      const content = await fs.readFile(filePath, 'utf8');
      
      // Extraire l'en-tête (première ligne)
      const lines = content.split('\n').filter(line => line.trim() !== '');
      if (lines.length === 0) {
        console.log(`Le fichier ${file} est vide, passage au suivant`);
        continue;
      }
      
      const header = lines[0];
      const fields = header.split(';').map(field => field.trim());
      
      // Créer le nom de la collection
      const collectionName = normalizeCollectionName(path.basename(file, '.csv'));
      console.log(`Collection: ${collectionName}`);
      
      // Créer un schéma dynamique
      const schemaFields = {};
      fields.forEach(field => {
        schemaFields[field] = {
          type: String,
          trim: true
        };
      });
      
      // Créer le modèle
      const schema = new mongoose.Schema(schemaFields, { timestamps: true });
      let Model;
      
      try {
        // Vérifier si le modèle existe déjà
        Model = mongoose.model(collectionName);
      } catch (error) {
        // Si le modèle n'existe pas, le créer
        Model = mongoose.model(collectionName, schema);
      }
      
      // Vider la collection avant d'importer de nouvelles données
      await Model.deleteMany({});
      console.log(`Collection ${collectionName} vidée`);
      
      // Lire et parser le fichier CSV
      const records = [];
      
      // Lire les lignes de données (à partir de la deuxième ligne)
      for (let i = 1; i < lines.length; i++) {
        const line = lines[i];
        if (!line.trim()) continue;
        
        const values = line.split(';').map(value => value.trim());
        const record = {};
        
        // Associer chaque valeur à son champ correspondant
        fields.forEach((field, index) => {
          record[field] = values[index] || '';
        });
        
        records.push(record);
      }
      
      // Insérer les enregistrements dans la base de données
      if (records.length > 0) {
        await Model.insertMany(records);
        console.log(`${records.length} enregistrements importés dans ${collectionName}`);
      } else {
        console.log(`Aucun enregistrement à importer pour ${collectionName}`);
      }
    }
    
    console.log('Importation terminée avec succès');
    // Fermer la connexion à la base de données après l'importation
    setTimeout(() => {
      mongoose.connection.close();
      console.log('Connexion à MongoDB fermée');
      process.exit(0);
    }, 1000);
    
  } catch (error) {
    console.error('Erreur lors de l\'importation des données:', error);
    process.exit(1);
  }
}; 