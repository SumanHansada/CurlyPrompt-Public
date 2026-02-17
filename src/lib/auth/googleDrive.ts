const FOLDER_NAME = "CurlyPrompt";
const FILE_NAME = "templates.json";
const DRIVE_API = "https://www.googleapis.com/drive/v3";
const UPLOAD_API = "https://www.googleapis.com/upload/drive/v3";

function authHeaders(token: string): Record<string, string> {
  return { Authorization: `Bearer ${token}` };
}

/** Find the CurlyPrompt folder in the user's Drive root, or create it. */
export async function findOrCreateFolder(token: string): Promise<string> {
  const q = `name='${FOLDER_NAME}' and mimeType='application/vnd.google-apps.folder' and trashed=false`;
  const searchRes = await fetch(`${DRIVE_API}/files?q=${encodeURIComponent(q)}&fields=files(id)`, {
    headers: authHeaders(token),
  });
  if (!searchRes.ok) throw new Error("Drive folder search failed");
  const { files } = await searchRes.json();
  if (files.length > 0) return files[0].id as string;

  const createRes = await fetch(`${DRIVE_API}/files`, {
    method: "POST",
    headers: { ...authHeaders(token), "Content-Type": "application/json" },
    body: JSON.stringify({
      name: FOLDER_NAME,
      mimeType: "application/vnd.google-apps.folder",
    }),
  });
  if (!createRes.ok) throw new Error("Drive folder creation failed");
  const folder = await createRes.json();
  return folder.id as string;
}

/** Find the templates.json file inside the given folder. Returns file ID or null. */
async function findFile(token: string, folderId: string): Promise<string | null> {
  const q = `name='${FILE_NAME}' and '${folderId}' in parents and trashed=false`;
  const res = await fetch(`${DRIVE_API}/files?q=${encodeURIComponent(q)}&fields=files(id)`, {
    headers: authHeaders(token),
  });
  if (!res.ok) return null;
  const { files } = await res.json();
  return files.length > 0 ? (files[0].id as string) : null;
}

/** Read templates.json content from Drive. Returns null if file doesn't exist. */
export async function readTemplatesFile(token: string, folderId: string): Promise<string | null> {
  const fileId = await findFile(token, folderId);
  if (!fileId) return null;

  const res = await fetch(`${DRIVE_API}/files/${fileId}?alt=media`, {
    headers: authHeaders(token),
  });
  if (!res.ok) return null;
  return res.text();
}

/** Write (create or update) templates.json in Drive. */
export async function writeTemplatesFile(
  token: string,
  folderId: string,
  data: string,
): Promise<void> {
  const fileId = await findFile(token, folderId);

  if (fileId) {
    const res = await fetch(`${UPLOAD_API}/files/${fileId}?uploadType=media`, {
      method: "PATCH",
      headers: { ...authHeaders(token), "Content-Type": "application/json" },
      body: data,
    });
    if (!res.ok) {
      const errText = await res.text().catch(() => "");
      throw new Error(`Drive file update failed: ${res.status} ${errText}`);
    }
  } else {
    const metadata = JSON.stringify({
      name: FILE_NAME,
      parents: [folderId],
      mimeType: "application/json",
    });
    const boundary = "curlyprompt_boundary";
    const body =
      `\r\n--${boundary}\r\n` +
      `Content-Type: application/json; charset=UTF-8\r\n\r\n` +
      `${metadata}\r\n` +
      `--${boundary}\r\n` +
      `Content-Type: application/json; charset=UTF-8\r\n\r\n` +
      `${data}\r\n` +
      `--${boundary}--`;

    const res = await fetch(`${UPLOAD_API}/files?uploadType=multipart`, {
      method: "POST",
      headers: {
        ...authHeaders(token),
        "Content-Type": `multipart/related; boundary=${boundary}`,
      },
      body,
    });
    if (!res.ok) {
      const errText = await res.text().catch(() => "");
      throw new Error(`Drive file creation failed: ${res.status} ${errText}`);
    }
  }
}
