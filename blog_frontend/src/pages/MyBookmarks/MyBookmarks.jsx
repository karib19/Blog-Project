import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { LuBookmark, LuUser, LuArrowRight, LuNewspaper } from "react-icons/lu";
import api from "../../api/axios";

function MyBookmarks() {
  const [bookmarks, setBookmarks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadBookmarks = async () => {
      try {
        const response = await api.get("my-bookmarks/");

        setBookmarks(response.data.results || response.data);
      } catch (error) {
        console.error(error.response?.data);
      } finally {
        setLoading(false);
      }
    };
    loadBookmarks();
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="text-center">
          <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-rose-800 border-t-transparent dark:border-rose-400" />
          <p className="mt-4 text-slate-600 dark:text-slate-400">Loading bookmarks...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      {/* Header */}
      <section className="relative overflow-hidden rounded-3xl bg-slate-900 p-8 text-white shadow-xl shadow-slate-900/10 sm:p-10 dark:ring-1 dark:ring-slate-800">
        <div className="pointer-events-none absolute -top-24 -right-16 h-72 w-72 rounded-full bg-rose-700/40 blur-3xl" />
        <div className="relative flex items-start gap-5">
          <span className="hidden h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white/10 text-rose-200 sm:flex">
            <LuBookmark size={26} />
          </span>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-rose-300">
              Reading list
            </p>
            <h1 className="mt-2 font-serif text-3xl font-semibold tracking-tight sm:text-4xl">
              My Bookmarks
            </h1>
            <p className="mt-3 text-slate-300">Your saved articles in one place.</p>
          </div>
        </div>
      </section>

      {bookmarks.length === 0 ? (
        <div className="mt-10 rounded-3xl border border-dashed border-slate-300 bg-white p-12 text-center dark:border-slate-700 dark:bg-slate-900">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 text-rose-800 dark:bg-rose-950/40 dark:text-rose-400">
            <LuBookmark size={26} />
          </span>
          <h2 className="mt-5 font-serif text-2xl font-semibold text-slate-900 dark:text-white">
            No bookmarks yet
          </h2>
          <p className="mt-2 text-slate-500 dark:text-slate-400">
            Start saving your favorite articles and they'll appear here.
          </p>
          <Link
            to="/"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-rose-800 px-6 py-3 font-semibold text-white transition hover:bg-rose-900 dark:bg-rose-600 dark:hover:bg-rose-500"
          >
            Explore posts
            <LuArrowRight size={18} />
          </Link>
        </div>
      ) : (
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {bookmarks.map((bookmark) => (
            <article
              key={bookmark.id}
              className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-slate-900/5 dark:border-slate-800 dark:bg-slate-900 dark:hover:shadow-none"
            >
              <div className="relative aspect-[16/10] overflow-hidden bg-slate-100 dark:bg-slate-800">
                {bookmark.post.featured_image ? (
                  <img
                    src={bookmark.post.featured_image}
                    alt={bookmark.post.title}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-linear-to-br from-rose-100 to-slate-200 text-rose-800/60 dark:from-slate-800 dark:to-slate-700 dark:text-rose-400/60">
                    <LuNewspaper size={40} />
                  </div>
                )}
              </div>

              <div className="flex flex-1 flex-col p-6">
                {bookmark.post.category && (
                  <span className="self-start rounded-full bg-rose-50 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-rose-800 dark:bg-rose-950/40 dark:text-rose-400">
                    {bookmark.post.category.name}
                  </span>
                )}

                <h2 className="mt-3 line-clamp-2 font-serif text-xl font-semibold leading-snug text-slate-900 dark:text-white">
                  {bookmark.post.title}
                </h2>

                <p className="mt-auto flex items-center gap-1.5 pt-5 text-sm text-slate-500 dark:text-slate-400">
                  <LuUser size={14} />
                  {bookmark.post.author.username}
                </p>

                <Link
                  to={`/posts/${bookmark.post.slug}`}
                  className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-rose-800 py-3 font-semibold text-white transition hover:bg-rose-900 dark:bg-rose-600 dark:hover:bg-rose-500"
                >
                  Read article
                  <LuArrowRight size={16} />
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

export default MyBookmarks;
