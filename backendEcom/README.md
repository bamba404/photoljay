# 🛒 E-commerce Platform - Documentation Complète

## 📋 Vue d'ensemble

Plateforme e-commerce complète avec backend Node.js/Express et base de données PostgreSQL. Le système gère les annonces, l'authentification des utilisateurs, la modération et les notifications.

## 🏗️ Architecture

```
projet/
├── Backend/                 # API REST Node.js + Express
│   ├── src/
│   │   ├── modules/        # Modules métier (auth, annonce, user, notification)
│   │   ├── middleware/     # Middlewares d'authentification et autorisation
│   │   ├── types/         # Types TypeScript
│   │   └── utils/         # Utilitaires (upload Cloudinary)
│   ├── prisma/            # ORM Prisma + migrations
│   └── scripts/           # Scripts automatisés (expiration annonces)
├── frontend/              # Interface utilisateur (à développer)
└── Documentation/         # Fichiers de documentation
```

## 🚀 Démarrage rapide

### Backend
```bash
cd Backend
npm install
npm run dev  # Démarre sur http://localhost:3000
```

### Frontend (à créer)
```bash
cd frontend
npm install
npm start    # À configurer selon votre framework
```

## 📚 Documentation

| Fichier | Description |
|---------|-------------|
| [`API_DOCUMENTATION.md`](./API_DOCUMENTATION.md) | **📖 Documentation complète de l'API** - Tous les endpoints, formats de données, exemples |
| [`FRONTEND_CONFIG.md`](./FRONTEND_CONFIG.md) | **⚙️ Configuration Frontend** - Variables d'environnement, constantes, helpers |
| [`FRONTEND_EXAMPLES.md`](./FRONTEND_EXAMPLES.md) | **💡 Exemples d'implémentation** - Services API, hooks React, utilitaires |

## 🎯 Fonctionnalités principales

### 🔐 Authentification
- ✅ Inscription/Connexion avec JWT
- ✅ Système de rôles (USER, VIP, MODERATOR)
- ✅ Refresh tokens automatiques
- ✅ Middleware de protection des routes

### 📋 Gestion des annonces
- ✅ Création d'annonces avec images (Cloudinary)
- ✅ Liste publique des annonces validées
- ✅ Système de modération
- ✅ Expiration automatique (CRON jobs)
- ✅ Compteur de vues

### 👥 Gestion des utilisateurs
- ✅ Profils utilisateurs
- ✅ Promotion VIP par modérateurs
- ✅ Gestion des rôles et permissions

### 🔔 Système de notifications
- ✅ Notifications d'expiration d'annonces
- ✅ Notifications de modération
- ✅ Marquage comme lu/non lu

## 🛠️ Stack technique

### Backend
- **Runtime**: Node.js 22+
- **Framework**: Express.js
- **Base de données**: PostgreSQL
- **ORM**: Prisma
- **Authentification**: JWT (jsonwebtoken)
- **Upload d'images**: Cloudinary
- **Validation**: Zod
- **CRON**: node-cron
- **TypeScript**: Support complet

### Frontend (recommandé)
- **Framework**: React 18+ / Next.js / Vue.js
- **État**: Context API / Redux / Zustand
- **Requêtes**: Fetch API / Axios
- **UI**: Material-UI / Tailwind / Chakra UI
- **Routing**: React Router / Next.js Router

## 🔑 Variables d'environnement

### Backend (.env)
```env
DATABASE_URL="postgresql://user:password@localhost:5432/ecommerce_db"
JWT_SECRET="your-jwt-secret"
JWT_REFRESH_SECRET="your-refresh-secret"
CLOUDINARY_CLOUD_NAME="your-cloud-name"
CLOUDINARY_API_KEY="your-api-key"
CLOUDINARY_API_SECRET="your-api-secret"
SYSTEM_TOKEN="system-moderator-token"
```

### Frontend (.env)
```env
REACT_APP_API_URL=http://localhost:3000
REACT_APP_MAX_FILE_SIZE=5242880
REACT_APP_ALLOWED_FILE_TYPES=image/jpeg,image/png,image/gif,image/webp
```

## 📊 Base de données

