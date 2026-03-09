import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [kid, setKid] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const savedUser = localStorage.getItem('user');
    const savedKid = localStorage.getItem('kid');
    if (token && savedUser) {
      try { setUser(JSON.parse(savedUser)); } catch (e) {}
    }
    if (token && savedKid) {
      try { setKid(JSON.parse(savedKid)); } catch (e) {}
    }
    setLoading(false);
  }, []);

  const loginParent = (token, userData) => {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(userData));
    localStorage.removeItem('kid');
    setUser(userData);
    setKid(null);
  };

  const loginKid = (token, kidData) => {
    localStorage.setItem('token', token);
    localStorage.setItem('kid', JSON.stringify(kidData));
    localStorage.removeItem('user');
    setKid(kidData);
    setUser(null);
  };

  const logout = () => {
    localStorage.clear();
    setUser(null);
    setKid(null);
  };

  return (
    <AuthContext.Provider value={{ user, kid, loginParent, loginKid, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
