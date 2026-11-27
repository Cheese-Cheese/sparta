const DB_NAME = "sparta-resume-store";
const STORE_NAME = "files";
const ACTIVE_KEY = "active-resume-pdf";

interface StoredResumeRecord {
  name: string;
  type: string;
  lastModified: number;
  buffer: ArrayBuffer;
}

function openResumeDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === "undefined") {
      reject(new Error("IndexedDB is unavailable"));
      return;
    }
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error("Could not open IndexedDB"));
  });
}

export async function saveUploadedResumeFile(file: File | null): Promise<void> {
  if (!file || typeof indexedDB === "undefined") return;
  try {
    const buffer = await file.arrayBuffer();
    const db = await openResumeDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readwrite");
      const record: StoredResumeRecord = {
        name: file.name,
        type: file.type || "application/pdf",
        lastModified: file.lastModified || Date.now(),
        buffer,
      };
      tx.objectStore(STORE_NAME).put(record, ACTIVE_KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    // Non-fatal: RebuildModal provides a fallback PDF attachment input if storage is blocked.
  }
}

export async function loadUploadedResumeFile(): Promise<File | null> {
  if (typeof indexedDB === "undefined") return null;
  try {
    const db = await openResumeDb();
    const record = await new Promise<StoredResumeRecord | undefined>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readonly");
      const req = tx.objectStore(STORE_NAME).get(ACTIVE_KEY);
      req.onsuccess = () => resolve(req.result as StoredResumeRecord | undefined);
      req.onerror = () => reject(req.error);
    });
    db.close();
    if (!record || !record.buffer) return null;
    return new File([record.buffer], record.name || "resume.pdf", {
      type: record.type || "application/pdf",
      lastModified: record.lastModified || Date.now(),
    });
  } catch {
    return null;
  }
}

export async function clearUploadedResumeFile(): Promise<void> {
  if (typeof indexedDB === "undefined") return;
  try {
    const db = await openResumeDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readwrite");
      tx.objectStore(STORE_NAME).delete(ACTIVE_KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    // Ignore storage cleanup errors.
  }
}
