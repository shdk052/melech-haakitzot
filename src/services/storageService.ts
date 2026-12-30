import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
} from 'firebase/firestore';
import type { User } from 'firebase/auth';
import { db, handleFirestoreError, OperationType } from '../firebase';
import type { FavoriteRoast, Intensity, UserProfileData, UserStats } from '../types';
import {
  MAX_PLAYER_NAME_LENGTH,
  normalizeIntensity,
  sanitizeFavoriteRoastInput,
  sanitizePhotoUrl,
} from '../utils/roastLogic';

const GUEST_STATS_KEY = 'melech_haakitzot_guest_stats_v1';
const GUEST_FAVORITES_KEY = 'melech_haakitzot_guest_favorites_v1';
const SOUND_PREF_KEY = 'melech_haakitzot_sound_enabled_v1';
const PLAYER_NAME_KEY = 'melech_haakitzot_player_name_v1';

export function loadSoundPreference(): boolean {
  try {
    const raw = localStorage.getItem(SOUND_PREF_KEY);
    return raw === null ? true : raw === 'true';
  } catch {
    return true;
  }
}

export function saveSoundPreference(enabled: boolean): void {
  try {
    localStorage.setItem(SOUND_PREF_KEY, String(enabled));
  } catch {
    // ignore storage errors
  }
}

export function loadSavedPlayerName(): string {
  try {
    return (localStorage.getItem(PLAYER_NAME_KEY) || '').slice(0, MAX_PLAYER_NAME_LENGTH);
  } catch {
    return '';
  }
}

export function savePlayerName(name: string): void {
  try {
    localStorage.setItem(PLAYER_NAME_KEY, name.slice(0, MAX_PLAYER_NAME_LENGTH));
  } catch {
    // ignore storage errors
  }
}

export function loadGuestStats(): UserStats {
  try {
    const raw = localStorage.getItem(GUEST_STATS_KEY);
    if (!raw) return { highScore: 0, totalRoundsPlayed: 0 };
    const parsed = JSON.parse(raw);
    return {
      highScore: Math.max(0, Math.floor(Number(parsed.highScore) || 0)),
      totalRoundsPlayed: Math.max(0, Math.floor(Number(parsed.totalRoundsPlayed) || 0)),
    };
  } catch {
    return { highScore: 0, totalRoundsPlayed: 0 };
  }
}

export function saveGuestStats(stats: UserStats): void {
  try {
    localStorage.setItem(
      GUEST_STATS_KEY,
      JSON.stringify({
        highScore: Math.max(0, Math.floor(stats.highScore)),
        totalRoundsPlayed: Math.max(0, Math.floor(stats.totalRoundsPlayed)),
      })
    );
  } catch {
    // ignore storage errors
  }
}

export function loadGuestFavorites(): FavoriteRoast[] {
  try {
    const raw = localStorage.getItem(GUEST_FAVORITES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item) => item && typeof item.id === 'string' && typeof item.roastText === 'string')
      .map((item) => ({
        id: item.id,
        roastText: String(item.roastText),
        playerPrompt: String(item.playerPrompt || ''),
        burnScore: Math.max(1, Math.min(100, Math.round(Number(item.burnScore) || 50))),
        playerPoints: Math.max(5, Math.min(25, Math.round(Number(item.playerPoints) || 10))),
        intensity: normalizeIntensity(item.intensity),
        createdAtMs: Number(item.createdAtMs) || Date.now(),
      }))
      .sort((a, b) => b.createdAtMs - a.createdAtMs);
  } catch {
    return [];
  }
}

export function saveGuestFavorites(favorites: FavoriteRoast[]): void {
  try {
    localStorage.setItem(GUEST_FAVORITES_KEY, JSON.stringify(favorites.slice(0, 100)));
  } catch {
    // ignore storage errors
  }
}

