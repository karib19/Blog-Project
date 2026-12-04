import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { LuArchive, LuCalendarDays, LuChevronRight } from "react-icons/lu";
import api from "../../api/axios";
import PostCard from "../../components/post/PostCard";

function Archive() {
  const { year, month } = useParams();

  const [summary, setSummary] = useState([]);
  const [posts, setPosts] = useState([]);
  const [loadingSummary, setLoadingSummary] = useState(true);
  const [loadedArchiveKey, setLoadedArchiveKey] = useState(null);

  useEffect(() => {
    api
      .get("archive/")
      .then((response) => {
        setSummary(response.data);
      })
      .catch((error) => {
        console.error(error.response?.data);
      })
      .finally(() => {
        setLoadingSummary(false);
      });
  }, []);

  useEffect(() => {
    if (!year || !month) return;

    let cancelled = false;

    api
      .get(`archive/${year}/${month}/`)
      .then((response) => {
        if (cancelled) return;
        setPosts(response.data.results || response.data);
      })
      .catch((error) => {
        if (cancelled) return;
        console.error(error.response?.data);
      })
      .finally(() => {
        if (!cancelled) {
          setLoadedArchiveKey(`${year}-${month}`);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [year, month]);

  const hasArchiveSelection = Boolean(year && month);
  const archiveKey = hasArchiveSelection ? `${year}-${month}` : null;
  const loadingPosts = hasArchiveSelection && loadedArchiveKey !== archiveKey;
  const activeLabel = summary.find(
    (item) => String(item.year) === year && String(item.month) === month
  )?.label;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      {/* Header */}
      <section className="relative overflow-hidden rounded-3xl bg-slate-900 p-8 text-white shadow-xl shadow-slate-900/10 sm:p-10 dark:ring-1 dark:ring-slate-800">
        <div className="pointer-events-none absolute -top-24 -right-16 h-72 w-72 rounded-full bg-rose-700/40 blur-3xl" />
        <div className="relative flex items-start gap-5">
          <span className="hidden h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white/10 text-rose-200 sm:flex">
            <LuArchive size={26} />
          </span>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-rose-300">
              Archive
            </p>
            <h1 className="mt-2 font-serif text-3xl font-semibold tracking-tight sm:text-4xl">
              Post Archive
            </h1>
            <p className="mt-3 text-slate-300">
              Browse past articles month by month.
            </p>
          </div>
        </div>
      </section>

      <div className="mt-10 grid gap-8 lg:grid-cols-[280px_1fr] lg:gap-10">
        {/* Month List */}
        <aside className="h-fit lg:sticky lg:top-24">
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <h3 className="mb-4 flex items-center gap-2 font-serif text-lg font-semibold text-slate-900 dark:text-white">
              <LuCalendarDays size={18} className="text-rose-800 dark:text-rose-400" />
              Browse by Month
            </h3>

            {loadingSummary ? (
              <div className="space-y-3 animate-pulse">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="h-9 rounded-lg bg-slate-200 dark:bg-slate-800" />
                ))}
              </div>
            ) : summary.length === 0 ? (
              <p className="text-sm text-slate-400 dark:text-slate-500">
                No archived posts yet.
              </p>
            ) : (
              <nav className="max-h-[60vh] space-y-1 overflow-y-auto pr-1">
                {summary.map((item) => {
                  const isActive =
                    String(item.year) === year && String(item.month) === month;

                  return (
                    <Link
                      key={`${item.year}-${item.month}`}
                      to={`/archive/${item.year}/${item.month}`}
                      className={`group flex items-center justify-between rounded-xl px-3 py-2.5 text-sm transition ${
                        isActive
                          ? "bg-rose-800 font-semibold text-white shadow-md shadow-rose-900/20 dark:bg-rose-600"
                          : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                      }`}
                    >
                      <span>{item.label}</span>
                      <span className="flex items-center gap-2">
                        <span
                          className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                            isActive
                              ? "bg-white/20 text-white"
                              : "bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400"
                          }`}
                        >
                          {item.count}
                        </span>
                        <LuChevronRight
                          size={14}
                          className={`transition ${
                            isActive
                              ? "opacity-100"
                              : "opacity-0 group-hover:opacity-100"
                          }`}
                        />
                      </span>
                    </Link>
                  );
                })}
              </nav>
            )}
          </div>
        </aside>

        {/* Posts */}
        <div>
          {!hasArchiveSelection ? (
            <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-16 text-center dark:border-slate-700 dark:bg-slate-900">
              <LuCalendarDays size={32} className="mx-auto text-slate-300 dark:text-slate-600" />
              <p className="mt-4 text-slate-500 dark:text-slate-400">
                Select a month from the list to browse articles.
              </p>
            </div>
          ) : (
            <>
              <div className="mb-6 flex items-baseline justify-between gap-4">
                <h2 className="font-serif text-2xl font-semibold text-slate-900 dark:text-white">
                  {activeLabel || `${month}/${year}`}
                </h2>
                {!loadingPosts && (
                  <span className="text-sm text-slate-500 dark:text-slate-400">
                    {posts.length} {posts.length === 1 ? "post" : "posts"}
                  </span>
                )}
              </div>

              {loadingPosts ? (
                <div className="grid gap-6 md:grid-cols-2">
                  {[1, 2].map((i) => (
                    <div
                      key={i}
                      className="animate-pulse overflow-hidden rounded-2xl border border-slate-200/80 bg-white dark:border-slate-800 dark:bg-slate-900"
                    >
                      <div className="aspect-[16/10] bg-slate-200 dark:bg-slate-800" />
                      <div className="space-y-4 p-6">
                        <div className="h-3 w-1/3 rounded bg-slate-200 dark:bg-slate-800" />
                        <div className="h-6 rounded bg-slate-200 dark:bg-slate-800" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : posts.length === 0 ? (
                <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-16 text-center dark:border-slate-700 dark:bg-slate-900">
                  <p className="text-slate-500 dark:text-slate-400">
                    No posts found for this month.
                  </p>
                </div>
              ) : (
                <div className="grid gap-6 md:grid-cols-2">
                  {posts.map((post) => (
                    <PostCard key={post.id} post={post} />
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default Archive;
