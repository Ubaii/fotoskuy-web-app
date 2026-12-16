"use client";

import NextLink from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type { ComponentProps } from "react";
import { useCallback, useMemo } from "react";

/**
 * Lapisan kompatibilitas tipis di atas Next.js App Router.
 *
 * Halaman photobooth (Booth -> Camera -> Preview) mengoper data lewat
 * `location.state` ala React Router. Next.js tidak punya padanannya, jadi state
 * kecil itu disimpan di memori modul dan dibaca lagi lewat `useLocation().state`.
 * Kalau halaman di-refresh, state pulih dari IndexedDB lewat `SessionRestore`
 * (lihat utils/sessionPersistence.ts).
 */

type NavigationState = { path: string; state: unknown } | null;

let navigationState: NavigationState = null;

function pathOf(target: string): string {
  const origin =
    typeof window === "undefined" ? "http://localhost" : window.location.origin;
  return new URL(target, origin).pathname;
}

export function setNavigationState(to: string, state?: unknown): void {
  navigationState = state === undefined ? null : { path: pathOf(to), state };
}

export function useLocation() {
  const pathname = usePathname() ?? "/";
  const state =
    navigationState && navigationState.path === pathname
      ? navigationState.state
      : null;

  return useMemo(() => ({ pathname, state }), [pathname, state]);
}

interface NavigateOptions {
  state?: unknown;
  replace?: boolean;
}

export function useNavigate() {
  const router = useRouter();

  return useCallback(
    (to: string, options: NavigateOptions = {}) => {
      setNavigationState(to, options.state);
      if (options.replace) router.replace(to);
      else router.push(to);
    },
    [router]
  );
}

type LinkProps = Omit<ComponentProps<typeof NextLink>, "href"> & {
  to: string;
  state?: unknown;
};

export function Link({ to, state, onClick, ...props }: LinkProps) {
  return (
    <NextLink
      {...props}
      href={to}
      onClick={(event) => {
        setNavigationState(to, state);
        onClick?.(event);
      }}
    />
  );
}
