const mongoose = require('mongoose');

/**
 * Crée un modèle Mongoose dynamiquement à partir des noms de colonnes CSV
 * @param {String} collectionName - Le nom de la collection MongoDB
 * @param {Array} fields - Tableau des noms de champs
 * @param {String} modelName - Le nom du modèle en pascal case
 * @returns {mongoose.Model} - Le modèle Mongoose créé
 */
exports.createModelFromCSV = (collectionName, fields, modelName) => {
  // Créer un schéma dynamique où tous les champs sont de type String
  const schemaFields = {};
  fields.forEach(field => {
    schemaFields[field] = {
      type: String,
      trim: true
    };
  });

  // Ajouter des timestamps
  const schema = new mongoose.Schema(schemaFields, { timestamps: true });

  // Créer et retourner le modèle
  return mongoose.model(modelName, schema, collectionName);
};

/**
 * Convertit un nom de fichier en nom de collection MongoDB valide
 * @param {String} fileName - Le nom du fichier CSV (avec ou sans extension)
 * @returns {String} - Le nom de collection normalisé
 */
exports.normalizeCollectionName = (fileName) => {
  // Enlever l'extension .csv s'il y en a une
  let name = fileName.replace(/\.csv$/i, '');
  
  // Remplacer les espaces et caractères spéciaux par des underscores
  name = name.replace(/[^a-zA-Z0-9\u0600-\u06FF]/g, '_');
  
  return name;
};

/**
 * Convertit un nom de fichier en nom de modèle PascalCase
 * @param {String} fileName - Le nom du fichier CSV (avec ou sans extension)
 * @returns {String} - Le nom du modèle en PascalCase
 */
exports.getModelName = (fileName) => {
  // Enlever l'extension .csv et tout autre caractère non autorisé
  const cleanName = fileName
    .replace(/\.csv$/i, '')
    .replace(/[^a-zA-Z0-9\u0600-\u06FF]/g, '_');
  
  // Générer un nom unique basé sur la translitération ou un identifiant
  return 'Model_' + cleanName;
}; 