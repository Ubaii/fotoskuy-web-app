import type { PostgrestError } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/client";

/**
 * Lapisan data LDR Room di atas Supabase.
 * Menggantikan endpoint HTTP Laravel (LdrRoomController): bentuk datanya sengaja
 * dibuat sama supaya UI lama bisa dipakai apa adanya.
 */

export const LDR_BUCKET = "ldr-photos";
export const LDR_MAX_PHOTO_BYTES = 10 * 1024 * 1024;

export type LdrPhoto = {
  id: number;
  url: string;
  nickname: string;
  createdAt: string | null;
};

export type LdrMember = {
  id: string;
  nickname: string;
  isHost: boolean;
};

export type LdrRoomData = {
  id: number;
  code: string;
  status: "open" | "closed" | "expired";
  isHost: boolean;
  expiresAt: string;
  members: LdrMember[];
  photos: LdrPhoto[];
};

type RoomRow = {
  id: number;
  code: string;
  status: "open" | "closed";
  created_by: string;
  expires_at: string;
  ldr_room_members: { user_id: string; nickname: string; joined_at: string }[];
  ldr_room_photos?: {
    id: number;
    user_id: string;
    path: string;
    created_at: string;
  }[];
};

const ERROR_MESSAGES: Record<string, string> = {
  ROOM_NOT_FOUND: "Kode room tidak ditemukan atau sudah berakhir.",
  ROOM_FULL: "Room ini sudah penuh.",
  RATE_LIMITED: "Terlalu banyak percobaan. Coba lagi sebentar lagi.",
  UNAUTHENTICATED: "Sesi berakhir. Silakan masuk lagi.",
  FORBIDDEN: "Kamu tidak punya akses ke room ini.",
  WAITING_PARTNER: "Menunggu pasangan bergabung.",
  CALL_CHANGED: "Panggilan sudah berubah. Coba muat ulang room.",
  PHOTO_LIMIT: "Room sudah mencapai batas 30 foto.",
  INVALID_SIGNAL: "Sinyal panggilan tidak valid.",
};

/** Ubah error Supabase/Postgres menjadi pesan Indonesia untuk UI. */
export function ldrErrorMessage(
  error: PostgrestError | Error | { message?: string } | null | undefined,
  fallback: string
): string {
  const message = error?.message?.trim() ?? "";
  return ERROR_MESSAGES[message] ?? fallback;
}

export class LdrError extends Error {
  constructor(
    message: string,
    readonly code?: string
  ) {
    super(message);
    this.name = "LdrError";
  }
}

function fail(
  error: PostgrestError | Error | { message?: string } | null,
  fallback: string
): never {
  throw new LdrError(ldrErrorMessage(error, fallback), error?.message);
}

// --- signed URL cache -------------------------------------------------------

const SIGNED_URL_TTL_SECONDS = 60 * 60;
const signedUrlCache = new Map<string, { url: string; expiresAt: number }>();

async function signedUrls(paths: string[]): Promise<Map<string, string>> {
  const result = new Map<string, string>();
  const now = Date.now();
  const missing: string[] = [];

  for (const path of paths) {
    const cached = signedUrlCache.get(path);
    if (cached && cached.expiresAt > now) result.set(path, cached.url);
    else missing.push(path);
  }

  if (missing.length > 0) {
    const { data, error } = await createClient()
      .storage.from(LDR_BUCKET)
      .createSignedUrls(missing, SIGNED_URL_TTL_SECONDS);
    if (error) fail(error, "Foto room gagal dimuat.");

    for (const item of data ?? []) {
      if (!item.path || !item.signedUrl) continue;
      result.set(item.path, item.signedUrl);
      signedUrlCache.set(item.path, {
        url: item.signedUrl,
        // sisakan 5 menit sebagai pengaman
        expiresAt: now + (SIGNED_URL_TTL_SECONDS - 300) * 1000,
      });
    }
  }

  return result;
}

// --- mapping ----------------------------------------------------------------

async function currentUserId(): Promise<string> {
  const { data } = await createClient().auth.getSession();
  const id = data.session?.user.id;
  if (!id) throw new LdrError(ERROR_MESSAGES.UNAUTHENTICATED, "UNAUTHENTICATED");
  return id;
}

