import { Link } from "react-router-dom";
import { LuHouse, LuLayoutDashboard } from "react-icons/lu";

function NotFound() {
  return (
    <div className="flex min-h-[70vh] items-center justify-center px-4 py-16">
      <div className="w-full max-w-2xl text-center">
        <p className="font-serif text-8xl font-semibold tracking-tight text-rose-800/20 md:text-9xl dark:text-rose-400/20">
          404
        </p>

        <p className="-mt-4 text-xs font-semibold uppercase tracking-[0.2em] text-rose-800 dark:text-rose-400">
          Page not found
        </p>
        <h1 className="mt-3 font-serif text-4xl font-semibold tracking-tight text-slate-900 dark:text-white">
          This page has wandered off
        </h1>

        <p className="mx-auto mt-4 max-w-md text-lg text-slate-500 dark:text-slate-400">
          The page you're looking for doesn't exist, has been moved, or the URL may be incorrect.
        </p>

        <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-xl bg-rose-800 px-6 py-3 font-semibold text-white shadow-lg shadow-rose-900/20 transition hover:bg-rose-900 dark:bg-rose-600 dark:hover:bg-rose-500"
          >
            <LuHouse size={18} />
            Back to home
          </Link>

          <Link
            to="/dashboard"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-6 py-3 font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <LuLayoutDashboard size={18} />
            Dashboard
          </Link>
        </div>

        <div className="mt-12 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <p className="text-slate-600 dark:text-slate-300">
            <span className="font-semibold text-slate-900 dark:text-white">Need help?</span>{" "}
            Browse the latest articles from the homepage or return to your dashboard.
          </p>
        </div>
      </div>
    </div>
  );
}

export default NotFound;
