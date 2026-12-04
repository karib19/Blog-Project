import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { LuBookmark, LuClock, LuEye, LuHeart, LuArrowRight } from "react-icons/lu";
import api from "../../api/axios";

function PostCard({ post }) {
  const navigate = useNavigate();
  const location = useLocation();

  const [liked, setLiked] = useState(post.is_liked);
  const [likesCount, setLikesCount] = useState(post.likes_count);

  const [bookmarked, setBookmarked] = useState(post.is_bookmarked);
  const [bookmarksCount, setBookmarksCount] = useState(post.bookmarks_count);

  const requireLogin = () =>
    navigate("/login", { state: { from: location.pathname } });

  // =========================
  // LIKE
  // =========================
  const handleLike = async () => {
    try {
      await api.post(`posts/${post.slug}/like/`);
      setLiked((prev) => !prev);
      setLikesCount((prev) => (liked ? prev - 1 : prev + 1));
    } catch (error) {
      if (error.response?.status === 401) return requireLogin();
      console.error(error.response?.data || error);
    }
  };

  // =========================
  // BOOKMARK
  // =========================
  const handleBookmark = async () => {
    try {
      await api.post(`posts/${post.slug}/bookmark/`);
      setBookmarked((prev) => !prev);
      setBookmarksCount((prev) => (bookmarked ? prev - 1 : prev + 1));
    } catch (error) {
      if (error.response?.status === 401) return requireLogin();
      console.error(error.response?.data || error);
    }
  };

  const date = post.created_at
    ? new Date(post.created_at).toLocaleDateString(undefined, {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : "";

  const actionBase =
    "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-700";

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white transition-all duration-300 hover:-translate-y-1 hover:border-slate-300 hover:shadow-xl hover:shadow-slate-900/5 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700 dark:hover:shadow-black/30">
      {/* ================= Image ================= */}
      <Link
        to={`/posts/${post.slug}`}
        tabIndex={-1}
        aria-hidden="true"
        className="relative block aspect-16/10 overflow-hidden bg-slate-100 dark:bg-slate-800"
      >
        {post.featured_image ? (
          <img
            src={post.featured_image}
            alt=""
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center font-serif text-3xl italic text-slate-300 dark:text-slate-600">
            {post.title?.charAt(0) || "B"}
          </div>
        )}

        {post.is_featured && (
          <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-xs font-semibold text-rose-800 shadow-sm backdrop-blur dark:bg-slate-950/90 dark:text-rose-400">
            ★ Featured
          </span>
        )}
      </Link>

      {/* ================= Content ================= */}
      <div className="flex flex-1 flex-col p-5 sm:p-6">
        {/* Category + Date */}
        <div className="mb-3 flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
          <span className="font-semibold uppercase tracking-wider text-rose-800 dark:text-rose-400">
            {post.category?.name || "General"}
          </span>
          <span aria-hidden="true" className="h-1 w-1 rounded-full bg-slate-300 dark:bg-slate-600" />
          <time dateTime={post.created_at}>{date}</time>
        </div>

        {/* Title */}
        <h2 className="mb-2.5 font-serif text-xl font-semibold leading-snug text-slate-900 dark:text-white sm:text-[22px]">
          <Link
            to={`/posts/${post.slug}`}
            className="transition-colors duration-200 hover:text-rose-800 dark:hover:text-rose-400"
          >
            {post.title}
          </Link>
        </h2>

        {/* Excerpt */}
        {post.excerpt && (
          <p className="mb-4 line-clamp-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            {post.excerpt}
          </p>
        )}

        {/* Tags */}
        {post.tags?.length > 0 && (
          <div className="mb-5 flex flex-wrap gap-1.5">
            {post.tags.slice(0, 3).map((tag) => (
              <span
                key={tag.id}
                className="rounded-md bg-slate-100 px-2 py-0.5 text-xs text-slate-600 dark:bg-slate-800 dark:text-slate-400"
              >
                #{tag.name}
              </span>
            ))}
          </div>
        )}

        {/* Footer: author + meta */}
        <div className="mt-auto flex items-center justify-between gap-3 border-t border-slate-100 pt-4 dark:border-slate-800">
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-slate-800 dark:text-slate-200">
              {post.author?.username || "Unknown"}
            </p>
            <p className="mt-0.5 flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
              <span className="inline-flex items-center gap-1">
                <LuClock className="h-3.5 w-3.5" aria-hidden="true" />
                {post.reading_time || 1} min
              </span>
              <span className="inline-flex items-center gap-1">
                <LuEye className="h-3.5 w-3.5" aria-hidden="true" />
                {post.views || 0}
              </span>
            </p>
          </div>

          <Link
            to={`/posts/${post.slug}`}
            aria-label={`Read ${post.title}`}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-900 text-white transition-all duration-200 group-hover:bg-rose-800 group-hover:translate-x-0.5 dark:bg-white dark:text-slate-900 dark:group-hover:bg-rose-400"
          >
            <LuArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        {/* Like + Bookmark */}
        <div className="mt-3 flex items-center gap-1 -ml-1.5">
          <button
            type="button"
            onClick={handleLike}
            aria-pressed={liked}
            aria-label={liked ? "Unlike post" : "Like post"}
            className={`${actionBase} ${
              liked
                ? "text-rose-700 dark:text-rose-400"
                : "text-slate-500 hover:bg-rose-50 hover:text-rose-700 dark:text-slate-400 dark:hover:bg-rose-950/40 dark:hover:text-rose-400"
            }`}
          >
            <LuHeart className={`h-4 w-4 ${liked ? "fill-current" : ""}`} aria-hidden="true" />
            <span className="tabular-nums">{likesCount}</span>
          </button>

          <button
            type="button"
            onClick={handleBookmark}
            aria-pressed={bookmarked}
            aria-label={bookmarked ? "Remove bookmark" : "Bookmark post"}
            className={`${actionBase} ${
              bookmarked
                ? "text-slate-900 dark:text-white"
                : "text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
            }`}
          >
            <LuBookmark className={`h-4 w-4 ${bookmarked ? "fill-current" : ""}`} aria-hidden="true" />
            <span className="tabular-nums">{bookmarksCount}</span>
          </button>
        </div>
      </div>
    </article>
  );
}

export default PostCard;
