"use client";

import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "@/lib/navigation";
import type { PointerEvent as ReactPointerEvent } from "react";
import type { LucideIcon } from "lucide-react";
import {
  Aperture,
  Camera,
  HeartHandshake,
  Home,
  Info,
  ListOrdered,
  UserRound,
} from "lucide-react";
import { routes } from "@/config/routes";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { usePreferences } from "@/features/preferences/hooks/usePreferences";
import type { TranslationKey } from "@/features/preferences/context/preferencesContext";
const fotoskuyLogo = "/assets/logo/fotoskuy.png";
type NavLink = {
  name: string;
  label: TranslationKey;
  path: string;
  icon: LucideIcon;
};

const navLinks: NavLink[] = [
  { name: "Home", label: "nav.home", path: "/", icon: Home },
  { name: "About", label: "nav.about", path: "/about", icon: Info },
  {
    name: "How to Use",
    label: "nav.features",
    path: "/features",
    icon: ListOrdered,
  },
];

const mobileNavLinks: NavLink[] = [
  ...navLinks,
  {
    name: "Foto",
    label: "nav.solo",
    path: routes.quickCamera,
    icon: Aperture,
  },
  {
    name: "Photobooth",
    label: "nav.booth",
    path: "/booth",
    icon: Camera,
  },
  {
    name: "LDR Room",
    label: "nav.ldr",
    path: routes.ldr,
    icon: HeartHandshake,
  },
];

