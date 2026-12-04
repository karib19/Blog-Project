import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
  LuArchive,
  LuBookmark,
  LuLayoutDashboard,
  LuLogOut,
  LuMenu,
  LuPenLine,
  LuUser,
  LuX,
} from "react-icons/lu";
import { useAuth } from "../../context/AuthContext";
import NotificationBell from "./NotificationBell";
import ThemeToggle from "./ThemeToggle";

function Navbar() {
  const { isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setMenuOpen(false);
    navigate("/login");
  };

  const closeMenu = () => {
    setMenuOpen(false);
  };

  const linkClass = ({ isActive }) =>
    `relative py-1 text-sm font-medium tracking-wide transition-colors duration-200 ${
      isActive
        ? "text-rose-800 dark:text-rose-400 after:absolute after:inset-x-0 after:-bottom-1 after:h-0.5 after:rounded-full after:bg-rose-800 dark:after:bg-rose-400"
        : "text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
    }`;

  const mobileLinkClass = ({ isActive }) =>
    `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors duration-200 ${
      isActive
        ? "bg-rose-50 text-rose-800 dark:bg-rose-950/50 dark:text-rose-400"
        : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800/70 dark:hover:text-white"
    }`;

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/85 backdrop-blur-md dark:border-slate-800/80 dark:bg-slate-950/85">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between gap-4">
          {/* ================= Logo ================= */}
          <NavLink
            to="/"
            onClick={closeMenu}
            className="flex items-baseline gap-0.5 group"
          >
            <span
              className="text-[23px] font-bold italic tracking-tight text-slate-900 dark:text-white transition-colors"
              style={{ fontFamily: "var(--font-serif)" }}
            >
              Blog
            </span>
            <span className="text-[23px] font-bold tracking-tight text-rose-800 dark:text-rose-400">
              Sphere
            </span>
          </NavLink>

          {/* ================= Desktop Nav Links ================= */}
          <nav className="hidden items-center gap-7 md:flex">
            <NavLink to="/" className={linkClass}>
              Home
            </NavLink>
            <NavLink to="/archive" className={linkClass}>
              Archive
            </NavLink>
            {isAuthenticated && (
              <>
                <NavLink to="/dashboard" className={linkClass}>
                  Dashboard
                </NavLink>
                <NavLink to="/my-bookmarks" className={linkClass}>
                  Bookmarks
                </NavLink>
                <NavLink to="/profile" className={linkClass}>
                  Profile
                </NavLink>
              </>
            )}
          </nav>

          {/* ================= Right Side Actions ================= */}
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1 pr-1 md:border-r md:border-slate-200 md:pr-3 dark:md:border-slate-800">
              <ThemeToggle />
              {isAuthenticated && <NotificationBell />}
            </div>

            <div className="hidden items-center gap-2.5 md:flex md:pl-1">
              {isAuthenticated ? (
                <>
                  <NavLink
                    to="/create-post"
                    className="inline-flex items-center gap-1.5 rounded-full bg-rose-800 px-4 py-2 text-sm font-medium text-white shadow-sm transition-all duration-200 hover:bg-rose-900 active:scale-95 dark:bg-rose-600 dark:hover:bg-rose-500"
                  >
                    <LuPenLine className="h-4 w-4" />
                    <span>Write</span>
                  </NavLink>

                  <button
                    type="button"
                    onClick={handleLogout}
                    title="Logout"
                    className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 transition-all duration-200 hover:border-slate-300 hover:bg-slate-50 active:scale-95 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
                  >
                    <LuLogOut className="h-4 w-4" />
                    <span>Logout</span>
                  </button>
                </>
              ) : (
                <>
                  <NavLink
                    to="/login"
                    className="rounded-full px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    Sign in
                  </NavLink>

                  <NavLink
                    to="/register"
                    className="rounded-full bg-rose-800 px-4 py-2 text-sm font-medium text-white shadow-sm transition-all duration-200 hover:bg-rose-900 active:scale-95 dark:bg-rose-600 dark:hover:bg-rose-500"
                  >
                    Get Started
                  </NavLink>
                </>
              )}
            </div>

            {/* ================= Mobile Menu Button ================= */}
            <div className="md:hidden">
              <button
                type="button"
                onClick={() => setMenuOpen((prev) => !prev)}
                className="flex h-10 w-10 items-center justify-center rounded-full text-slate-700 transition duration-200 hover:bg-slate-100 active:scale-95 dark:text-slate-300 dark:hover:bg-slate-800"
                aria-label={menuOpen ? "Close menu" : "Open menu"}
                aria-expanded={menuOpen}
              >
                {menuOpen ? (
                  <LuX className="h-5 w-5" />
                ) : (
                  <LuMenu className="h-5 w-5" />
                )}
              </button>
            </div>
          </div>
        </div>

        {/* ================= Mobile Menu ================= */}
        {menuOpen && (
          <nav className="border-t border-slate-100 py-4 md:hidden dark:border-slate-800">
            <div className="flex flex-col gap-1">
              <NavLink to="/" className={mobileLinkClass} onClick={closeMenu}>
                <span>Home</span>
              </NavLink>

              <NavLink
                to="/archive"
                className={mobileLinkClass}
                onClick={closeMenu}
              >
                <LuArchive className="h-4 w-4" />
                <span>Archive</span>
              </NavLink>

              {isAuthenticated ? (
                <>
                  <NavLink
                    to="/create-post"
                    className={mobileLinkClass}
                    onClick={closeMenu}
                  >
                    <LuPenLine className="h-4 w-4" />
                    <span>Write a Story</span>
                  </NavLink>

                  <NavLink
                    to="/dashboard"
                    className={mobileLinkClass}
                    onClick={closeMenu}
                  >
                    <LuLayoutDashboard className="h-4 w-4" />
                    <span>Dashboard</span>
                  </NavLink>

                  <NavLink
                    to="/my-bookmarks"
                    className={mobileLinkClass}
                    onClick={closeMenu}
                  >
                    <LuBookmark className="h-4 w-4" />
                    <span>Bookmarks</span>
                  </NavLink>

                  <NavLink
                    to="/profile"
                    className={mobileLinkClass}
                    onClick={closeMenu}
                  >
                    <LuUser className="h-4 w-4" />
                    <span>Profile</span>
                  </NavLink>

                  <button
                    type="button"
                    onClick={handleLogout}
                    className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-3.5 py-2.5 text-sm font-medium text-white transition duration-200 hover:bg-rose-800 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-rose-700"
                  >
                    <LuLogOut className="h-4 w-4" />
                    <span>Logout</span>
                  </button>
                </>
              ) : (
                <div className="mt-2 grid grid-cols-2 gap-2">
                  <NavLink
                    to="/login"
                    className="rounded-xl border border-slate-200 px-3 py-2.5 text-center text-sm font-medium text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                    onClick={closeMenu}
                  >
                    Sign in
                  </NavLink>

                  <NavLink
                    to="/register"
                    className="rounded-xl bg-rose-800 px-3 py-2.5 text-center text-sm font-medium text-white transition hover:bg-rose-900 dark:bg-rose-600 dark:hover:bg-rose-500"
                    onClick={closeMenu}
                  >
                    Get Started
                  </NavLink>
                </div>
              )}
            </div>
          </nav>
        )}
      </div>
    </header>
  );
}

export default Navbar;
