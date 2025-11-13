'use client';

import { useState, useEffect } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { useAuth } from '@/firebase/provider';

interface UseUserResult {
  user: User | null;
  loading: boolean;
}

export function useUser(): UseUserResult {
  const auth = useAuth();
  // Initialize user from auth.currentUser but still rely on the listener for the definitive state.
  const [user, setUser] = useState<User | null>(() => auth?.currentUser ?? null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!auth) {
      setLoading(false);
      // If auth service is not ready, we are not loading and have no user.
      if (user !== null) setUser(null); 
      return;
    }

    setLoading(true);

    const unsubscribe = onAuthStateChanged(
      auth,
      (user) => {
        setUser(user); // This will be null if logged out, or a User object if logged in.
        setLoading(false);
      },
      (error) => {
        console.error("Auth state error:", error);
        setUser(null);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [auth, user]); // Depend on auth to re-subscribe if it changes.

  return { user, loading };
}
