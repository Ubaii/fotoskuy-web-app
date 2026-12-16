import { createClient } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";

export const dynamic = "force-dynamic";

/**
 * Membersihkan room LDR yang sudah kedaluwarsa (24 jam): hapus file foto dari
 * Storage lalu hapus barisnya. Dipanggil terjadwal (Vercel Cron / cron lain)
 * dengan header `Authorization: Bearer <CRON_SECRET>`.
 */
export async function GET(request: NextRequest) {
  const secret = process.env.CRON_SECRET;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;

  if (!secret || !serviceKey || !url) {
    return NextResponse.json(
      { error: "CRON_SECRET / SUPABASE_SERVICE_ROLE_KEY belum dikonfigurasi." },
      { status: 503 }
    );
  }
  if (request.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const admin = createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { data: rooms, error: roomsError } = await admin
    .from("ldr_rooms")
    .select("id")
    .lt("expires_at", new Date().toISOString())
    .limit(200);
  if (roomsError) {
    return NextResponse.json({ error: roomsError.message }, { status: 500 });
  }
  if (!rooms?.length) return NextResponse.json({ rooms: 0, files: 0 });

  const roomIds = rooms.map((room) => room.id as number);
  const { data: photos, error: photosError } = await admin
    .from("ldr_room_photos")
    .select("path")
    .in("room_id", roomIds);
  if (photosError) {
    return NextResponse.json({ error: photosError.message }, { status: 500 });
  }

  const paths = (photos ?? []).map((photo) => photo.path as string);
  for (let i = 0; i < paths.length; i += 100) {
    const { error } = await admin.storage
      .from("ldr-photos")
      .remove(paths.slice(i, i + 100));
    // Jika file gagal dihapus, jangan hapus barisnya (akan dicoba lagi besok).
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const { error: deleteError } = await admin
    .from("ldr_rooms")
    .delete()
    .in("id", roomIds);
  if (deleteError) {
    return NextResponse.json({ error: deleteError.message }, { status: 500 });
  }

  return NextResponse.json({ rooms: roomIds.length, files: paths.length });
}
