import React, { createContext, useContext, useEffect, useState } from 'react';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    try {
      const saved = localStorage.getItem('auth.session');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed?.isAuthenticated) {
          setIsAuthenticated(true);
          setUser(parsed.user || null);
        }
      }
    } catch {/* ignore */}
    setLoading(false);
  }, []);

  const login = (userInfo, remember) => {
    setIsAuthenticated(true);
    setUser(userInfo || null);
    if (remember) {
      try { localStorage.setItem('auth.session', JSON.stringify({ isAuthenticated: true, user: userInfo || null })); } catch {/* ignore */}
    } else {
      try { localStorage.removeItem('auth.session'); } catch {/* ignore */}
    }
  };

  const logout = () => {
    setIsAuthenticated(false);
    setUser(null);
    try { localStorage.removeItem('auth.session'); } catch {/* ignore */}
  };

  return (
    <AuthContext.Provider value={{ isAuthenticated, user, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
