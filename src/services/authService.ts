import type { GoogleProfile, UserPreferences, UserProgress } from '../types/models'
import { apiClient } from './api/client'

export const ADMIN_EMAIL = 'sayfulloh822@gmail.com'
export const GOOGLE_CLIENT_ID = (import.meta.env.VITE_GOOGLE_CLIENT_ID || '').trim()

export type AuthSessionResponse = {
  user: GoogleProfile
  progress: UserProgress
  preferences: UserPreferences
}

export function isAdminUser(user: GoogleProfile | null): boolean {
  return Boolean(user?.email && user.email.trim().toLowerCase() === ADMIN_EMAIL)
}

export async function authenticateWithGoogle(credential: string): Promise<AuthSessionResponse> {
  return apiClient.post<AuthSessionResponse>('/api/auth/google', { credential })
}

export async function restoreSession(): Promise<AuthSessionResponse | null> {
  try {
    return await apiClient.get<AuthSessionResponse>('/api/auth/me')
  } catch {
    return null
  }
}

export async function updatePreferences(
  patch: Partial<UserPreferences>,
): Promise<UserPreferences> {
  const res = await apiClient.patch<{ preferences: UserPreferences }>('/api/auth/preferences', patch)
  return res.preferences
}

export async function signOutSession(): Promise<void> {
  try {
    await apiClient.post('/api/auth/logout')
  } catch {
    // Ignore logout network error
  }
}
