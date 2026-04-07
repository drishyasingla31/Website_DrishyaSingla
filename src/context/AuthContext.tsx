import React, { createContext, useContext, useState, useEffect } from 'react';
import { UserProfile } from '../types';
import { MOCK_USERS } from '../data/mockData';

interface AuthContextType {
  user: UserProfile | null;
  profile: UserProfile | null;
  loading: boolean;
  login: (email: string) => boolean;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const savedUser = localStorage.getItem('edu_user');
    if (savedUser) {
      try {
        const user = JSON.parse(savedUser);
        const foundProfile = MOCK_USERS.find(u => u.email === user.email);
        if (foundProfile) {
          setProfile(foundProfile);
        }
      } catch (e) {
        console.error("Failed to parse saved user", e);
        localStorage.removeItem('edu_user');
      }
    }
    setLoading(false);
  }, []);

  const login = (email: string) => {
    const foundProfile = MOCK_USERS.find(u => u.email === email);
    if (foundProfile) {
      setProfile(foundProfile);
      localStorage.setItem('edu_user', JSON.stringify({ email: foundProfile.email }));
      return true;
    }
    return false;
  };

  const logout = () => {
    setProfile(null);
    localStorage.removeItem('edu_user');
  };

  return (
    <AuthContext.Provider value={{ user: profile, profile, loading, login, logout }}>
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
