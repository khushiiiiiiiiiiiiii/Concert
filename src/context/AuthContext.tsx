import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  User as FirebaseUser,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import {
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { ADMIN_EMAIL, auth, db, googleAuthProvider } from '../lib/firebase';
import { handleFirestoreError, OperationType } from '../lib/firestoreErrors';
import { UserProfile } from '../types/scene';

interface AuthContextValue {
  firebaseUser: FirebaseUser | null;
  profile: UserProfile | null;
  authReady: boolean;
  isAdmin: boolean;
  authModalOpen: boolean;
  authError: string | null;
  openAuthModal: () => void;
  closeAuthModal: () => void;
  signInWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  updateUserProfile: (updates: Partial<Omit<UserProfile, 'uid' | 'email' | 'role'>>) => Promise<void>;
  blockUser: (targetUid: string) => Promise<void>;
  unblockUser: (targetUid: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const syncUserDocuments = useCallback(async (user: FirebaseUser) => {
    const userRef = doc(db, 'users', user.uid);
    const publicRef = doc(db, 'publicProfiles', user.uid);

    try {
      const snap = await getDoc(userRef);
      if (snap.exists()) {
        const data = snap.data();
        const loadedProfile: UserProfile = {
          uid: user.uid,
          email: data.email || user.email || '',
          displayName: data.displayName || user.displayName || 'GIG GRID Member',
          photoURL: data.photoURL || user.photoURL || '',
          preferredCities: Array.isArray(data.preferredCities) ? data.preferredCities : ['Delhi NCR'],
          favouriteArtists: Array.isArray(data.favouriteArtists) ? data.favouriteArtists : [],
          preferredGenres: Array.isArray(data.preferredGenres) ? data.preferredGenres : ['Electronic Music'],
          showAttendingPublicly: data.showAttendingPublicly ?? true,
          notificationsEnabled: data.notificationsEnabled ?? true,
          blockedUserIds: Array.isArray(data.blockedUserIds) ? data.blockedUserIds : [],
          role: data.role === 'admin' || user.email === ADMIN_EMAIL ? 'admin' : 'user',
        };
        setProfile(loadedProfile);
      } else {
        const defaultName = user.displayName || user.email?.split('@')[0] || 'GIG GRID Member';
        const initialPrivate = {
          uid: user.uid,
          email: user.email || '',
          displayName: defaultName.slice(0, 80),
          photoURL: user.photoURL || '',
          preferredCities: ['Delhi NCR'],
          favouriteArtists: [],
          preferredGenres: ['Electronic Music', 'Indie'],
          showAttendingPublicly: true,
          notificationsEnabled: true,
          blockedUserIds: [],
          role: 'user' as const,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        };
        await setDoc(userRef, initialPrivate);

        await setDoc(publicRef, {
          uid: user.uid,
          displayName: defaultName.slice(0, 80),
          photoURL: user.photoURL || '',
          preferredCity: 'Delhi NCR',
          preferredGenres: ['Electronic Music', 'Indie'],
          updatedAt: serverTimestamp(),
        });

        setProfile({
          uid: user.uid,
          email: initialPrivate.email,
          displayName: initialPrivate.displayName,
          photoURL: initialPrivate.photoURL,
          preferredCities: initialPrivate.preferredCities,
          favouriteArtists: [],
          preferredGenres: initialPrivate.preferredGenres,
          showAttendingPublicly: true,
          notificationsEnabled: true,
          blockedUserIds: [],
          role: user.email === ADMIN_EMAIL ? 'admin' : 'user',
        });
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `users/${user.uid}`);
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      if (user) {
        await syncUserDocuments(user);
      } else {
        setProfile(null);
      }
      setAuthReady(true);
    });
    return () => unsubscribe();
  }, [syncUserDocuments]);

  const signInWithGoogle = useCallback(async () => {
    setAuthError(null);
    try {
      const result = await signInWithPopup(auth, googleAuthProvider);
      await syncUserDocuments(result.user);
      setAuthModalOpen(false);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Unable to complete Google sign-in.';
      setAuthError(message);
    }
  }, [syncUserDocuments]);

  const logout = useCallback(async () => {
    await signOut(auth);
    setProfile(null);
  }, []);

  const updateUserProfile = useCallback(
    async (updates: Partial<Omit<UserProfile, 'uid' | 'email' | 'role'>>) => {
      if (!firebaseUser || !profile) {
        setAuthModalOpen(true);
        return;
      }

      const nextProfile: UserProfile = {
        ...profile,
        ...updates,
        displayName: (updates.displayName ?? profile.displayName).trim().slice(0, 80) || 'GIG GRID Member',
        preferredCities: (updates.preferredCities ?? profile.preferredCities).slice(0, 10),
        favouriteArtists: (updates.favouriteArtists ?? profile.favouriteArtists).slice(0, 20),
        preferredGenres: (updates.preferredGenres ?? profile.preferredGenres).slice(0, 10),
        blockedUserIds: (updates.blockedUserIds ?? profile.blockedUserIds).slice(0, 50),
      };

      const userRef = doc(db, 'users', firebaseUser.uid);
      const publicRef = doc(db, 'publicProfiles', firebaseUser.uid);

      try {
        await updateDoc(userRef, {
          displayName: nextProfile.displayName,
          photoURL: nextProfile.photoURL || '',
          preferredCities: nextProfile.preferredCities,
          favouriteArtists: nextProfile.favouriteArtists,
          preferredGenres: nextProfile.preferredGenres,
          showAttendingPublicly: nextProfile.showAttendingPublicly,
          notificationsEnabled: nextProfile.notificationsEnabled,
          blockedUserIds: nextProfile.blockedUserIds,
          updatedAt: serverTimestamp(),
        });

        await setDoc(
          publicRef,
          {
            uid: firebaseUser.uid,
            displayName: nextProfile.displayName,
            photoURL: nextProfile.photoURL || '',
            preferredCity: nextProfile.preferredCities[0] || 'Delhi NCR',
            preferredGenres: nextProfile.preferredGenres,
            updatedAt: serverTimestamp(),
          },
          { merge: true }
        );

        setProfile(nextProfile);
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `users/${firebaseUser.uid}`);
      }
    },
    [firebaseUser, profile]
  );

  const blockUser = useCallback(
    async (targetUid: string) => {
      if (!profile || targetUid === profile.uid) return;
      if (profile.blockedUserIds.includes(targetUid)) return;
      await updateUserProfile({
        blockedUserIds: [...profile.blockedUserIds, targetUid],
      });
    },
    [profile, updateUserProfile]
  );

  const unblockUser = useCallback(
    async (targetUid: string) => {
      if (!profile) return;
      await updateUserProfile({
        blockedUserIds: profile.blockedUserIds.filter((id) => id !== targetUid),
      });
    },
    [profile, updateUserProfile]
  );

  const isAdmin = Boolean(
    firebaseUser &&
      firebaseUser.emailVerified &&
      (firebaseUser.email === ADMIN_EMAIL || profile?.role === 'admin')
  );

  return (
    <AuthContext.Provider
      value={{
        firebaseUser,
        profile,
        authReady,
        isAdmin,
        authModalOpen,
        authError,
        openAuthModal: () => setAuthModalOpen(true),
        closeAuthModal: () => {
          setAuthError(null);
          setAuthModalOpen(false);
        },
        signInWithGoogle,
        logout,
        updateUserProfile,
        blockUser,
        unblockUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
