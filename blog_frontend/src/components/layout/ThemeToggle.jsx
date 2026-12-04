import { LuSun, LuMoon } from "react-icons/lu";
import { useTheme } from "../../context/ThemeContext";

function ThemeToggle() {
  const { isDark, toggleTheme } = useTheme();

  return (
    <button
      type="button"
      onClick={toggleTheme}
      title={isDark ? "Switch to light mode" : "Switch to dark mode"}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      className="flex h-9 w-9 items-center justify-center rounded-full text-slate-600 transition hover:bg-slate-100 hover:text-rose-800 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-amber-300"
    >
      {isDark ? (
        <LuSun className="h-5 w-5 text-amber-300" />
      ) : (
        <LuMoon className="h-5 w-5" />
      )}
    </button>
  );
}

export default ThemeToggle;