function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { status, logout } = useAuth();
  const { t } = usePreferences();
  const isAuthPage =
    location.pathname === routes.login ||
    location.pathname === routes.register;
  const swipeRef = useRef<{
    pointerId: number;
    path: string | null;
    trackLeft: number;
    trackWidth: number;
  } | null>(null);
  const mobileTrackRef = useRef<HTMLDivElement>(null);
  const suppressClickRef = useRef(false);
  const [dragPath, setDragPath] = useState<string | null>(null);
  const [dragOffset, setDragOffset] = useState<number | null>(null);
  const [isDesktopCollapsed, setIsDesktopCollapsed] = useState(false);

  useEffect(() => {
    let previousScrollY = window.scrollY;
    if (previousScrollY > 80) setIsDesktopCollapsed(true);

    const handleScroll = () => {
      const currentScrollY = Math.max(0, window.scrollY);

      if (currentScrollY <= 24) {
        setIsDesktopCollapsed(false);
      } else if (currentScrollY > previousScrollY + 2) {
        setIsDesktopCollapsed(true);
      } else if (currentScrollY < previousScrollY - 2) {
        setIsDesktopCollapsed(false);
      }

      previousScrollY = currentScrollY;
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const isLinkActive = (path: string) =>
    path === "/"
      ? location.pathname === "/"
      : location.pathname.startsWith(path);
  const selectedMobilePath =
    dragPath ?? mobileNavLinks.find((link) => isLinkActive(link.path))?.path;
  const selectedMobileIndex = mobileNavLinks.findIndex(
    (link) => link.path === selectedMobilePath
  );
  const handleLogout = async () => {
    if (!(await logout())) {
      navigate(routes.login);
    }
  };

  if (
    location.pathname === routes.camera ||
    location.pathname === routes.quickCamera ||
    location.pathname === routes.preview
  ) {
    return null;
  }

  return (
    <>
      {/* ========================================
          DESKTOP & TABLET NAVBAR
      ======================================== */}

      <nav
        aria-label={t("nav.main")}
        className={`
          hidden md:flex
          fixed top-5 left-[calc(50%-7rem)] -translate-x-1/2 z-[9999]
          items-center justify-center
          rounded-full
          border-2 border-[#171717]
          bg-[#fffdf9]/95 backdrop-blur-2xl
          shadow-[5px_5px_0_#171717]
          overflow-hidden
          transition-[width,height,padding,background-color,box-shadow] duration-500
          ${
            isDesktopCollapsed
              ? "h-20 w-20 px-0 py-0"
              : "w-[calc(100%-19rem)] max-w-5xl px-6 py-3"
          }
        `}
      >
        <div
          className={`relative flex w-full items-center justify-between ${
            isDesktopCollapsed ? "h-full" : ""
          }`}
        >

          {/* LOGO */}

          <Link
            to="/"
            aria-label={t("nav.homeLabel")}
            className="
              absolute left-1/2 top-1/2 z-10
              flex -translate-x-1/2 -translate-y-1/2
              items-center justify-center
              transition-[width,height,transform] duration-500 active:scale-95
            "
          >
            <img
              src={fotoskuyLogo}
              alt="Fotoskuy"
              className={`object-contain transition-[width,height,transform] duration-500 hover:scale-[1.02] ${
                isDesktopCollapsed ? "h-14 w-14" : "h-24 w-24"
              }`}
            />
          </Link>

          {/* DESKTOP MENU */}

          <div
            aria-hidden={isDesktopCollapsed}
            inert={isDesktopCollapsed}
            className={`flex items-center gap-7 overflow-hidden whitespace-nowrap transition-[max-width,opacity,transform] duration-300 ${
              isDesktopCollapsed
                ? "pointer-events-none max-w-0 scale-90 opacity-0"
                : "max-w-[500px] opacity-100"
            }`}
          >
            {navLinks.map((link) => {
              const isActive = isLinkActive(link.path);

              return (
                <Link
                  key={link.name}
                  to={link.path}
                  aria-current={isActive ? "page" : undefined}
                  className={`
                    relative py-2
                    text-sm font-medium
                    transition-[color,transform] duration-200
                    active:scale-95
                    ${
                      isActive
                      ? "text-[#242424] animate-nav-lift"
                        : "text-[#242424]/60 hover:text-[#9D7B5F]"
                    }

                    after:absolute after:bottom-0 after:left-0
                    after:h-[2px] after:rounded-full
                    after:bg-[#e53946]
                    after:transition-[width]
                    after:duration-500
                    after:ease-[cubic-bezier(0.22,1,0.36,1)]
                    after:content-['']
                    ${isActive ? "after:w-full" : "after:w-0"}
                  `}
                >
                  {t(link.label)}
                </Link>
              );
            })}
          </div>

          {/* PHOTO MODES */}

          <div
            aria-hidden={isDesktopCollapsed}
            inert={isDesktopCollapsed}
            className={`flex items-center gap-2 p-0.5 overflow-hidden whitespace-nowrap transition-[max-width,padding,opacity,transform] duration-300 ${
              isDesktopCollapsed
                ? "pointer-events-none max-w-0 px-0 py-0 opacity-0"
                : "max-w-[460px] opacity-100"
            }`}
          >
            <Link
              to={routes.quickCamera}
              className="flex items-center justify-center gap-2 overflow-hidden whitespace-nowrap rounded-full bg-[#242424] px-3.5 py-2.5 text-sm font-semibold text-white transition-colors duration-300 hover:bg-[#9D7B5F]"
            >
              <Aperture size={16} />
              <span className="hidden lg:inline">{t("nav.solo")}</span>
            </Link>
            <Link
              to={routes.booth}
              className="flex items-center justify-center gap-1.5 overflow-hidden whitespace-nowrap rounded-full border-2 border-[#171717] bg-[#F8DDE0] px-3 py-2 text-sm font-bold text-[#9D3039] shadow-[2px_2px_0_#171717] transition hover:-translate-y-0.5 hover:bg-[#F3C9CE]"
            >
              <Camera size={16} />
              <span className="hidden lg:inline">{t("nav.booth")}</span>
            </Link>
            <Link
              to={routes.ldr}
              aria-label={t("nav.ldr")}
              className="flex items-center justify-center gap-1.5 overflow-hidden whitespace-nowrap rounded-full border-2 border-[#171717] bg-[#E53946] px-3 py-2 text-sm font-bold text-white shadow-[2px_2px_0_#171717] transition hover:-translate-y-0.5 hover:bg-[#C92F3B]"
            >
              <HeartHandshake size={16} />
              <span className="hidden lg:inline">{t("nav.ldr")}</span>
            </Link>
          </div>
        </div>
      </nav>

      <div
        role="group"
        aria-label={t("nav.account")}
        className="fixed right-4 top-[max(1rem,env(safe-area-inset-top))] z-[10000] flex items-center gap-2 sm:right-6"
      >
        {status === "authenticated" ? (
          <>
            <Link
              to={routes.profile}
              aria-label={t("nav.profile")}
              title={t("nav.profile")}
              className="inline-flex items-center gap-2 rounded-full border-2 border-[#171717] bg-[#E53946] px-3 py-2.5 text-sm font-semibold text-white shadow-[3px_3px_0_#171717] transition hover:bg-[#C92F3B] sm:px-4"
            >
              <UserRound size={17} />
              <span className="hidden sm:inline">{t("nav.profile")}</span>
            </Link>
            <button
              type="button"
              onClick={() => void handleLogout()}
              className="rounded-full border-2 border-[#171717] bg-[#fffdf9]/95 px-3.5 py-2.5 text-sm font-semibold shadow-[3px_3px_0_#171717] backdrop-blur-xl sm:px-4"
            >
              {t("nav.logout")}
            </button>
          </>
        ) : (
          <>
            <Link
              to={routes.login}
              aria-label={t("nav.login")}
              className="rounded-full border-2 border-[#171717] bg-[#fffdf9]/95 px-3.5 py-2.5 text-sm font-semibold shadow-[3px_3px_0_#171717] backdrop-blur-xl transition hover:bg-[#F8DDE0] sm:px-4"
            >
              {t("nav.login")}
            </Link>
            <Link
              to={routes.register}
              aria-label={t("nav.register")}
              className="rounded-full border-2 border-[#171717] bg-[#242424] px-3.5 py-2.5 text-sm font-semibold text-white shadow-[3px_3px_0_#171717] transition hover:bg-[#9D3039] sm:px-4"
            >
              {t("nav.register")}
            </Link>
            <Link
              to={routes.profile}
              aria-label={t("nav.profile")}
              title={t("nav.profile")}
              className="grid h-11 w-11 shrink-0 place-items-center rounded-full border-2 border-[#171717] bg-[#E53946] text-white shadow-[3px_3px_0_#171717] transition hover:-translate-y-0.5 hover:bg-[#C92F3B]"
            >
              <UserRound size={18} />
            </Link>
          </>
        )}
      </div>

      {/* ========================================
          MOBILE NAVBAR
      ======================================== */}

      <nav
        aria-label={t("nav.mobile")}
        className={`
          w-[88vw] max-w-[420px] -translate-x-1/2 items-center
          rounded-full
          border-2 border-[#171717]
          bg-[#fffdf9]/95 backdrop-blur-2xl
          px-2 py-2
          shadow-[5px_5px_0_#171717]
          transition-[background-color,box-shadow] duration-300
          md:hidden
          ${isAuthPage ? "hidden" : "fixed left-1/2 z-[9999] flex"}
        `}
        onPointerDown={(event: ReactPointerEvent<HTMLElement>) => {
          if (!event.isPrimary) return;
          const track = mobileTrackRef.current;
          if (!track) return;
          const bounds = track.getBoundingClientRect();
          const target = event.target instanceof Element
            ? event.target.closest<HTMLElement>("[data-nav-path]")
            : null;
          const path = target?.dataset.navPath ?? null;
          swipeRef.current = {
            pointerId: event.pointerId,
            path,
            trackLeft: bounds.left,
            trackWidth: bounds.width,
          };
          const activeIndex = Math.max(
            0,
            mobileNavLinks.findIndex((link) => link.path === path)
          );
          setDragPath(path);
          setDragOffset(
            activeIndex * (bounds.width / mobileNavLinks.length)
          );
          event.currentTarget.setPointerCapture(event.pointerId);
        }}
        onPointerMove={(event: ReactPointerEvent<HTMLElement>) => {
          const swipe = swipeRef.current;
          if (!swipe || swipe.pointerId !== event.pointerId) return;
          const itemWidth = swipe.trackWidth / mobileNavLinks.length;
          const position = Math.min(
            swipe.trackWidth - itemWidth,
            Math.max(0, event.clientX - swipe.trackLeft - itemWidth / 2)
          );
          const hoveredIndex = Math.min(
            mobileNavLinks.length - 1,
            Math.floor((event.clientX - swipe.trackLeft) / itemWidth)
          );
          const path = mobileNavLinks[Math.max(0, hoveredIndex)].path;
          setDragOffset(position);
          if (swipe.path !== path) {
            swipe.path = path;
            setDragPath(path);
          }
        }}
        onPointerUp={(event: ReactPointerEvent<HTMLElement>) => {
          const swipe = swipeRef.current;
          if (!swipe || swipe.pointerId !== event.pointerId) return;
          const target = document
            .elementFromPoint(event.clientX, event.clientY)
            ?.closest<HTMLElement>("[data-nav-path]");
          const path = target?.dataset.navPath ?? swipe.path;
          swipeRef.current = null;
          if (event.currentTarget.hasPointerCapture(event.pointerId)) {
            event.currentTarget.releasePointerCapture(event.pointerId);
          }
          suppressClickRef.current = true;
          if (path && mobileNavLinks.some((link) => link.path === path)) {
            window.setTimeout(() => {
              navigate(path);
              setDragPath(null);
              setDragOffset(null);
              suppressClickRef.current = false;
            }, 0);
          } else {
            setDragPath(null);
            setDragOffset(null);
            suppressClickRef.current = false;
          }
        }}
        onPointerCancel={() => {
          swipeRef.current = null;
          suppressClickRef.current = false;
          setDragPath(null);
          setDragOffset(null);
        }}
        onClickCapture={(event) => {
          if (!suppressClickRef.current) return;
          suppressClickRef.current = false;
          event.preventDefault();
          event.stopPropagation();
        }}
        style={{
          bottom: "max(1.25rem, env(safe-area-inset-bottom))",
        }}
      >
        {/* MOBILE MENU ICONS */}

        <div
          ref={mobileTrackRef}
          className="relative flex w-full items-center touch-pan-y"
        >
          <span
            aria-hidden="true"
            className={`pointer-events-none absolute inset-y-0 left-0 rounded-full bg-[#242424] shadow-[3px_3px_0_#171717] ${
              dragOffset === null
                ? "transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
                : "transition-none"
            }`}
            style={{
              width: `${100 / mobileNavLinks.length}%`,
              transform:
                dragOffset === null
                  ? `translateX(${Math.max(0, selectedMobileIndex) * 100}%)`
                  : `translate3d(${dragOffset}px, 0, 0)`,
            }}
          />
          {mobileNavLinks.map(({ name, label, path, icon: Icon }) => {
            const isActive = isLinkActive(path);
            const isHighlighted = dragPath
              ? dragPath === path
              : isActive;

            return (
              <Link
                key={name}
                to={path}
                aria-label={t(label)}
                title={t(label)}
                aria-current={isActive ? "page" : undefined}
                data-nav-path={path}
                className={`
                  relative z-10 flex h-14 flex-1 flex-col items-center justify-center gap-1
                  rounded-full
                  transition-[color,transform] duration-200
                  active:scale-90 active:-rotate-3
                  ${
                    isHighlighted
                      ? "text-white animate-nav-lift"
                      : "text-[#242424]/55 hover:text-[#9D7B5F]"
                  }
                `}
              >
                <Icon
                  size={21}
                  strokeWidth={isHighlighted ? 2.2 : 1.8}
                />
                <span className="text-[8px] font-semibold leading-none">
                  {t(label)}
                </span>
              </Link>
            );
          })}
        </div>

      </nav>
    </>
  );
}

export default Navbar;
