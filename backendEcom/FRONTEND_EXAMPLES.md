# 🎯 Exemples d'API Calls pour le Frontend

## Service API principal

```javascript
// src/api/apiService.js
import { API_BASE_URL } from '../utils/constants.js';
import { AuthHelper } from '../utils/auth.js';

class ApiService {
  constructor() {
    this.baseURL = API_BASE_URL;
    this.timeout = 10000;
  }

  // Méthode générique pour les requêtes
  async request(endpoint, options = {}) {
    const url = `${this.baseURL}${endpoint}`;
    const config = {
      timeout: this.timeout,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    };

    // Ajouter le token d'authentification si disponible
    const token = AuthHelper.getAccessToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    try {
      const response = await fetch(url, config);
      const data = await response.json();

      if (!response.ok) {
        // Gestion de l'expiration du token
        if (response.status === 401 && AuthHelper.isAuthenticated()) {
          // Tentative de refresh du token
          const refreshed = await this.refreshToken();
          if (refreshed) {
            // Retry de la requête avec le nouveau token
            config.headers.Authorization = `Bearer ${AuthHelper.getAccessToken()}`;
            const retryResponse = await fetch(url, config);
            return await retryResponse.json();
          } else {
            // Redirection vers la page de connexion
            AuthHelper.clearTokens();
            window.location.href = '/login';
            throw new Error('Session expirée');
          }
        }
        throw new Error(data.message || 'Erreur API');
      }

      return data;
    } catch (error) {
      console.error('Erreur API:', error);
      throw error;
    }
  }

  // Refresh du token
  async refreshToken() {
    try {
      const refreshToken = AuthHelper.getRefreshToken();
      if (!refreshToken) return false;

      const response = await fetch(`${this.baseURL}/auth/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken }),
      });

      if (response.ok) {
        const data = await response.json();
        AuthHelper.setTokens(data.accessToken, data.refreshToken);
        return true;
      }
      return false;
    } catch {
      return false;
    }
  }

  // Méthodes HTTP
  get(endpoint, options = {}) {
    return this.request(endpoint, { method: 'GET', ...options });
  }

  post(endpoint, data, options = {}) {
    return this.request(endpoint, {
      method: 'POST',
      body: JSON.stringify(data),
      ...options,
    });
  }

  patch(endpoint, data, options = {}) {
    return this.request(endpoint, {
      method: 'PATCH',
      body: JSON.stringify(data),
      ...options,
    });
  }

  delete(endpoint, options = {}) {
    return this.request(endpoint, { method: 'DELETE', ...options });
  }
}

export const apiService = new ApiService();
```

## 🔐 Service d'authentification

```javascript
// src/api/auth.js
import { apiService } from './apiService.js';
import { AuthHelper } from '../utils/auth.js';

export const authAPI = {
  // Inscription
  async register(email, password) {
    const response = await apiService.post('/auth/register', {
      email,
      password,
    });
    return response;
  },

  // Connexion
  async login(email, password) {
    const response = await apiService.post('/auth/login', {
      email,
      password,
    });
    
    if (response.accessToken && response.refreshToken) {
      AuthHelper.setTokens(response.accessToken, response.refreshToken);
    }
    
    return response;
  },

  // Déconnexion
  async logout() {
    try {
      await apiService.post('/auth/logout');
    } finally {
      AuthHelper.clearTokens();
    }
  },

  // Vérification de l'état de connexion
  isLoggedIn() {
    return AuthHelper.isAuthenticated() && !AuthHelper.isTokenExpired();
  },

  // Récupération des informations utilisateur
  getUserInfo() {
    return AuthHelper.getUserInfo();
  },
};
```

## 📋 Service des annonces

```javascript
// src/api/annonces.js
import { apiService } from './apiService.js';