async function toRoomData(row: RoomRow, userId: string): Promise<LdrRoomData> {
  const expired = new Date(row.expires_at).getTime() <= Date.now();
  const status: LdrRoomData["status"] =
    row.status === "open" && expired ? "expired" : row.status;

  const members = [...row.ldr_room_members]
    .sort((a, b) => a.joined_at.localeCompare(b.joined_at))
    .map((member) => ({
      id: member.user_id,
      nickname: member.nickname,
      isHost: member.user_id === row.created_by,
    }));

  let photos: LdrPhoto[] = [];
  if (status !== "expired" && row.ldr_room_photos?.length) {
    const sorted = [...row.ldr_room_photos].sort((a, b) =>
      a.created_at.localeCompare(b.created_at)
    );
    const urls = await signedUrls(sorted.map((photo) => photo.path));
    photos = sorted.flatMap((photo) => {
      const url = urls.get(photo.path);
      if (!url) return [];
      return [
        {
          id: photo.id,
          url,
          nickname:
            members.find((member) => member.id === photo.user_id)?.nickname ??
            "Pasangan",
          createdAt: photo.created_at,
        },
      ];
    });
  }

  return {
    id: row.id,
    code: row.code,
    status,
    isHost: row.created_by === userId,
    expiresAt: row.expires_at,
    members,
    photos,
  };
}

const ROOM_COLUMNS =
  "id, code, status, created_by, expires_at, ldr_room_members(user_id, nickname, joined_at)";

// --- room -------------------------------------------------------------------

/** Ambil satu room (null jika tidak ada / kamu bukan anggotanya). */
export async function fetchRoom(code: string): Promise<LdrRoomData | null> {
  const userId = await currentUserId();
  const supabase = createClient();
  const { data: room, error: roomError } = await supabase
    .from("ldr_rooms")
    .select("id, code, status, created_by, expires_at")
    .eq("code", code.trim().toUpperCase())
    .maybeSingle();
  if (roomError) fail(roomError, "Room gagal dimuat.");
  if (!room) return null;

  const [membersResult, photosResult] = await Promise.all([
    supabase
      .from("ldr_room_members")
      .select("user_id, nickname, joined_at")
      .eq("room_id", room.id),
    supabase
      .from("ldr_room_photos")
      .select("id, user_id, path, created_at")
      .eq("room_id", room.id),
  ]);
  if (membersResult.error) {
    fail(membersResult.error, "Anggota room gagal dimuat.");
  }
  if (photosResult.error) fail(photosResult.error, "Foto room gagal dimuat.");

  return toRoomData(
    {
      ...room,
      ldr_room_members: membersResult.data ?? [],
      ldr_room_photos: photosResult.data ?? [],
    } as RoomRow,
    userId
  );
}

/** Room aktif milik pengguna (untuk daftar "lanjutkan room"). */
export async function fetchActiveRooms(): Promise<LdrRoomData[]> {
  const userId = await currentUserId();
  const { data, error } = await createClient()
    .from("ldr_rooms")
    .select(ROOM_COLUMNS)
    .eq("status", "open")
    .gt("expires_at", new Date().toISOString())
    .order("created_at", { ascending: false });
  if (error) fail(error, "Daftar room gagal dimuat.");
  return Promise.all(
    ((data ?? []) as unknown as RoomRow[]).map((row) => toRoomData(row, userId))
  );
}

export async function createRoom(nickname: string): Promise<string> {
  const { data, error } = await createClient().rpc("ldr_create_room", {
    p_nickname: nickname.trim() || null,
  });
  if (error) fail(error, "Room gagal dibuat. Coba lagi.");
  return (data as { code: string }).code;
}

export async function joinRoom(code: string, nickname: string): Promise<string> {
  const { data, error } = await createClient().rpc("ldr_join_room", {
    p_code: code,
    p_nickname: nickname.trim() || null,
  });
  if (error) fail(error, "Gagal bergabung ke room. Coba lagi.");
  return (data as { code: string }).code;
}

export async function leaveRoom(code: string): Promise<void> {
  const { error } = await createClient().rpc("ldr_leave_room", {
    p_code: code,
  });
  if (error) fail(error, "Room tidak dapat ditutup. Coba lagi.");
}

// --- foto -------------------------------------------------------------------

const EXTENSIONS: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

