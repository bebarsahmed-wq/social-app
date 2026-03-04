import { createContext, useState, useEffect } from 'react';
import api from '../api';

export const AuthContext = createContext();

export default function AuthContextProvider({ children }) {
  const [token, setToken] = useState(null);
  const [user, setUser] = useState(null);
  const [isInitializing, setIsInitializing] = useState(true);

  useEffect(() => {
    const storedToken = localStorage.getItem('token');
    if (storedToken) {
      setToken(storedToken);
    }
    setIsInitializing(false);
  }, []);

  useEffect(() => {
    if (token) {
      api.get('/users/profile-data').then(res => {
        const u = res.data.data?.user || res.data.data || res.data.user || res.data;
        if (u && u._id) setUser(u);
      }).catch(err => console.error("Could not fetch user profile", err));
    } else {
      setUser(null);
    }
  }, [token]);

  return (
    <AuthContext.Provider value={{ token, setToken, user, setUser, isInitializing }}>
      {children}
    </AuthContext.Provider>
  );
}
