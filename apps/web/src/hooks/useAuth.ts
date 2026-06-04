/**
 * TODO: Wire to Firebase Auth.
 */
export function useAuth() {
  return {
    user: null as { id: string; displayName: string } | null,
    token: undefined as string | undefined,
    isLoading: false,
  }
}