export async function uploadRoomPhoto(roomId: number, file: File): Promise<void> {
  const extension = EXTENSIONS[file.type];
  if (!extension) {
    throw new LdrError("Format foto harus JPG, PNG, atau WebP.");
  }
  if (file.size > LDR_MAX_PHOTO_BYTES) {
    throw new LdrError("Ukuran foto maksimal 10 MB.");
  }

  const supabase = createClient();
  const userId = await currentUserId();
  const path = `${roomId}/${crypto.randomUUID()}.${extension}`;

  const upload = await supabase.storage
    .from(LDR_BUCKET)
    .upload(path, file, { contentType: file.type, upsert: false });
  if (upload.error) fail(upload.error, "Foto gagal disimpan. Coba lagi.");

  const insert = await supabase.from("ldr_room_photos").insert({
    room_id: roomId,
    user_id: userId,
    path,
    mime_type: file.type,
    file_size: file.size,
  });
  if (insert.error) {
    // Jangan tinggalkan file yatim jika metadata gagal disimpan.
    await supabase.storage.from(LDR_BUCKET).remove([path]);
    fail(insert.error, "Foto gagal disimpan. Coba lagi.");
  }
}

// --- sinyal WebRTC ----------------------------------------------------------

export type LdrSignal = {
  id: number;
  userId: string;
  type: "offer" | "answer" | "candidate";
  payload: RTCSessionDescriptionInit | RTCIceCandidateInit;
};

export type LdrSignalResponse = {
  callId: string | null;
  signals: LdrSignal[];
};

export async function sendCandidate(
  roomId: number,
  callId: string,
  candidate: RTCIceCandidateInit
): Promise<void> {
  if (!candidate.candidate) return;

  const payload: Record<string, string | number> = {
    candidate: candidate.candidate,
  };
  if (
    typeof candidate.sdpMid === "string" &&
    candidate.sdpMid.length > 0 &&
    candidate.sdpMid.length <= 256
  ) {
    payload.sdpMid = candidate.sdpMid;
  }
  if (
    typeof candidate.sdpMLineIndex === "number" &&
    candidate.sdpMLineIndex >= 0
  ) {
    payload.sdpMLineIndex = candidate.sdpMLineIndex;
  }
  if (
    typeof candidate.usernameFragment === "string" &&
    candidate.usernameFragment.length > 0 &&
    candidate.usernameFragment.length <= 256
  ) {
    payload.usernameFragment = candidate.usernameFragment;
  }

  const userId = await currentUserId();
  const { error } = await createClient().from("ldr_room_signals").insert({
    room_id: roomId,
    user_id: userId,
    call_id: callId,
    type: "candidate",
    payload,
  });
  if (error) fail(error, "Kandidat ICE gagal dikirim.");
}

export async function sendSignal(
  roomId: number,
  callId: string,
  type: "offer" | "answer",
  description: RTCSessionDescription | null
): Promise<void> {
  if (!description) throw new LdrError("Deskripsi panggilan tidak tersedia.");

  const userId = await currentUserId();
  const { error } = await createClient().from("ldr_room_signals").insert({
    room_id: roomId,
    user_id: userId,
    call_id: callId,
    type,
    payload: { type: description.type, sdp: description.sdp },
  });
  if (error) fail(error, "Sinyal panggilan gagal dikirim.");
}

export async function readSignals(
  roomId: number,
  callId: string | null,
  after: number
): Promise<LdrSignalResponse> {
  const supabase = createClient();
  const userId = await currentUserId();

  const active = await supabase
    .from("ldr_room_signals")
    .select("call_id")
    .eq("room_id", roomId)
    .eq("type", "offer")
    .order("id", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (active.error) fail(active.error, "Koneksi panggilan terputus. Memeriksa ulang...");
  if (!active.data) return { callId: null, signals: [] };

  const activeCallId = active.data.call_id as string;
  const cursor = callId === activeCallId ? after : 0;

  const { data, error } = await supabase
    .from("ldr_room_signals")
    .select("id, user_id, type, payload")
    .eq("room_id", roomId)
    .eq("call_id", activeCallId)
    .gt("id", cursor)
    .neq("user_id", userId)
    .order("id", { ascending: true })
    .limit(100);
  if (error) fail(error, "Koneksi panggilan terputus. Memeriksa ulang...");

  return {
    callId: activeCallId,
    signals: (data ?? []).map((row) => ({
      id: row.id as number,
      userId: row.user_id as string,
      type: row.type as LdrSignal["type"],
      payload: row.payload as LdrSignal["payload"],
    })),
  };
}
