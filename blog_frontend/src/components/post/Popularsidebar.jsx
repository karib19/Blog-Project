import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { LuEye, LuTrendingUp } from "react-icons/lu";
import api from "../../api/axios";

function PopularSidebar({ excludeSlug }) {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const params = excludeSlug ? `?exclude=${excludeSlug}` : "";

    api
      .get(`posts/popular/${params}`)
      .then((response) => {
        setPosts(response.data.results || response.data);
      })
      .catch((error) => {
        console.error(error.response?.data);
      })
      .finally(() => {
        setLoading(false);
      });
  }, [excludeSlug]);

  if (loading) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 dark:bg-slate-900 dark:border-slate-800">
        <div className="space-y-4 animate-pulse">
          {[1, 2, 3].map((i) => (
            <div key={i} className="flex gap-3">
              <div className="w-8 h-8 rounded-full bg-slate-200 dark:bg-slate-800 shrink-0" />
              <div className="flex-1 space-y-2">
                <div className="h-3 bg-slate-200 rounded dark:bg-slate-800" />
                <div className="h-3 bg-slate-200 rounded w-2/3 dark:bg-slate-800" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (posts.length === 0) return null;

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs dark:bg-slate-900 dark:border-slate-800">
      <div className="flex items-center gap-2 mb-5">
        <LuTrendingUp className="h-5 w-5 text-rose-800 dark:text-rose-400" />
        <h3
          className="text-lg font-semibold text-slate-900 dark:text-white"
          style={{ fontFamily: "var(--font-serif, serif)" }}
        >
          Most Popular
        </h3>
      </div>

      <div className="space-y-4">
        {posts.map((post, index) => (
          <Link
            key={post.slug}
            to={`/posts/${post.slug}`}
            className="flex gap-3.5 group"
          >
            <span
              className="w-7 h-7 rounded-lg bg-rose-50 text-rose-800 flex items-center justify-center text-xs font-bold shrink-0 group-hover:bg-rose-800 group-hover:text-white transition-colors dark:bg-rose-950/50 dark:text-rose-400 dark:group-hover:bg-rose-600 dark:group-hover:text-white"
              style={{ fontFamily: "var(--font-mono, monospace)" }}
            >
              {String(index + 1).padStart(2, "0")}
            </span>

            <div className="min-w-0">
              <p className="text-sm font-medium text-slate-800 leading-snug line-clamp-2 group-hover:text-rose-800 transition-colors dark:text-slate-200 dark:group-hover:text-rose-400">
                {post.title}
              </p>

              <p className="flex items-center gap-1 text-xs text-slate-400 mt-1 dark:text-slate-500">
                <LuEye className="h-3 w-3" />
                <span>{post.views} views</span>
              </p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

export default PopularSidebar;
