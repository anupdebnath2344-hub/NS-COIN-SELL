import React, { createContext, useContext, useState, useEffect } from 'react';
import { User } from '../types';

interface AuthContextType {
  user: User | null;
  token: string | null;
  loading: boolean;
  login: (token: string, user: User) => void;
  logout: () => void;
  updateUser: (user: User) => void;
  isAdmin: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedToken = localStorage.getItem('nscoin_token');
    const storedUser = localStorage.getItem('nscoin_user');
    if (storedToken && storedUser) {
      try {
        setToken(storedToken);
        setUser(JSON.parse(storedUser));
        // Verify token against server
        fetch('/api/auth/me', {
          headers: { Authorization: `Bearer ${storedToken}` }
        })
          .then(res => {
            if (res.ok) return res.json();
            throw new Error('Expired');
          })
          .then(data => {
            if (data.user) {
              setUser(data.user);
              localStorage.setItem('nscoin_user', JSON.stringify(data.user));
            }
          })
          .catch(() => {
            localStorage.removeItem('nscoin_token');
            localStorage.removeItem('nscoin_user');
            setToken(null);
            setUser(null);
          })
          .finally(() => setLoading(false));
        return;
      } catch {
        // invalid JSON
      }
    }
    setLoading(false);
  }, []);

  const login = (newToken: string, newUser: User) => {
    localStorage.setItem('nscoin_token', newToken);
    localStorage.setItem('nscoin_user', JSON.stringify(newUser));
    setToken(newToken);
    setUser(newUser);
  };

  const logout = () => {
    localStorage.removeItem('nscoin_token');
    localStorage.removeItem('nscoin_user');
    setToken(null);
    setUser(null);
  };

  const updateUser = (updatedUser: User) => {
    localStorage.setItem('nscoin_user', JSON.stringify(updatedUser));
    setUser(updatedUser);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        login,
        logout,
        updateUser,
        isAdmin: user?.role === 'admin'
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};
