import { useEffect } from 'react';
import { onAuthStateChange, getSession } from '@/supabase';
import { useBoardStore } from '@/store/useBoardStore';

/**
 * Hook to initialize and manage authentication state
 * Call this in your main app component (e.g., App.tsx)
 */
export function useAuth() {
  const { setUser, setIsAuthLoading } = useBoardStore();

  useEffect(() => {
    // Check for existing session on mount
    getSession().then((session) => {
      setUser(session?.user || null);
      setIsAuthLoading(false);
    });

    // Listen for auth changes
    const { data } = onAuthStateChange((user) => {
      setUser(user);
    });

    return () => {
      data?.subscription?.unsubscribe?.();
    };
  }, [setUser, setIsAuthLoading]);
}
