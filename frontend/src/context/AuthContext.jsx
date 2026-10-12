import React, { createContext, useState, useEffect } from 'react';
import axios from 'axios';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [permissions, setPermissions] = useState({});
  const [loading, setLoading] = useState(true);

  const fetchPermissions = async (userId) => {
    try {
      const response = await axios.get(`/api/admin/users/${userId}/permissions`);
      const permsMap = {};
      response.data.forEach(p => {
        permsMap[p.pageName] = p.accessLevel;
        permsMap[`${p.pageName}_FILTERS`] = p.filters || '';
      });
      setPermissions(permsMap);
    } catch (err) {
      console.error("Failed to fetch permissions", err);
      setPermissions({});
    }
  };

  useEffect(() => {
    // Check local storage on load
    const storedUser = localStorage.getItem('user');
    const storedToken = localStorage.getItem('token');
    if (storedUser && storedToken) {
      const parsedUser = JSON.parse(storedUser);
      setUser(parsedUser);
      setToken(storedToken);
      axios.defaults.headers.common['Authorization'] = `Bearer ${storedToken}`;
      
      // Fetch permissions if not super admin
      if (parsedUser.role !== 'SUPER_ADMIN') {
        fetchPermissions(parsedUser.id).finally(() => setLoading(false));
      } else {
        setLoading(false);
      }
    } else {
      setLoading(false);
    }
  }, []);

  const login = async (userData, userToken) => {
    setUser(userData);
    setToken(userToken);
    localStorage.setItem('user', JSON.stringify(userData));
    localStorage.setItem('token', userToken);
    axios.defaults.headers.common['Authorization'] = `Bearer ${userToken}`;
    
    if (userData.role !== 'SUPER_ADMIN') {
      await fetchPermissions(userData.id);
    } else {
      setPermissions({});
    }
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    setPermissions({});
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    delete axios.defaults.headers.common['Authorization'];
  };

  return (
    <AuthContext.Provider value={{ user, token, permissions, login, logout, loading }}>
      {!loading && children}
    </AuthContext.Provider>
  );
};