export const annoncesAPI = {
  // Lister toutes les annonces (public)
  async getAll() {
    return apiService.get('/annonce/list');
  },

  // Récupérer une annonce par ID
  async getById(id) {
    return apiService.get(`/annonce/${id}`);
  },

  // Créer une nouvelle annonce
  async create(annonceData) {
    return apiService.post('/annonce/create', annonceData);
  },

  // Lister les annonces en attente (modérateurs)
  async getPending() {
    return apiService.get('/annonce/pending');
  },

  // Modérer une annonce
  async moderate(id, action) {
    return apiService.patch(`/annonce/moderate/${id}`, { action });
  },

  // Approuver une annonce
  async approve(id) {
    return this.moderate(id, 'approve');
  },

  // Rejeter une annonce
  async reject(id) {
    return this.moderate(id, 'reject');
  },

  // Vérifier les expirations
  async checkExpired() {
    return apiService.patch('/annonce/expire');
  },

  // Envoyer notifications d'expiration
  async notifyExpiring() {
    return apiService.get('/annonce/notify-expiring');
  },
};
```

## 👤 Service des utilisateurs

```javascript
// src/api/users.js
import { apiService } from './apiService.js';

export const usersAPI = {
  // Récupérer le profil de l'utilisateur connecté
  async getProfile() {
    return apiService.get('/user/profile');
  },

  // Lister tous les utilisateurs (modérateurs)
  async getAll() {
    return apiService.get('/user/list');
  },

  // Promouvoir un utilisateur en VIP
  async promoteToVIP(userId) {
    return apiService.patch(`/user/${userId}/promote-vip`);
  },
};
```

## 🔔 Service des notifications

```javascript
// src/api/notifications.js
import { apiService } from './apiService.js';

export const notificationsAPI = {
  // Récupérer toutes les notifications
  async getAll() {
    return apiService.get('/notification');
  },

  // Marquer une notification comme lue
  async markAsRead(id) {
    return apiService.patch(`/notification/${id}/read`);
  },

  // Marquer toutes les notifications comme lues
  async markAllAsRead() {
    const notifications = await this.getAll();
    const unreadNotifications = notifications.filter(n => !n.isRead);
    
    const promises = unreadNotifications.map(notification =>
      this.markAsRead(notification.id)
    );
    
    return Promise.all(promises);
  },

  // Compter les notifications non lues
  async getUnreadCount() {
    const notifications = await this.getAll();
    return notifications.filter(n => !n.isRead).length;
  },
};
```

## 📤 Service d'upload d'images

```javascript
// src/api/upload.js
import { FILE_UPLOAD } from '../utils/constants.js';

export const uploadAPI = {
  // Convertir un fichier en base64
  fileToBase64(file) {
    return new Promise((resolve, reject) => {
      // Vérifier la taille du fichier
      if (file.size > FILE_UPLOAD.MAX_SIZE) {
        reject(new Error(`Le fichier est trop volumineux. Taille maximale: ${FILE_UPLOAD.MAX_SIZE / 1024 / 1024}MB`));
        return;
      }

      // Vérifier le type de fichier
      if (!FILE_UPLOAD.ALLOWED_TYPES.includes(file.type)) {
        reject(new Error(`Type de fichier non supporté. Types autorisés: ${FILE_UPLOAD.ALLOWED_TYPES.join(', ')}`));
        return;
      }

      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(new Error('Erreur lors de la lecture du fichier'));
      reader.readAsDataURL(file);
    });
  },

  // Redimensionner une image avant upload
  async resizeImage(file, maxWidth = 800, maxHeight = 600, quality = 0.8) {
    return new Promise((resolve) => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      const img = new Image();

      img.onload = () => {
        // Calculer les nouvelles dimensions
        let { width, height } = img;
        
        if (width > maxWidth) {
          height = (height * maxWidth) / width;
          width = maxWidth;
        }
        
        if (height > maxHeight) {
          width = (width * maxHeight) / height;
          height = maxHeight;
        }

        // Redimensionner
        canvas.width = width;
        canvas.height = height;
        ctx.drawImage(img, 0, 0, width, height);

        // Convertir en base64
        const resizedBase64 = canvas.toDataURL(file.type, quality);
        resolve(resizedBase64);
      };

      img.src = URL.createObjectURL(file);
    });
  },
};
```

## 🎯 Hooks React personnalisés

```javascript
// src/hooks/useAuth.js
import { useState, useEffect } from 'react';
import { authAPI } from '../api/auth.js';

