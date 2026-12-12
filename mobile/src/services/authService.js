import * as SecureStore from 'expo-secure-store';
import { API_ENDPOINTS } from '../config/api';

const TOKEN_STORAGE_KEY = 'autozone_dz_jwt';

export async function saveToken(token) {
  if (!token) return;
  await SecureStore.setItemAsync(TOKEN_STORAGE_KEY, token);
}

export async function getStoredToken() {
  try {
    return await SecureStore.getItemAsync(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

export async function removeStoredToken() {
  try {
    await SecureStore.deleteItemAsync(TOKEN_STORAGE_KEY);
  } catch {
    // Ignore storage cleanup errors
  }
}

export async function loginWithEmail(email, password) {
  const response = await fetch(API_ENDPOINTS.auth.login, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: email.trim().toLowerCase(),
      password,
    }),
  });

  const data = await response.json().catch(() => null);

  if (!response.ok || !data?.success) {
    if (response.status === 429) {
      throw new Error(
        'Trop de tentatives de connexion. Veuillez réessayer dans 15 minutes.'
      );
    }
    throw new Error(data?.message || 'Email ou mot de passe incorrect.');
  }

  const token = data?.data?.token;
  const user = data?.data?.user;

  if (!token || !user) {
    throw new Error('Réponse de connexion invalide du serveur.');
  }

  await saveToken(token);
  return { user, token };
}

export async function registerWithEmail(name, email, password) {
  const response = await fetch(API_ENDPOINTS.auth.register, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      password,
    }),
  });

  const data = await response.json().catch(() => null);

  if (!response.ok || !data?.success) {
    if (response.status === 409) {
      throw new Error('Un compte avec cette adresse email existe déjà.');
    }
    throw new Error(data?.message || "Échec de l'inscription.");
  }

  // Backend register returns user profile without a JWT; log in immediately to obtain token
  return await loginWithEmail(email, password);
}

export async function fetchCurrentUser(token) {
  const response = await fetch(API_ENDPOINTS.auth.me, {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (response.status === 401 || response.status === 403) {
    await removeStoredToken();
    return { user: null, invalidToken: true };
  }

  if (!response.ok) {
    // Temporary server error (e.g. 5xx): keep stored token, remain unauthenticated
    return { user: null, invalidToken: false };
  }

  const data = await response.json().catch(() => null);

  if (!data?.success || !data?.data?.user) {
    await removeStoredToken();
    return { user: null, invalidToken: true };
  }

  return { user: data.data.user, invalidToken: false };
}

export async function logoutUser() {
  await removeStoredToken();
}
