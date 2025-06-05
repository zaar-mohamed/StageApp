const express = require('express');
const {
  getModels,
  getAll,
  getOne,
  create,
  update,
  delete: deleteOne
} = require('../controllers/dataController');

const router = express.Router();

// Routes pour les modèles
router.get('/models', getModels);

// Routes CRUD pour les collections
router.route('/:collection')
  .get(getAll)
  .post(create);

router.route('/:collection/:id')
  .get(getOne)
  .put(update)
  .delete(deleteOne);

module.exports = router; 