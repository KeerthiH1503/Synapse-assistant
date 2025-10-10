
'use client';

import { useState, useEffect, useContext } from 'react';
import { Auth, User, onAuthStateChanged } from 'firebase/auth';
import { FirebaseContext } from '@/firebase/provider';

// Define the shape of the hook's return value
interface UserAuthHookResult {
  user: User | null;
  isUserLoading: boolean;
  userError: Error | null;
}

/**
 * A custom hook that provides the current authenticated user's state.
 * It listens to Firebase auth state changes in real-time.
 *
 * @returns {UserAuthHookResult} An object containing the user, loading state, and any error.
 */
export const useUser = (): UserAuthHookResult => {
  const context = useContext(FirebaseContext);

  if (context === undefined) {
    throw new Error('useUser must be used within a FirebaseProvider.');
  }

  // Extract user-related state from the central context
  const { user, isUserLoading, userError } = context;

  // The hook now simply returns the state managed by the provider.
  // The onAuthStateChanged listener is centralized in FirebaseProvider.
  return { user, isUserLoading, userError };
};
