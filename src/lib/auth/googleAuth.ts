export interface GoogleUser {
  email: string;
  name: string;
  picture: string;
}

const AUTH_STORAGE_KEY = "curlyprompt.auth";

/** Sign in interactively — opens Google consent popup. Returns an OAuth token. */
export function signIn(): Promise<string> {
  return new Promise((resolve, reject) => {
    chrome.identity.getAuthToken({ interactive: true }, (result) => {
      const token = typeof result === "string" ? result : result?.token;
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
    chrome.identity.getAuthToken({ interactive: false }, (result) => {
      const token = typeof result === "string" ? result : result?.token;
      if (chrome.runtime.lastError || !token) {
        resolve(null);
        return;
      }
      resolve(token);
    });
  });
}

/** Sign out — revokes the token on Google's side so the next sign-in shows the account picker. */
export async function signOut(): Promise<void> {
  const token = await getToken();
  if (token) {
    await new Promise<void>((resolve) => {
      chrome.identity.removeCachedAuthToken({ token }, () => resolve());
    });
    // Revoke on Google's side so the user isn't silently re-authorized with the same account
    await fetch(`https://accounts.google.com/o/oauth2/revoke?token=${token}`).catch(
      () => {},
    );
  }
  await chrome.identity.clearAllCachedAuthTokens();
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
