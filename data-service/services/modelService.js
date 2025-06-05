const fs = require('fs').promises;
const path = require('path');
const { createModelFromCSV, normalizeCollectionName, getModelName } = require('../models/baseModel');

// Stocke les modèles générés en mémoire
const modelRegistry = {};

/**
 * Charge les modèles à partir des fichiers CSV et les enregistre dans le registre
 * @param {String} csvDirectory - Chemin vers le répertoire contenant les fichiers CSV
 * @returns {Promise<Object>} - Objet contenant les modèles générés
 */
exports.loadModelsFromCSVFiles = async (csvDirectory) => {
  try {
    // Lire le répertoire
    const files = await fs.readdir(csvDirectory);
    
    // Filtrer uniquement les fichiers CSV
    const csvFiles = files.filter(file => file.toLowerCase().endsWith('.csv'));
    
    // Pour chaque fichier CSV
    for (const file of csvFiles) {
      const filePath = path.join(csvDirectory, file);
      
      // Lire le contenu du fichier
      const content = await fs.readFile(filePath, 'utf8');
      
      // Extraire l'en-tête (première ligne)
      const lines = content.split('\n').filter(line => line.trim() !== '');
      if (lines.length === 0) continue;
      
      const header = lines[0];
      const fields = header.split(';').map(field => field.trim());
      
      // Créer le nom de la collection et du modèle
      const fileName = path.basename(file, '.csv');
      const collectionName = normalizeCollectionName(fileName);
      const modelName = getModelName(fileName);
      
      // Créer le modèle et l'enregistrer dans le registre
      const model = createModelFromCSV(collectionName, fields, modelName);
      modelRegistry[collectionName] = {
        model,
        fields,
        originalName: fileName
      };
      
      console.log(`Modèle généré pour ${fileName} => ${collectionName}`);
    }
    
    return modelRegistry;
  } catch (error) {
    console.error('Erreur lors du chargement des modèles:', error);
    throw error;
  }
};

/**
 * Récupère un modèle du registre par son nom de collection
 * @param {String} collectionName - Nom de la collection
 * @returns {Object|null} - Informations sur le modèle ou null si non trouvé
 */
exports.getModel = (collectionName) => {
  return modelRegistry[collectionName] || null;
};

/**
 * Liste tous les modèles disponibles
 * @returns {Array} - Tableau des modèles disponibles avec leurs métadonnées
 */
exports.listModels = () => {
  return Object.entries(modelRegistry).map(([collectionName, info]) => ({
    collectionName,
    originalName: info.originalName,
    fields: info.fields
  }));
};

// Fonction d'initialisation à appeler au démarrage
exports.initializeModels = async () => {
  // Déterminer le chemin du répertoire CSV
  let csvDirectory = process.env.CSV_DIRECTORY;
  
  if (!csvDirectory) {
    csvDirectory = path.join(__dirname, '../../csv files');
    console.log(`CSV_DIRECTORY non spécifié, utilisation du chemin par défaut: ${csvDirectory}`);
  } else {
    // Si le chemin est relatif, le résoudre par rapport au répertoire courant
    if (!path.isAbsolute(csvDirectory)) {
      csvDirectory = path.join(__dirname, '../..', csvDirectory);
    }
    console.log(`Utilisation du répertoire CSV: ${csvDirectory}`);
  }
  
  try {
    // Vérifier que le répertoire existe
    try {
      await fs.access(csvDirectory);
    } catch (error) {
      console.error(`Le répertoire CSV n'existe pas: ${csvDirectory}`);
      console.error('Erreur:', error.message);
      return;
    }
    
    // Charger les modèles
    const models = await exports.loadModelsFromCSVFiles(csvDirectory);
    console.log(`${Object.keys(models).length} modèles ont été initialisés:`);
    Object.keys(models).forEach(model => {
      console.log(`- ${model} (${models[model].originalName})`);
    });
  } catch (error) {
    console.error('Erreur lors de l\'initialisation des modèles:', error);
  }
}; 