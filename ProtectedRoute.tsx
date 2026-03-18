
import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ProtectedRoute: React.FC = () => {
  const { currentUser } = useAuth();

  if (!currentUser) {
    // Redireciona para a página de login se não houver usuário logado
    return <Navigate to="/area-do-cliente" replace />;
  }

  // Renderiza o conteúdo da rota se o usuário estiver logado
  return <Outlet />;
};

export default ProtectedRoute;
