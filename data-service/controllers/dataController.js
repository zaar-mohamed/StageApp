const { getModel, listModels } = require('../services/modelService');

/**
 * Récupère la liste de tous les modèles disponibles
 * @route GET /api/data/models
 */
exports.getModels = (req, res) => {
  try {
    const models = listModels();
    res.status(200).json({
      success: true,
      count: models.length,
      data: models
    });
  } catch (error) {
    console.error('Erreur lors de la récupération des modèles:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des modèles',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

/**
 * Récupère tous les documents d'une collection
 * @route GET /api/data/:collection
 */
exports.getAll = async (req, res) => {
  try {
    // Décoder le nom de collection encodé dans l'URL
    const encodedCollection = req.params.collection;
    const collection = decodeURIComponent(encodedCollection);
    
    console.log(`Requête pour la collection: ${collection} (encodée: ${encodedCollection})`);
    
    const modelInfo = getModel(collection);
    
    if (!modelInfo) {
      console.log(`Collection non trouvée: "${collection}"`);
      console.log("Collections disponibles:", Object.keys(require('../services/modelService').listModels().reduce((acc, m) => ({ ...acc, [m.collectionName]: true }), {})));
      
      return res.status(404).json({
        success: false,
        message: `Collection '${collection}' non trouvée`
      });
    }

    const documents = await modelInfo.model.find();
    
    res.status(200).json({
      success: true,
      count: documents.length,
      data: documents,
      metadata: {
        collectionName: collection,
        originalName: modelInfo.originalName,
        fields: modelInfo.fields
      }
    });
  } catch (error) {
    console.error(`Erreur lors de la récupération des documents de ${req.params.collection}:`, error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des documents',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

/**
 * Récupère un document par son ID
 * @route GET /api/data/:collection/:id
 */
exports.getOne = async (req, res) => {
  try {
    // Décoder le nom de collection encodé dans l'URL
    const encodedCollection = req.params.collection;
    const collection = decodeURIComponent(encodedCollection);
    const { id } = req.params;
    
    const modelInfo = getModel(collection);
    
    if (!modelInfo) {
      return res.status(404).json({
        success: false,
        message: `Collection '${collection}' non trouvée`
      });
    }

    const document = await modelInfo.model.findById(id);
    
    if (!document) {
      return res.status(404).json({
        success: false,
        message: `Document avec l'ID '${id}' non trouvé dans la collection '${collection}'`
      });
    }
    
    res.status(200).json({
      success: true,
      data: document
    });
  } catch (error) {
    console.error(`Erreur lors de la récupération du document (${req.params.collection}/${req.params.id}):`, error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération du document',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

/**
 * Crée un nouveau document
 * @route POST /api/data/:collection
 */
exports.create = async (req, res) => {
  try {
    // Décoder le nom de collection encodé dans l'URL
    const encodedCollection = req.params.collection;
    const collection = decodeURIComponent(encodedCollection);
    
    const modelInfo = getModel(collection);
    
    if (!modelInfo) {
      return res.status(404).json({
        success: false,
        message: `Collection '${collection}' non trouvée`
      });
    }

    const document = await modelInfo.model.create(req.body);
    
    res.status(201).json({
      success: true,
      data: document
    });
  } catch (error) {
    console.error(`Erreur lors de la création du document dans ${req.params.collection}:`, error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la création du document',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

/**
 * Met à jour un document par son ID
 * @route PUT /api/data/:collection/:id
 */
exports.update = async (req, res) => {
  try {
    // Décoder le nom de collection encodé dans l'URL
    const encodedCollection = req.params.collection;
    const collection = decodeURIComponent(encodedCollection);
    const { id } = req.params;
    
    const modelInfo = getModel(collection);
    
    if (!modelInfo) {
      return res.status(404).json({
        success: false,
        message: `Collection '${collection}' non trouvée`
      });
    }

    const document = await modelInfo.model.findByIdAndUpdate(id, req.body, {
      new: true,
      runValidators: true
    });
    
    if (!document) {
      return res.status(404).json({
        success: false,
        message: `Document avec l'ID '${id}' non trouvé dans la collection '${collection}'`
      });
    }
    
    res.status(200).json({
      success: true,
      data: document
    });
  } catch (error) {
    console.error(`Erreur lors de la mise à jour du document (${req.params.collection}/${req.params.id}):`, error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la mise à jour du document',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

/**
 * Supprime un document par son ID
 * @route DELETE /api/data/:collection/:id
 */
exports.delete = async (req, res) => {
  try {
    // Décoder le nom de collection encodé dans l'URL
    const encodedCollection = req.params.collection;
    const collection = decodeURIComponent(encodedCollection);
    const { id } = req.params;
    
    const modelInfo = getModel(collection);
    
    if (!modelInfo) {
      return res.status(404).json({
        success: false,
        message: `Collection '${collection}' non trouvée`
      });
    }

    const document = await modelInfo.model.findByIdAndDelete(id);
    
    if (!document) {
      return res.status(404).json({
        success: false,
        message: `Document avec l'ID '${id}' non trouvé dans la collection '${collection}'`
      });
    }
    
    res.status(200).json({
      success: true,
      data: {}
    });
  } catch (error) {
    console.error(`Erreur lors de la suppression du document (${req.params.collection}/${req.params.id}):`, error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la suppression du document',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
}; 