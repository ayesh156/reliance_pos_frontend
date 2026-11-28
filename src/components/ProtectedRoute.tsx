import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Loader2 } from 'lucide-react';
import { Layout } from './Layout';
import { AccessDenied } from './AccessDenied';

interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredRole?: string | string[];
  requiredPermission?: string;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children, requiredRole }) => {
  const { isAuthenticated, loading, user } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-zinc-950 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-emerald-500" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  const userRole = String(user?.role || '').toUpperCase();
  if (userRole === 'ADMIN' || userRole === 'SUPER_ADMIN') {
    return <>{children}</>;
  }

  if (requiredRole && user) {
    const roles = (Array.isArray(requiredRole) ? requiredRole : [requiredRole]).map((r) => String(r).toUpperCase());
    if (roles.includes('ADMIN') && !roles.includes('SUPER_ADMIN')) {
      roles.push('SUPER_ADMIN');
    }
    if (!roles.includes(userRole)) {
      return (
        <Layout>
          <AccessDenied requiredRole={requiredRole} />
        </Layout>
      );
    }
  }

  return <>{children}</>;
};

export default ProtectedRoute;
