const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const PresidentSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: [true, "Le nom d'utilisateur est requis"],
      unique: true,
      trim: true
    },
    password: {
      type: String,
      required: [true, 'Le mot de passe est requis'],
      minlength: [6, 'Le mot de passe doit comporter au moins 6 caractères'],
      select: false // Ne pas inclure ce champ par défaut dans les requêtes
    }
  },
  { timestamps: true }
);

// Middleware: Hash du mot de passe avant enregistrement
PresidentSchema.pre('save', async function(next) {
  // Si le mot de passe n'est pas modifié, continuer
  if (!this.isModified('password')) {
    return next();
  }
  try {
    // Générer un salt
    const salt = await bcrypt.genSalt(10);
    // Hasher le mot de passe avec le salt
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Méthode pour comparer les mots de passe
PresidentSchema.methods.matchPassword = async function(enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

// Méthode statique pour s'assurer qu'il n'y a qu'un seul président
PresidentSchema.statics.initialize = async function() {
  const count = await this.countDocuments();
  if (count === 0) {
    await this.create({
      username: 'president',
      password: 'President123!' // Sera hashé automatiquement via le middleware pre-save
    });
    console.log('Compte président initial créé');
  }
};

const President = mongoose.model('President', PresidentSchema);

module.exports = President; 