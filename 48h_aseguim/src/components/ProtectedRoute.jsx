import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';

/**
 * Composant de protection des routes (Guard)
 * @param {React.ReactNode} children - Composant à afficher si autorisé
 * @param {Array<string>} allowedRoles - Liste des rôles autorisés (ex: ['admin'] ou ['staff', 'admin'])
 */
const ProtectedRoute = ({ children, allowedRoles }) => {
  const location = useLocation();
  const token = localStorage.getItem('token');
  const storedUser = localStorage.getItem('user');

  // 1. Vérification de l'authentification
  if (!token || !storedUser) {
    // Redirige vers la page de login en mémorisant la page d'origine
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  try {
    const user = JSON.parse(storedUser);

    // 2. Vérification des rôles si spécifiés
    if (allowedRoles && allowedRoles.length > 0) {
      const isAdmin = user.role === 'admin' || user.isSuperAdmin;
      const isStaff = user.role === 'staff' || isAdmin; // Un admin a aussi accès à l'espace staff

      const hasAccess = allowedRoles.some((role) => {
        if (role === 'admin') return isAdmin;
        if (role === 'staff') return isStaff;
        return user.role === role;
      });

      if (!hasAccess) {
        // Redirection vers le dashboard adapté si le rôle n'est pas suffisant
        if (isAdmin) {
          return <Navigate to="/admin/dashboard" replace />;
        }
        return <Navigate to="/staff/dashboard" replace />;
      }
    }

    return children;
  } catch (err) {
    console.error('Erreur lors de la lecture des données utilisateur:', err);
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    return <Navigate to="/login" replace />;
  }
};

export default ProtectedRoute;
