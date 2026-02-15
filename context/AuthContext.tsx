
import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User, UserRole } from '../types';
import { db } from '../services/database';
import { auth } from '../services/firebase';

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string, role: UserRole, whatsapp: string, instagram?: string, referredBy?: string) => Promise<void>;
  logout: () => void;
  refreshUser: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  formatPrice: (amountInINR: number | undefined | null) => string;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let unsubscribeUser: () => void;

    // Use compat auth.onAuthStateChanged
    const unsubscribeAuth = auth.onAuthStateChanged(async (firebaseUser) => {
      if (unsubscribeUser) unsubscribeUser();

      try {
        if (firebaseUser) {
          unsubscribeUser = db.subscribeToUser(firebaseUser.uid, (userProfile) => {
             if (userProfile && userProfile.status === 'blocked') {
                auth.signOut();
                setUser(null);
                alert("Account Blocked. Please contact support.");
             } else {
                setUser(userProfile || null);
             }
             setIsLoading(false);
          });
        } else {
          setUser(null);
          setIsLoading(false);
        }
      } catch (error) {
        console.error("Auth state change error:", error);
        setUser(null);
        setIsLoading(false);
      }
    });

    return () => {
      unsubscribeAuth();
      if (unsubscribeUser) unsubscribeUser();
    };
  }, []);

  const login = async (email: string, password: string) => {
    // Use compat auth.signInWithEmailAndPassword
    await auth.signInWithEmailAndPassword(email, password);
  };

  const register = async (name: string, email: string, password: string, role: UserRole, whatsapp: string, instagram?: string, referredBy?: string) => {
    // Use compat auth.createUserWithEmailAndPassword
    const userCredential = await auth.createUserWithEmailAndPassword(email, password);
    const firebaseUser = userCredential.user;

    if (!firebaseUser) throw new Error("Registration failed");

    // FIX: Ensure whatsapp is never undefined (Firebase requirement)
    const safeWhatsapp = whatsapp || "";
    
    // FIX: Ensure instagram is stored without @ if provided
    const safeInstagram = instagram ? instagram.replace('@', '').trim() : "";

    const newUser: User = {
      id: firebaseUser.uid,
      email: email,
      name: name,
      role: role,
      whatsapp: safeWhatsapp,
      instagram: safeInstagram, 
      status: 'approved',
      joinedAt: new Date().toISOString()
    };

    // Pass referredBy to db logic
    await db.createUser(newUser, referredBy);
  };

  const logout = async () => {
    // Use compat auth.signOut
    await auth.signOut();
  };

  const resetPassword = async (email: string) => {
    // Use compat auth.sendPasswordResetEmail
    await auth.sendPasswordResetEmail(email);
  };

  const refreshUser = async () => {
    if (auth.currentUser) {
      const updated = await db.getUser(auth.currentUser.uid);
      if(updated && updated.status !== 'blocked') {
        setUser(updated);
      }
    }
  };

  const formatPrice = (amountInINR: any) => {
    if (amountInINR === undefined || amountInINR === null) return '₹0.00';
    const val = Number(amountInINR);
    if (isNaN(val)) return '₹0.00';
    try {
      return `₹${val.toFixed(2)}`;
    } catch (e) {
      return '₹0.00';
    }
  };

  return (
    <AuthContext.Provider value={{ 
      user, 
      isLoading, 
      login, 
      register, 
      logout, 
      refreshUser, 
      resetPassword,
      formatPrice
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