export async function ensureAndLoadUserProfile(user: User): Promise<UserProfileData> {
  const userId = user.uid;
  const userPath = `users/${userId}`;
  const ref = doc(db, 'users', userId);
  const safeDisplayName = (user.displayName || user.email?.split('@')[0] || 'שחקן').slice(
    0,
    MAX_PLAYER_NAME_LENGTH
  );
  const safePhotoUrl = sanitizePhotoUrl(user.photoURL);

  try {
    const snap = await getDoc(ref);
    if (snap.exists()) {
      const data = snap.data();
      const existingName = typeof data.displayName === 'string' ? data.displayName : '';
      const existingPhoto = typeof data.photoUrl === 'string' ? data.photoUrl : '';
      if (existingName !== safeDisplayName || existingPhoto !== safePhotoUrl) {
        await updateDoc(ref, {
          displayName: safeDisplayName,
          photoUrl: safePhotoUrl,
          updatedAt: serverTimestamp(),
        });
      }
      return {
        userId,
        displayName: safeDisplayName,
        photoUrl: safePhotoUrl,
        highScore: Math.max(0, Math.floor(Number(data.highScore) || 0)),
        totalRoundsPlayed: Math.max(0, Math.floor(Number(data.totalRoundsPlayed) || 0)),
      };
    }

    await setDoc(ref, {
      userId,
      displayName: safeDisplayName,
      photoUrl: safePhotoUrl,
      highScore: 0,
      totalRoundsPlayed: 0,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    return {
      userId,
      displayName: safeDisplayName,
      photoUrl: safePhotoUrl,
      highScore: 0,
      totalRoundsPlayed: 0,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, userPath);
  }
}

export async function syncUserStatsToFirestore(params: {
  user: User;
  highScore: number;
  totalRoundsPlayed: number;
}): Promise<void> {
  const userId = params.user.uid;
  const userPath = `users/${userId}`;
  const ref = doc(db, 'users', userId);
  const safeDisplayName = (
    params.user.displayName ||
    params.user.email?.split('@')[0] ||
    'שחקן'
  ).slice(0, MAX_PLAYER_NAME_LENGTH);
  const safePhotoUrl = sanitizePhotoUrl(params.user.photoURL);

  try {
    await updateDoc(ref, {
      displayName: safeDisplayName,
      photoUrl: safePhotoUrl,
      highScore: Math.max(0, Math.min(1000000, Math.floor(params.highScore))),
      totalRoundsPlayed: Math.max(0, Math.min(1000000, Math.floor(params.totalRoundsPlayed))),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, userPath);
  }
}

export async function fetchUserFavorites(userId: string): Promise<FavoriteRoast[]> {
  const path = `users/${userId}/favorite_roasts`;
  try {
    const q = query(
      collection(db, 'users', userId, 'favorite_roasts'),
      orderBy('createdAt', 'desc'),
      limit(100)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      const createdAt = data.createdAt instanceof Timestamp ? data.createdAt.toMillis() : Date.now();
      return {
        id: d.id,
        roastText: String(data.roastText || ''),
        playerPrompt: String(data.playerPrompt || ''),
        burnScore: Math.max(1, Math.min(100, Math.round(Number(data.burnScore) || 50))),
        playerPoints: Math.max(5, Math.min(25, Math.round(Number(data.playerPoints) || 10))),
        intensity: normalizeIntensity(data.intensity),
        createdAtMs: createdAt,
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function addUserFavorite(
  userId: string,
  input: {
    roastText: string;
    playerPrompt: string;
    burnScore: number;
    playerPoints: number;
    intensity: Intensity;
  }
): Promise<FavoriteRoast> {
  const roastId = `roast_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const path = `users/${userId}/favorite_roasts/${roastId}`;
  const clean = sanitizeFavoriteRoastInput(input);
  try {
    await setDoc(doc(db, 'users', userId, 'favorite_roasts', roastId), {
      roastText: clean.roastText,
      playerPrompt: clean.playerPrompt,
      burnScore: clean.burnScore,
      playerPoints: clean.playerPoints,
      intensity: clean.intensity,
      createdAt: serverTimestamp(),
    });
    return {
      id: roastId,
      ...clean,
      createdAtMs: Date.now(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function removeUserFavorite(userId: string, roastId: string): Promise<void> {
  const path = `users/${userId}/favorite_roasts/${roastId}`;
  try {
    await deleteDoc(doc(db, 'users', userId, 'favorite_roasts', roastId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
