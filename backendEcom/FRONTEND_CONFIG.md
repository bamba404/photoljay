# Configuration Frontend - Variables d'environnement

## Fichier .env pour le frontend

```env
# API Backend
REACT_APP_API_URL=http://localhost:3000
REACT_APP_API_TIMEOUT=10000

# Configuration JWT
REACT_APP_TOKEN_STORAGE_KEY=accessToken
REACT_APP_REFRESH_TOKEN_STORAGE_KEY=refreshToken

# Upload d'images
REACT_APP_MAX_FILE_SIZE=5242880
REACT_APP_ALLOWED_FILE_TYPES=image/jpeg,image/png,image/gif,image/webp

# Configuration de l'application
REACT_APP_APP_NAME=E-commerce App
REACT_APP_PAGINATION_LIMIT=10
```

## Constantes recommandées

```javascript
// src/utils/constants.js
export const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3000';

export const ENDPOINTS = {
  // Auth
  AUTH: {
    REGISTER: '/auth/register',
    LOGIN: '/auth/login',
    REFRESH: '/auth/refresh',
    LOGOUT: '/auth/logout'
  },
  
  // Annonces
  ANNONCES: {
    LIST: '/annonce/list',
    CREATE: '/annonce/create',
    DETAIL: '/annonce/:id',
    PENDING: '/annonce/pending',
    MODERATE: '/annonce/moderate/:id',
    EXPIRE: '/annonce/expire',
    NOTIFY_EXPIRING: '/annonce/notify-expiring'
  },
  
  // Users
  USERS: {
    PROFILE: '/user/profile',
    LIST: '/user/list',
    PROMOTE_VIP: '/user/:userId/promote-vip'
  },
  
  // Notifications
  NOTIFICATIONS: {
    LIST: '/notification',
    MARK_READ: '/notification/:id/read'
  }
};

export const USER_ROLES = {
  USER: 'USER',
  VIP: 'VIP',
  MODERATOR: 'MODERATOR'
};

export const STORAGE_KEYS = {
  ACCESS_TOKEN: process.env.REACT_APP_TOKEN_STORAGE_KEY || 'accessToken',
  REFRESH_TOKEN: process.env.REACT_APP_REFRESH_TOKEN_STORAGE_KEY || 'refreshToken'
};

export const FILE_UPLOAD = {
  MAX_SIZE: parseInt(process.env.REACT_APP_MAX_FILE_SIZE) || 5242880, // 5MB
  ALLOWED_TYPES: process.env.REACT_APP_ALLOWED_FILE_TYPES?.split(',') || [
    'image/jpeg',
    'image/png',
    'image/gif',
    'image/webp'
  ]
};
```

## Helper pour l'authentification

```javascript
// src/utils/auth.js
import { STORAGE_KEYS } from './constants.js';

export const AuthHelper = {
  // Stockage des tokens
  setTokens(accessToken, refreshToken) {
    localStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, accessToken);
    localStorage.setItem(STORAGE_KEYS.REFRESH_TOKEN, refreshToken);
  },
  
  // Récupération du token d'accès
  getAccessToken() {
    return localStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN);
  },
  
  // Récupération du refresh token
  getRefreshToken() {
    return localStorage.getItem(STORAGE_KEYS.REFRESH_TOKEN);
  },
  
  // Suppression des tokens (déconnexion)
  clearTokens() {
    localStorage.removeItem(STORAGE_KEYS.ACCESS_TOKEN);
    localStorage.removeItem(STORAGE_KEYS.REFRESH_TOKEN);
  },
  
  // Vérification si l'utilisateur est connecté
  isAuthenticated() {
    return !!this.getAccessToken();
  },
  
  // Décodage du token JWT (côté client uniquement pour l'UI)
  decodeToken(token) {
    try {
      const base64Url = token.split('.')[1];
      const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
      const jsonPayload = decodeURIComponent(
        atob(base64)
          .split('')
          .map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
          .join('')
      );
      return JSON.parse(jsonPayload);
    } catch (error) {
      return null;
    }
  },
  
  // Récupération des informations utilisateur depuis le token
  getUserInfo() {
    const token = this.getAccessToken();
    if (!token) return null;
    
    const decoded = this.decodeToken(token);
    return decoded ? {
      userId: decoded.userId,
      role: decoded.role,
      exp: decoded.exp
    } : null;
  },
  
  // Vérification si le token a expiré
  isTokenExpired() {
    const userInfo = this.getUserInfo();
    if (!userInfo) return true;
    
    const currentTime = Date.now() / 1000;
    return userInfo.exp < currentTime;
  }
};
```