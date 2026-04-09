import { Navigate } from 'react-router-dom';
import { useAuthStore } from '../store/useAuthStore';
import { ReactNode } from 'react';

export default function RequireAuth({ children }: { children: ReactNode }) {
  const token = useAuthStore((s) => s.accessToken);
  return token ? <>{children}</> : <Navigate to="/login" replace />;
}
