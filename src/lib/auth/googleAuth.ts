export interface GoogleUser {
  email: string;
  name: string;
  picture: string;
}

const AUTH_STORAGE_KEY = "curlyprompt.auth";

/** Sign in interactively — opens Google consent popup. Returns an OAuth token. */
export function signIn(): Promise<string> {
  return new Promise((resolve, reject) => {
    chrome.identity.getAuthToken({ interactive: true }, (token) => {
      if (chrome.runtime.lastError || !token) {
        reject(new Error(chrome.runtime.lastError?.message ?? "Sign-in failed"));
        return;
      }
      resolve(token);
    });
  });
}

/** Get a cached token silently (no popup). Returns null if not signed in. */
export function getToken(): Promise<string | null> {
  return new Promise((resolve) => {
    chrome.identity.getAuthToken({ interactive: false }, (token) => {
      if (chrome.runtime.lastError || !token) {
        resolve(null);
        return;
      }
      resolve(token);
    });
  });
}

/** Sign out locally — clears cached token and persisted user without revoking Google consent. */
export async function signOut(): Promise<void> {
  const token = await getToken();
  if (token) {
    await new Promise<void>((resolve) => {
      chrome.identity.removeCachedAuthToken({ token }, () => resolve());
    });
  }
  await clearPersistedUser();
}

/** Fetch user info from Google using the OAuth token. */
export async function fetchGoogleUser(token: string): Promise<GoogleUser> {
  const res = await fetch("https://www.googleapis.com/oauth2/v2/userinfo", {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error("Failed to fetch user info");
  const data = await res.json();
  return {
    email: data.email,
    name: data.name ?? data.email.split("@")[0],
    picture: data.picture ?? "",
  };
}

/** Persist user info to chrome.storage.local so we can restore on next load. */
export async function persistUser(user: GoogleUser): Promise<void> {
  await chrome.storage.local.set({ [AUTH_STORAGE_KEY]: user });
}

/** Read persisted user from chrome.storage.local. */
export async function getPersistedUser(): Promise<GoogleUser | null> {
  const result = await chrome.storage.local.get([AUTH_STORAGE_KEY]);
  return (result[AUTH_STORAGE_KEY] as GoogleUser) ?? null;
}

/** Clear persisted user. */
async function clearPersistedUser(): Promise<void> {
  await chrome.storage.local.remove(AUTH_STORAGE_KEY);
}
