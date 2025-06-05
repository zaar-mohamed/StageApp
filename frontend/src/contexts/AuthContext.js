import React, { createContext, useState, useEffect } from 'react';
import axios from 'axios';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token') || '');
  const [loading, setLoading] = useState(true);

  // Configuration de l'URL de base pour l'API d'authentification
  const API_URL = process.env.REACT_APP_AUTH_API_URL || 'http://localhost:3001';

  // Fonction pour se connecter
  const login = async (username, password) => {
    try {
      const response = await axios.post(`${API_URL}/api/auth/login`, {
        username,
        password
      });

      if (response.data && response.data.token) {
        localStorage.setItem('token', response.data.token);
        setToken(response.data.token);
        await fetchUserData(response.data.token);
        return true;
      }
      return false;
    } catch (error) {
      console.error('Erreur de connexion:', error);
      return false;
    }
  };

  // Fonction pour se déconnecter
  const logout = () => {
    localStorage.removeItem('token');
    setToken('');
    setCurrentUser(null);
  };

  // Récupérer les données de l'utilisateur
  const fetchUserData = async (currentToken) => {
    if (!currentToken) return;

    try {
      const response = await axios.get(`${API_URL}/api/auth/me`, {
        headers: {
          Authorization: `Bearer ${currentToken}`
        }
      });

      if (response.data && response.data.success) {
        setCurrentUser(response.data.data);
      }
    } catch (error) {
      console.error('Erreur lors de la récupération des données utilisateur:', error);
      logout();
    } finally {
      setLoading(false);
    }
  };

  // Vérifier le token au chargement
  useEffect(() => {
    const verifyToken = async () => {
      if (!token) {
        setLoading(false);
        return;
      }

      try {
        await fetchUserData(token);
      } catch (error) {
        console.error('Erreur de vérification du token:', error);
        logout();
        setLoading(false);
      }
    };

    verifyToken();
  }, [token]);

  // Configuration de l'intercepteur Axios pour ajouter le token à toutes les requêtes
  useEffect(() => {
    const interceptor = axios.interceptors.request.use(
      (config) => {
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => {
        return Promise.reject(error);
      }
    );

    return () => {
      axios.interceptors.request.eject(interceptor);
    };
  }, [token]);

  const value = {
    currentUser,
    loading,
    login,
    logout,
    isAuthenticated: !!currentUser
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}; 