export const useAuth = () => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkAuth = async () => {
      if (authAPI.isLoggedIn()) {
        try {
          const profile = await usersAPI.getProfile();
          setUser(profile.profile);
        } catch (error) {
          console.error('Erreur lors de la vérification de l\'authentification:', error);
          authAPI.logout();
        }
      }
      setLoading(false);
    };

    checkAuth();
  }, []);

  const login = async (email, password) => {
    const response = await authAPI.login(email, password);
    const profile = await usersAPI.getProfile();
    setUser(profile.profile);
    return response;
  };

  const logout = async () => {
    await authAPI.logout();
    setUser(null);
  };

  return {
    user,
    loading,
    login,
    logout,
    isAuthenticated: !!user,
    isModerator: user?.role === 'MODERATOR',
    isVIP: user?.role === 'VIP',
  };
};
```

```javascript
// src/hooks/useAnnonces.js
import { useState, useEffect } from 'react';
import { annoncesAPI } from '../api/annonces.js';

export const useAnnonces = () => {
  const [annonces, setAnnonces] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchAnnonces = async () => {
    try {
      setLoading(true);
      const data = await annoncesAPI.getAll();
      setAnnonces(data);
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnnonces();
  }, []);

  const createAnnonce = async (annonceData) => {
    const response = await annoncesAPI.create(annonceData);
    await fetchAnnonces(); // Recharger la liste
    return response;
  };

  return {
    annonces,
    loading,
    error,
    fetchAnnonces,
    createAnnonce,
  };
};
```

```javascript
// src/hooks/useNotifications.js
import { useState, useEffect } from 'react';
import { notificationsAPI } from '../api/notifications.js';

export const useNotifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      const data = await notificationsAPI.getAll();
      setNotifications(data);
      setUnreadCount(data.filter(n => !n.isRead).length);
    } catch (error) {
      console.error('Erreur lors du chargement des notifications:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const markAsRead = async (id) => {
    await notificationsAPI.markAsRead(id);
    await fetchNotifications();
  };

  const markAllAsRead = async () => {
    await notificationsAPI.markAllAsRead();
    await fetchNotifications();
  };

  return {
    notifications,
    unreadCount,
    loading,
    fetchNotifications,
    markAsRead,
    markAllAsRead,
  };
};
```

## 🔧 Utilitaires

```javascript
// src/utils/formatters.js
export const formatters = {
  // Formater le prix
  price(amount) {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'EUR',
    }).format(amount);
  },

  // Formater la date
  date(dateString) {
    return new Intl.DateTimeFormat('fr-FR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    }).format(new Date(dateString));
  },

  // Formater la date avec l'heure
  dateTime(dateString) {
    return new Intl.DateTimeFormat('fr-FR', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(dateString));
  },

  // Formater le temps relatif
  timeAgo(dateString) {
    const now = new Date();
    const date = new Date(dateString);
    const diffInSeconds = Math.floor((now - date) / 1000);

    if (diffInSeconds < 60) return 'À l\'instant';
    if (diffInSeconds < 3600) return `Il y a ${Math.floor(diffInSeconds / 60)} min`;
    if (diffInSeconds < 86400) return `Il y a ${Math.floor(diffInSeconds / 3600)}h`;
    if (diffInSeconds < 2592000) return `Il y a ${Math.floor(diffInSeconds / 86400)} jours`;
    
    return this.date(dateString);
  },
};
```

---

## 🚀 Démarrage rapide

1. **Installer les dépendances du frontend**
2. **Configurer les variables d'environnement** (`.env`)
3. **Importer les services API** dans vos composants
4. **Utiliser les hooks personnalisés** pour la gestion d'état
5. **Démarrer le développement !**

Cette documentation vous donne tout ce qu'il faut pour créer une interface frontend complète et fonctionnelle avec votre backend ! 🎯