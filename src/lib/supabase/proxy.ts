import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import {
  isSupabaseConfigured,
  supabasePublishableKey,
  supabaseUrl,
} from "./env";

/** Route yang wajib login (sama seperti middleware `auth` di Laravel). */
const protectedPrefixes = ["/camera", "/preview", "/ldr", "/settings"];
/** Route yang tidak berguna untuk user yang sudah login. */
const guestOnlyPaths = ["/login", "/register", "/forgot-password"];

const matches = (pathname: string, prefix: string) =>
  pathname === prefix || pathname.startsWith(`${prefix}/`);

/**
 * Me-refresh sesi Supabase di setiap request, lalu menerapkan aturan akses:
 * - halaman privat → /login?next=<tujuan> jika belum login
 * - /login & /register → beranda jika sudah login
 */
export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({ request });

  if (!isSupabaseConfigured) {
    // Tanpa konfigurasi, halaman privat tidak bisa dipakai — arahkan ke login
    // supaya pesan "belum dikonfigurasi" tampil, bukan error mentah.
    const { pathname } = request.nextUrl;
    if (protectedPrefixes.some((p) => matches(pathname, p))) {
      const url = request.nextUrl.clone();
      url.pathname = "/login";
      url.search = "";
      return NextResponse.redirect(url);
    }
    return response;
  }

  const supabase = createServerClient(supabaseUrl, supabasePublishableKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) =>
          request.cookies.set(name, value)
        );
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options)
        );
      },
    },
  });

  // Jangan taruh kode lain di antara createServerClient dan getUser().
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { pathname, search } = request.nextUrl;

  if (!user && protectedPrefixes.some((p) => matches(pathname, p))) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.search = "";
    url.searchParams.set("next", `${pathname}${search}`);
    const redirect = NextResponse.redirect(url);
    response.cookies.getAll().forEach((c) => redirect.cookies.set(c));
    return redirect;
  }

  if (user && guestOnlyPaths.some((p) => matches(pathname, p))) {
    const url = request.nextUrl.clone();
    url.pathname = "/";
    url.search = "";
    const redirect = NextResponse.redirect(url);
    response.cookies.getAll().forEach((c) => redirect.cookies.set(c));
    return redirect;
  }

  return response;
}
