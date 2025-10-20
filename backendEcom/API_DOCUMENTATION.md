# 📚 Documentation API - Backend E-commerce

## 🚀 Informations générales

- **URL de base**: `http://localhost:3000`
- **Type d'authentification**: JWT Bearer Token
- **Format des données**: JSON
- **Port**: 3000

## 🔐 Système d'authentification

### Rôles utilisateur
- **USER**: Utilisateur standard (peut créer des annonces)
- **VIP**: Utilisateur privilégié (peut créer des annonces)
- **MODERATOR**: Modérateur (ne peut PAS créer d'annonces, peut les modérer)

### Headers d'authentification
```
Authorization: Bearer <votre_token_jwt>
Content-Type: application/json
```

---

## 🔑 Authentification (`/auth`)

### 📝 Inscription
**POST** `/auth/register`

**Body:**
```json
{
  "email": "user@example.com",
  "password": "motdepasse123"
}
```

**Réponse (201):**
```json
{
  "message": "Utilisateur créé"
}
```

---

### 🔓 Connexion
**POST** `/auth/login`

**Body:**
```json
{
  "email": "user@example.com",
  "password": "motdepasse123"
}
```

**Réponse (200):**
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

---

### 🔄 Rafraîchir le token
**POST** `/auth/refresh`

**Body:**
```json
{
  "refreshToken": "votre_refresh_token"
}
```

**Réponse (200):**
```json
{
  "accessToken": "nouveau_access_token",
  "refreshToken": "nouveau_refresh_token"
}
```

---

### 🚪 Déconnexion
**POST** `/auth/logout`

**Headers:** `Authorization: Bearer <token>`

**Réponse (200):**
```json
{
  "message": "Déconnexion réussie"
}
```

---

## 📋 Annonces (`/annonce`)

### 🌍 Lister les annonces (public)
**GET** `/annonce/list`

**Réponse (200):**
```json
[
  {
    "id": "uuid",
    "title": "iPhone 16 Pro",
    "description": "Excellent état",
    "imageUrl": "https://cloudinary.com/...",
    "price": 1000,
    "views": 5,
    "isActive": true,
    "isModerated": true,
    "expiresAt": "2025-10-17T08:30:03.552Z",
    "createdAt": "2025-10-10T08:30:03.553Z",
    "updatedAt": "2025-10-12T15:34:57.320Z",
    "userId": "uuid",
    "user": {
      "id": "uuid",
      "email": "user@example.com",
      "role": "VIP"
    }
  }
]
```

---

### 👁️ Consulter une annonce (public)
**GET** `/annonce/:id`

**Réponse (200):**
```json
{
  "id": "uuid",
  "title": "iPhone 16 Pro",
  "description": "Excellent état",
  "imageUrl": "https://cloudinary.com/...",
  "price": 1000,
  "views": 6,
  "isActive": true,
  "isModerated": true,
  "expiresAt": "2025-10-17T08:30:03.552Z",
  "createdAt": "2025-10-10T08:30:03.553Z",
  "updatedAt": "2025-10-12T15:34:57.320Z",
  "userId": "uuid",
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "role": "VIP"
  }
}
```

---

### ➕ Créer une annonce (USER/VIP uniquement)
**POST** `/annonce/create`

**Headers:** `Authorization: Bearer <token>`

**Body:**
```json
{
  "title": "Mon produit",
  "description": "Description détaillée du produit",
  "imageBase64": "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQ...",
  "price": 150.50
}
```

**Réponse (201):**
```json
{
  "message": "Annonce créée et en attente de modération",
  "annonceId": "uuid"
}
```

---

### 🛡️ Lister les annonces en attente (MODERATOR uniquement)
**GET** `/annonce/pending`

**Headers:** `Authorization: Bearer <token>`

**Réponse (200):**
```json
[
  {
    "id": "uuid",
    "title": "Produit en attente",
    "description": "Description",
    "imageUrl": "https://cloudinary.com/...",
    "price": 100,
    "views": 0,
    "isActive": true,
    "isModerated": false,
    "expiresAt": "2025-10-17T08:30:03.552Z",
    "createdAt": "2025-10-10T08:30:03.553Z",
    "updatedAt": "2025-10-12T15:34:57.320Z",
    "userId": "uuid",
    "user": {
      "id": "uuid",
      "email": "user@example.com",
      "role": "USER"
    }
  }
]
```

---

### ✅ Modérer une annonce (MODERATOR uniquement)
**PATCH** `/annonce/moderate/:id`

**Headers:** `Authorization: Bearer <token>`

**Body:**
```json
{
  "action": "approve"  // ou "reject"
}
```

**Réponse (200):**
```json
{
  "message": "Annonce approuvée"
}
```

---

### ⏳ Vérifier les expirations
**PATCH** `/annonce/expire`

**Headers:** `Authorization: Bearer <token>`

**Réponse (200):**
```json
{
  "message": "Vérification terminée",
  "expired": 3
}
```

---

### 🔔 Notifications d'expiration (MODERATOR uniquement)
**GET** `/annonce/notify-expiring`

**Headers:** `Authorization: Bearer <token>`

**Réponse (200):**
```json
{
  "message": "Notifications envoyées",
  "notified": 5
}
```

---

## 👤 Utilisateurs (`/user`)

### 👤 Profil utilisateur
**GET** `/user/profile`

**Headers:** `Authorization: Bearer <token>`

**Réponse (200):**
```json
{
  "profile": {
    "id": "uuid",
    "email": "user@example.com",
    "role": "USER",
    "createdAt": "2025-10-12T16:15:47.413Z"
  }
}
```

---

### 📋 Lister tous les utilisateurs (MODERATOR uniquement)
**GET** `/user/list`

**Headers:** `Authorization: Bearer <token>`

**Réponse (200):**
```json
[
  {
    "id": "uuid",
    "email": "user1@example.com",
    "role": "USER",
    "createdAt": "2025-10-12T16:15:47.413Z"
  },
  {
    "id": "uuid",
    "email": "user2@example.com",
    "role": "VIP",
    "createdAt": "2025-10-11T14:20:30.123Z"
  }
]
```

---

### ⭐ Promouvoir en VIP (MODERATOR uniquement)
**PATCH** `/user/:userId/promote-vip`

**Headers:** `Authorization: Bearer <token>`

**Réponse (200):**
```json
{
  "message": "Utilisateur promu en VIP"
}
```

---

## 🔔 Notifications (`/notification`)

### 📋 Lister les notifications
**GET** `/notification`

**Headers:** `Authorization: Bearer <token>`

**Réponse (200):**
```json
[
  {
    "id": "uuid",
    "title": "Annonce expirée",
    "message": "Votre annonce 'iPhone 16' a expiré",
    "type": "expiration",
    "isRead": false,
    "createdAt": "2025-10-12T16:30:00.000Z",
    "annonceId": "uuid"
  }
]
```

---

### ✅ Marquer comme lue
**PATCH** `/notification/:id/read`

**Headers:** `Authorization: Bearer <token>`

**Réponse (200):**
```json
{
  "message": "Notification marquée comme lue"
}
```

---

## ⚠️ Codes d'erreur

- **400**: Données invalides
- **401**: Non authentifié
- **403**: Accès interdit (rôle insuffisant)
- **404**: Ressource non trouvée
- **500**: Erreur serveur

## 📝 Exemples d'utilisation pour le Frontend

### 🔐 Gestion de l'authentification

```javascript
// Connexion
const login = async (email, password) => {
  const response = await fetch('http://localhost:3000/auth/login', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ email, password }),
  });
  
  const data = await response.json();
  
  if (response.ok) {
    localStorage.setItem('accessToken', data.accessToken);
    localStorage.setItem('refreshToken', data.refreshToken);
    return data;
  }
  throw new Error(data.message);
};

// Requête authentifiée
const fetchWithAuth = async (url, options = {}) => {
  const token = localStorage.getItem('accessToken');
  
  return fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
      ...options.headers,
    },
  });
};
```

### 📋 Récupérer les annonces

```javascript
// Lister toutes les annonces (public)
const getAnnonces = async () => {
  const response = await fetch('http://localhost:3000/annonce/list');
  return response.json();
};

// Consulter une annonce spécifique
const getAnnonce = async (id) => {
  const response = await fetch(`http://localhost:3000/annonce/${id}`);
  return response.json();
};
```

### ➕ Créer une annonce

```javascript
const createAnnonce = async (annonceData) => {
  const response = await fetchWithAuth('http://localhost:3000/annonce/create', {
    method: 'POST',
    body: JSON.stringify(annonceData),
  });
  
  return response.json();
};

