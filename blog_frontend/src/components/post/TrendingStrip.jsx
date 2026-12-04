import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { LuEye, LuFlame, LuNewspaper } from "react-icons/lu";
import api from "../../api/axios";

function TrendingStrip() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("posts/trending/?days=7")
      .then((response) => {
        setPosts(response.data.results || response.data);
      })
      .catch((error) => {
        console.error(error.response?.data);
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  if (loading || posts.length === 0) return null;

  return (
    <section>
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-400">
            <LuFlame className="h-4 w-4" />
          </span>
          <h2
            className="text-xl sm:text-2xl font-semibold text-slate-900 dark:text-white"
            style={{ fontFamily: "var(--font-serif, serif)" }}
          >
            Trending This Week
          </h2>
        </div>

        <span
          className="text-xs uppercase tracking-widest text-slate-400 dark:text-slate-500"
          style={{ fontFamily: "var(--font-mono, monospace)" }}
        >
          Top {posts.length}
        </span>
      </div>

      <div className="no-scrollbar flex gap-4 overflow-x-auto pb-2 -mx-1 px-1 snap-x snap-mandatory">
        {posts.map((post, idx) => (
          <Link
            key={post.slug}
            to={`/posts/${post.slug}`}
            className="group snap-start shrink-0 w-72 bg-white rounded-2xl border border-slate-200/80 shadow-xs hover:shadow-md hover:border-slate-300 transition-all duration-300 overflow-hidden dark:bg-slate-900 dark:border-slate-800 dark:hover:border-slate-700"
          >
            <div className="relative h-36 overflow-hidden bg-slate-100 dark:bg-slate-800">
              {post.featured_image ? (
                <img
                  src={post.featured_image}
                  alt={post.title}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-slate-300 dark:text-slate-600">
                  <LuNewspaper className="h-10 w-10" />
                </div>
              )}

              <span
                className="absolute top-2.5 left-2.5 rounded-full bg-slate-950/75 backdrop-blur-sm px-2.5 py-0.5 text-[11px] font-semibold text-white"
                style={{ fontFamily: "var(--font-mono, monospace)" }}
              >
                {String(idx + 1).padStart(2, "0")}
              </span>
            </div>

            <div className="p-4">
              <p
                className="text-[11px] uppercase tracking-widest text-rose-800 font-semibold mb-1.5 dark:text-rose-400"
                style={{ fontFamily: "var(--font-mono, monospace)" }}
              >
                {post.category?.name || "General"}
              </p>

              <h3
                className="font-semibold text-[15px] text-slate-900 leading-snug line-clamp-2 group-hover:text-rose-800 transition-colors dark:text-white dark:group-hover:text-rose-400"
                style={{ fontFamily: "var(--font-serif, serif)" }}
              >
                {post.title}
              </h3>

              <div
                className="flex items-center gap-1.5 text-xs text-slate-400 mt-2.5 dark:text-slate-500"
                style={{ fontFamily: "var(--font-mono, monospace)" }}
              >
                <LuEye className="h-3.5 w-3.5" />
                <span>{post.views} views</span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}

export default TrendingStrip;
