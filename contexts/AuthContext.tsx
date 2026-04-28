'use client';

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3002';

interface User {
  id: string;
  email: string;
  name: string;
  url_photo?: string;
}

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<boolean>;
  signup: (email: string, password: string, name: string) => Promise<boolean>;
  logout: () => void;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Check for existing session on mount
  useEffect(() => {
    const storedUser = localStorage.getItem('fitapp_user');
    const accessToken = localStorage.getItem('fitapp_access_token');
    
    if (storedUser && accessToken) {
      try {
        setUser(JSON.parse(storedUser));
      } catch (error) {
        console.error('Error parsing stored user:', error);
        localStorage.removeItem('fitapp_user');
        localStorage.removeItem('fitapp_access_token');
        localStorage.removeItem('fitapp_refresh_token');
      }
    }
    setIsLoading(false);
  }, []);

  const signup = async (email: string, password: string, name: string): Promise<boolean> => {
    try {
      // Validate inputs
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        alert('Por favor ingresa un email válido');
        return false;
      }

      if (password.length < 6) {
        alert('La contraseña debe tener al menos 6 caracteres');
        return false;
      }

      if (!name.trim()) {
        alert('Por favor ingresa tu nombre');
        return false;
      }

      // Call backend API
      const response = await fetch(`${API_URL}/auth/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password, name }),
      });

      if (!response.ok) {
        const error = await response.json();
        alert(error.message || 'Error al registrarse');
        return false;
      }

      const data = await response.json();

      // Store tokens and user data
      localStorage.setItem('fitapp_access_token', data.access_token);
      localStorage.setItem('fitapp_refresh_token', data.refresh_token);
      localStorage.setItem('fitapp_user', JSON.stringify(data.user));

      setUser(data.user);
      return true;
    } catch (error) {
      console.error('Signup error:', error);
      alert('Error al conectar con el servidor. Verifica que el backend esté corriendo.');
      return false;
    }
  };

  const login = async (email: string, password: string): Promise<boolean> => {
    try {
      // Call backend API
      const response = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      if (!response.ok) {
        const error = await response.json();
        alert(error.message || 'Credenciales incorrectas');
        return false;
      }

      const data = await response.json();

      // Store tokens and user data
      localStorage.setItem('fitapp_access_token', data.access_token);
      localStorage.setItem('fitapp_refresh_token', data.refresh_token);
      localStorage.setItem('fitapp_user', JSON.stringify(data.user));

      setUser(data.user);
      return true;
    } catch (error) {
      console.error('Login error:', error);
      alert('Error al conectar con el servidor. Verifica que el backend esté corriendo.');
      return false;
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('fitapp_user');
    localStorage.removeItem('fitapp_access_token');
    localStorage.removeItem('fitapp_refresh_token');
  };

  return (
    <AuthContext.Provider value={{ user, login, signup, logout, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
