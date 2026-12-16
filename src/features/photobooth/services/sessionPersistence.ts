import type {
  PhotoEffectId,
  PhotoFilterId,
  PhotoRecord,
} from "@/features/filters/services/photoEffects";

export type SessionRoute = "/booth" | "/camera" | "/preview";

export type SessionPhotoSlot = {
  x: number;
  y: number;
  width: number;
  height: number;
};

export type PersistedSessionState = {
  photoCount?: number;
  frame?: string;
  frameName?: string;
  frameImage?: string | null;
  frameBackground?: string;
  frameAccent?: string;
  frameTextColor?: string;
  photoSlots?: SessionPhotoSlot[] | null;
  photos?: PhotoRecord[];
  retakeIndex?: number;
  activeFilterId?: PhotoFilterId;
  activeEffectId?: PhotoEffectId;
  filterIntensity?: number;
  livePhotoEnabled?: boolean;
  selectedIndex?: number;
  activeTab?: "individual" | "framed";
  showOriginalFrame?: boolean;
  photoDate?: string;
};

type StoredPhoto = Omit<PhotoRecord, "motionVideo"> & {
  motionVideo: null;
  motionVideoBlob: Blob | null;
};

type StoredSessionState = Omit<PersistedSessionState, "photos"> & {
  photos?: StoredPhoto[];
};

type StoredSession = {
  key: "active";
  route: SessionRoute;
  state: StoredSessionState;
  expiresAt: number;
};

export type ActiveSession = {
  route: SessionRoute;
  state: PersistedSessionState;
};

const DATABASE_NAME = "fotoskuy-local-session";
const DATABASE_VERSION = 1;
const STORE_NAME = "sessions";
const SESSION_TTL_MS = 24 * 60 * 60 * 1000;

let pendingWrite = Promise.resolve();

function openDatabase(): Promise<IDBDatabase> {
  if (!("indexedDB" in window)) {
    return Promise.reject(
      new Error("Penyimpanan sesi tidak tersedia di browser ini.")
    );
  }

  return new Promise((resolve, reject) => {
    const request = window.indexedDB.open(DATABASE_NAME, DATABASE_VERSION);
    request.onupgradeneeded = () => {
      request.result.createObjectStore(STORE_NAME, { keyPath: "key" });
    };
    request.onsuccess = () => {
      const database = request.result;
      database.onversionchange = () => database.close();
      resolve(database);
    };
    request.onerror = () =>
      reject(new Error("Penyimpanan sesi gagal dibuka."));
    request.onblocked = () =>
      reject(new Error("Tutup tab Fotoskuy lain untuk memulihkan sesi."));
  });
}

function serializePhotos(photos: PhotoRecord[] = []): StoredPhoto[] {
  return photos.map((photo) => {
    if (photo.motionVideo && !photo.motionVideoBlob) {
      throw new Error(
        "Video sesi ini belum bisa disimpan. Unggah ulang videonya sebelum keluar."
      );
    }

    return {
      ...photo,
      motionVideo: null,
      motionVideoBlob: photo.motionVideoBlob ?? null,
    };
  });
}

function hydrateState(state: StoredSessionState): PersistedSessionState {
  return {
    ...state,
    photos: state.photos?.map((photo) => {
      const { motionVideoBlob, ...record } = photo;
      return {
        ...record,
        motionVideo: motionVideoBlob
          ? URL.createObjectURL(motionVideoBlob)
          : null,
        motionVideoBlob,
      };
    }),
  };
}

function writeRecord(record: StoredSession): Promise<void> {
  return openDatabase().then(
    (database) =>
      new Promise<void>((resolve, reject) => {
        const transaction = database.transaction(STORE_NAME, "readwrite");
        transaction.objectStore(STORE_NAME).put(record);
        transaction.oncomplete = () => {
          database.close();
          resolve();
        };
        transaction.onerror = () => {
          database.close();
          reject(
            new Error(
              "Sesi belum berhasil disimpan di perangkat. Periksa ruang penyimpanan browser."
            )
          );
        };
        transaction.onabort = () => {
          database.close();
          reject(
            new Error(
              "Sesi belum berhasil disimpan di perangkat. Periksa ruang penyimpanan browser."
            )
          );
        };
      })
  );
}

export function saveActiveSession(
  route: SessionRoute,
  state: PersistedSessionState
): Promise<void> {
  let storedState: StoredSessionState;
  try {
    storedState = {
      ...state,
      photos: state.photos ? serializePhotos(state.photos) : undefined,
    };
  } catch (error) {
    return Promise.reject(error);
  }

  const record: StoredSession = {
    key: "active",
    route,
    state: storedState,
    expiresAt: Date.now() + SESSION_TTL_MS,
  };
  const write = pendingWrite.then(() => writeRecord(record));
  pendingWrite = write.catch(() => undefined);
  return write;
}

export async function loadActiveSession(): Promise<ActiveSession | null> {
  await pendingWrite;
  const database = await openDatabase();
  const record = await new Promise<StoredSession | undefined>(
    (resolve, reject) => {
      const transaction = database.transaction(STORE_NAME, "readonly");
      const request = transaction.objectStore(STORE_NAME).get("active");
      request.onsuccess = () =>
        resolve(request.result as StoredSession | undefined);
      request.onerror = () =>
        reject(new Error("Sesi sebelumnya gagal dibaca."));
      transaction.oncomplete = () => database.close();
      transaction.onerror = () => {
        database.close();
        reject(new Error("Sesi sebelumnya gagal dibaca."));
      };
    }
  );

  if (!record) return null;
  if (record.expiresAt <= Date.now()) {
    await clearActiveSession();
    return null;
  }

  return {
    route: record.route,
    state: hydrateState(record.state),
  };
}

export function clearActiveSession(): Promise<void> {
  const clear = pendingWrite.then(
    () =>
      openDatabase().then(
        (database) =>
          new Promise<void>((resolve, reject) => {
            const transaction = database.transaction(
              STORE_NAME,
              "readwrite"
            );
            transaction.objectStore(STORE_NAME).delete("active");
            transaction.oncomplete = () => {
              database.close();
              resolve();
            };
            transaction.onerror = () => {
              database.close();
              reject(new Error("Sesi lama gagal dihapus."));
            };
            transaction.onabort = () => {
              database.close();
              reject(new Error("Sesi lama gagal dihapus."));
            };
          })
      )
  );
  pendingWrite = clear.catch(() => undefined);
  return clear;
}