### Modèles principaux
- **User**: Utilisateurs avec rôles
- **Annonce**: Annonces avec modération
- **Notification**: Système de notifications

### Relations
- User → Annonces (1:N)
- User → Notifications (1:N)
- Annonce → Notifications (1:N)

## 🛡️ Sécurité

- ✅ Hachage des mots de passe (bcrypt)
- ✅ Tokens JWT sécurisés
- ✅ Validation des données (Zod)
- ✅ Middleware d'autorisation par rôle
- ✅ Protection CORS
- ✅ Limitation de taille des uploads

## 🎭 Rôles et permissions

| Rôle | Créer annonces | Modérer | Voir utilisateurs | Promouvoir VIP |
|------|----------------|---------|-------------------|----------------|
| **USER** | ✅ | ❌ | ❌ | ❌ |
| **VIP** | ✅ | ❌ | ❌ | ❌ |
| **MODERATOR** | ❌ | ✅ | ✅ | ✅ |

## 🚀 Endpoints API principaux

### Authentification
- `POST /auth/register` - Inscription
- `POST /auth/login` - Connexion
- `POST /auth/refresh` - Rafraîchir token
- `POST /auth/logout` - Déconnexion

### Annonces
- `GET /annonce/list` - Liste publique
- `POST /annonce/create` - Créer annonce
- `GET /annonce/:id` - Détail annonce
- `GET /annonce/pending` - En attente (modérateurs)
- `PATCH /annonce/moderate/:id` - Modérer

### Utilisateurs
- `GET /user/profile` - Profil utilisateur
- `GET /user/list` - Liste (modérateurs)
- `PATCH /user/:id/promote-vip` - Promouvoir VIP

### Notifications
- `GET /notification` - Liste notifications
- `PATCH /notification/:id/read` - Marquer comme lu

## 🔄 Workflows automatisés

### CRON Jobs
- **Lundi 2h**: Expiration des annonces anciennes
- **Quotidien 18h**: Notifications d'expiration urgentes

### Modération
1. Utilisateur crée une annonce
2. Annonce en attente de modération
3. Modérateur approuve/rejette
4. Notification envoyée à l'utilisateur

## 🐛 Débogage

### Logs utiles
```bash
# Démarrer avec logs détaillés
DEBUG=* npm run dev

# Logs Prisma
npx prisma studio

# Vérifier base de données
npx prisma db pull
```

### Tests rapides
```bash
# Test endpoints
./Backend/test-api.sh

# Test base de données
npx prisma migrate status
```

## 📈 Performances

### Optimisations backend
- ✅ Pagination des listes
- ✅ Index sur colonnes fréquentes
- ✅ Upload optimisé avec Cloudinary
- ✅ Cache des tokens JWT

### Recommandations frontend
- 🔄 Pagination côté client
- 🔄 Cache des requêtes
- 🔄 Lazy loading des images
- 🔄 Debounce des recherches

## 🚀 Déploiement

### Backend
```bash
# Build
npm run build

# Production
npm start
```

### Variables de production
- Base de données PostgreSQL distante
- Clés Cloudinary de production
- Secrets JWT sécurisés
- CORS configuré pour le domaine frontend

## 🤝 Développement Frontend

### Structure recommandée
```
frontend/src/
├── api/              # Services API
├── components/       # Composants réutilisables
├── pages/           # Pages/Routes
├── hooks/           # Hooks personnalisés
├── utils/           # Utilitaires et constantes
└── contexts/        # Contextes React
```

### Étapes de développement
1. **Configuration**: Variables d'environnement
2. **Services**: API calls et authentification
3. **Routing**: Navigation et protection des routes
4. **Components**: Interface utilisateur
5. **State**: Gestion de l'état global
6. **Testing**: Tests unitaires et intégration

---

## 🎯 Prêt pour le Frontend !

Toute la documentation nécessaire est disponible. Le backend est testé et opérationnel sur `http://localhost:3000`.

**Prochaines étapes :**
1. Choisir votre framework frontend (React/Vue/Next.js)
2. Configurer l'environnement de développement
3. Implémenter les services API avec les exemples fournis
4. Créer l'interface utilisateur
5. Déployer en production

**Happy coding ! 🚀**