// Exemple d'utilisation avec un fichier image
const handleFileUpload = (file) => {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      resolve(e.target.result); // Retourne le base64
    };
    reader.readAsDataURL(file);
  });
};

// Créer une annonce avec image
const createAnnonceWithImage = async (title, description, price, imageFile) => {
  const imageBase64 = await handleFileUpload(imageFile);
  
  return createAnnonce({
    title,
    description,
    price: parseFloat(price),
    imageBase64,
  });
};
```

### 👤 Gestion du profil

```javascript
// Récupérer le profil utilisateur
const getUserProfile = async () => {
  const response = await fetchWithAuth('http://localhost:3000/user/profile');
  return response.json();
};
```

### 🔔 Notifications

```javascript
// Récupérer les notifications
const getNotifications = async () => {
  const response = await fetchWithAuth('http://localhost:3000/notification');
  return response.json();
};

// Marquer une notification comme lue
const markNotificationAsRead = async (notificationId) => {
  const response = await fetchWithAuth(`http://localhost:3000/notification/${notificationId}/read`, {
    method: 'PATCH',
  });
  return response.json();
};
```

---

## 🎯 Structure recommandée pour le Frontend

```
frontend/
├── src/
│   ├── api/
│   │   ├── auth.js
│   │   ├── annonces.js
│   │   ├── users.js
│   │   └── notifications.js
│   ├── components/
│   │   ├── Auth/
│   │   ├── Annonces/
│   │   ├── Profile/
│   │   └── Notifications/
│   ├── pages/
│   │   ├── Home.js
│   │   ├── Login.js
│   │   ├── Register.js
│   │   ├── Dashboard.js
│   │   └── Moderation.js
│   └── utils/
│       ├── auth.js
│       └── constants.js
```

---

**🚀 Le backend est opérationnel sur `http://localhost:3000`**

*Dernière mise à jour: 12 octobre 2025*