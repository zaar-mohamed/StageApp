# Application de Gestion des Données Communales

Cette application permet de gérer les données d'une commune rurale en utilisant une architecture microservices avec Node.js, MongoDB et React.

## Architecture

L'application est composée des microservices suivants :

- **Service d'authentification** (auth-service) : Gestion de l'authentification avec JWT
- **Service de gestion des données** (data-service) : API CRUD pour les données
- **Service d'importation** (import-service) : Import des données CSV dans MongoDB
- **Frontend** (frontend) : Interface utilisateur en React
- **Base de données** (mongodb) : MongoDB pour le stockage des données

## Prérequis

- Docker et Docker Compose
- Node.js (pour le développement local)
- Un dossier contenant les fichiers CSV à importer

## Installation et lancement

### 1. Cloner le dépôt

```bash
git clone <url-du-depot>
cd commune_app
```

### 2. Préparer les fichiers CSV

Placez vos fichiers CSV dans le dossier `csv files` à la racine du projet. Les fichiers doivent avoir une structure avec des en-têtes séparés par des points-virgules (`;`).

### 3. Lancer l'application avec Docker Compose

```bash
docker-compose up -d
```

Cette commande va :
- Construire les images Docker pour chaque service
- Créer et démarrer les conteneurs
- Configurer le réseau entre les services
- Monter les volumes nécessaires

### 4. Initialiser le compte président

Accédez à l'URL suivante pour initialiser le compte président :

```
http://localhost:3001/api/auth/initialize
```

Cela créera un compte avec les identifiants par défaut :
- Nom d'utilisateur : `president`
- Mot de passe : `President123!`

### 5. Accéder à l'application

- **Frontend** : http://localhost:3000
- **API d'authentification** : http://localhost:3001
- **API de données** : http://localhost:3002
- **MongoDB** : mongodb://localhost:27017

## Développement

Pour développer localement sans Docker :

### Service d'authentification

```bash
cd auth-service
npm install
npm run dev
```

### Service de gestion des données

```bash
cd data-service
npm install
npm run dev
```

### Frontend

```bash
cd frontend
npm install
npm start
```

## Sécurité

- Toutes les routes d'API (sauf login et initialize) sont protégées par JWT
- Les mots de passe sont hashés avec bcrypt
- Seul le président peut accéder aux données

## Personnalisation

- Modifier les variables d'environnement dans le fichier `docker-compose.yml`
- Personnaliser l'interface utilisateur dans le dossier `frontend/src`
- Ajouter des fonctionnalités aux services existants

## Licence

Ce projet est sous licence ISC. 