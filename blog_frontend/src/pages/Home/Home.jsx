import { useEffect, useState, useCallback } from "react";
import { useSearchParams } from "react-router-dom";
import { LuArrowDown, LuSearch, LuSparkles } from "react-icons/lu";
import api from "../../api/axios";
import PostCard from "../../components/post/PostCard";
import TrendingStrip from "../../components/post/TrendingStrip";

function Home() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  const [categories, setCategories] = useState([]);
  const [tags, setTags] = useState([]);

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState(searchParams.get("category") || "");
  const [tag, setTag] = useState("");
  const [ordering, setOrdering] = useState("-created_at");

  const [nextPage, setNextPage] = useState(null);
  const [previousPage, setPreviousPage] = useState(null);
  const [page, setPage] = useState(1);

  const loadPosts = useCallback(() => {
    setLoading(true);

    const params = new URLSearchParams();

    if (search) params.append("search", search);
    if (category) params.append("category", category);
    if (tag) params.append("tags", tag);

    params.append("ordering", ordering);
    params.append("page", page);

    api
      .get(`posts/?${params.toString()}`)
      .then((response) => {
        setPosts(response.data.results);
        setNextPage(response.data.next);
        setPreviousPage(response.data.previous);
      })
      .catch((error) => {
        console.log(error.response?.data);
      })
      .finally(() => {
        setLoading(false);
      });
  }, [search, category, tag, ordering, page]);

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      loadPosts();
    }, 0);

    return () => clearTimeout(timeoutId);
  }, [loadPosts]);

  useEffect(() => {
    api
      .get("categories/")
      .then((response) => {
        setCategories(response.data.results || response.data);
      });

    api
      .get("tags/")
      .then((response) => {
        setTags(response.data.results || response.data);
      });
  }, []);

  // Keep the URL query param in sync when the category filter changes
  useEffect(() => {
    if (category) {
      setSearchParams({ category }, { replace: true });
    } else {
      setSearchParams({}, { replace: true });
    }
  }, [category, setSearchParams]);

  const selectClass =
    "w-full appearance-none rounded-xl border border-slate-200 bg-white px-4 py-2.5 pr-10 text-sm text-slate-900 transition focus:border-rose-700 focus:ring-2 focus:ring-rose-700/20 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white";

  const pagerBtn = (enabled) =>
    `inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition ${
      enabled
        ? "bg-slate-900 text-white hover:bg-rose-800 dark:bg-white dark:text-slate-900 dark:hover:bg-rose-400"
        : "cursor-not-allowed bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-600"
    }`;

  const filters = [
    {
      id: "filter-category",
      label: "Category",
      value: category,
      onChange: setCategory,
      options: [
        { value: "", label: "All categories" },
        ...categories.map((c) => ({ value: c.id, label: c.name })),
      ],
    },
    {
      id: "filter-tag",
      label: "Tag",
      value: tag,
      onChange: setTag,
      options: [
        { value: "", label: "All tags" },
        ...tags.map((t) => ({ value: t.id, label: t.name })),
      ],
    },
    {
      id: "filter-sort",
      label: "Sort by",
      value: ordering,
      onChange: setOrdering,
      options: [
        { value: "-created_at", label: "Newest" },
        { value: "created_at", label: "Oldest" },
        { value: "-updated_at", label: "Recently updated" },
        { value: "-views", label: "Most viewed" },
      ],
    },
  ];

  return (
    <div className="space-y-12">
      <TrendingStrip />

      {/* Editorial introduction */}
      <section className="relative isolate overflow-hidden rounded-[2rem] bg-[#161b2b] text-white shadow-2xl shadow-slate-900/10">
        <div className="absolute inset-0 -z-20 bg-[radial-gradient(ellipse_at_10%_20%,rgba(190,24,93,.32),transparent_48%),linear-gradient(110deg,#161b2b_0%,#20243a_58%,#241b2d_100%)]" />
        <div className="absolute inset-y-0 right-0 -z-10 hidden w-[47%] lg:block">
          <img
            src="https://images.unsplash.com/photo-1499750310107-5fef28a66643?auto=format&fit=crop&w=1200&q=85"
            alt=""
            className="h-full w-full object-cover opacity-75"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#161b2b] via-[#161b2b]/50 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#161b2b]/50 to-transparent" />
        </div>
        <div aria-hidden="true" className="absolute -right-20 -top-28 -z-10 h-80 w-80 rounded-full border border-white/10 lg:right-[30%]" />
        <div aria-hidden="true" className="absolute -right-8 -top-16 -z-10 h-56 w-56 rounded-full border border-white/10 lg:right-[35%]" />

        <div className="relative max-w-3xl px-6 py-10 sm:px-10 sm:py-12 lg:px-14 lg:py-20">
          <p className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.07] px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-rose-200">
            <LuSparkles className="h-3.5 w-3.5" aria-hidden="true" />
            A journal for curious minds
          </p>

          <h1 className="max-w-2xl font-serif text-[2.65rem] leading-[1.08] font-medium tracking-tight sm:text-5xl lg:text-[4.4rem]">
            Stories that make you <span className="italic text-rose-300">think.</span>
          </h1>

          <p className="mt-5 max-w-lg text-base leading-7 text-slate-300 sm:text-lg sm:leading-8">
            Fresh perspectives on technology, culture and the ideas shaping our world — from writers who care about the details.
          </p>

          <form
            role="search"
            onSubmit={(e) => e.preventDefault()}
            className="mt-8 flex max-w-xl flex-col gap-2 rounded-2xl border border-white/10 bg-white p-2 shadow-2xl shadow-black/25 sm:flex-row"
          >
            <label htmlFor="post-search" className="sr-only">
              Search articles
            </label>
            <div className="flex min-w-0 flex-1 items-center gap-3 px-3">
              <LuSearch className="h-5 w-5 shrink-0 text-slate-400" aria-hidden="true" />
              <input
                id="post-search"
                type="search"
                placeholder="Find a story, topic or author..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                className="min-w-0 flex-1 bg-transparent py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-rose-800 px-6 py-3 text-sm font-semibold text-white transition hover:bg-rose-900 active:scale-[.98]"
            >
              Explore stories
              <LuArrowDown className="h-4 w-4 -rotate-45" aria-hidden="true" />
            </button>
          </form>

          <p className="mt-5 text-xs font-medium tracking-wide text-slate-400">
            Programming <span className="mx-2 text-rose-400">·</span> AI <span className="mx-2 text-rose-400">·</span> Culture <span className="mx-2 text-rose-400">·</span> More
          </p>
        </div>
        <div className="absolute bottom-6 right-8 hidden items-center gap-2 text-[10px] font-medium uppercase tracking-[0.22em] text-white/60 lg:flex">
          <span className="h-px w-8 bg-rose-300/70" />
          Read something different
        </div>
      </section>

      {/* ================= Toolbar ================= */}

      <section
        aria-label="Filter articles"
        className="grid gap-4 rounded-2xl border border-slate-200/80 bg-white p-4 sm:grid-cols-3 sm:p-5 dark:border-slate-800 dark:bg-slate-900"
      >
        {filters.map((f) => (
          <div key={f.id}>
            <label
              htmlFor={f.id}
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400"
            >
              {f.label}
            </label>
            <div className="relative">
              <select
                id={f.id}
                value={f.value}
                onChange={(e) => {
                  f.onChange(e.target.value);
                  setPage(1);
                }}
                className={selectClass}
              >
                {f.options.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
              <span
                aria-hidden="true"
                className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-slate-400"
              >
                ▾
              </span>
            </div>
          </div>
        ))}
      </section>

      {/* ================= Heading ================= */}

      <div className="flex items-end justify-between gap-4 border-b border-slate-200 pb-4 dark:border-slate-800">
        <div>
          <p className="mb-1 text-xs font-semibold uppercase tracking-widest text-rose-800 dark:text-rose-400">
            Fresh reads
          </p>
          <h2 className="font-serif text-3xl font-semibold text-slate-900 sm:text-4xl dark:text-white">
            Latest Articles
          </h2>
        </div>

        <span className="shrink-0 rounded-full bg-slate-100 px-3 py-1 text-sm font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
          {posts.length} {posts.length === 1 ? "post" : "posts"}
        </span>
      </div>

      {/* ================= Grid ================= */}

      {loading ? (
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3" aria-busy="true">
          {[1, 2, 3, 4, 5, 6].map((item) => (
            <div
              key={item}
              className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="aspect-16/10 animate-pulse bg-slate-200 dark:bg-slate-800" />
              <div className="space-y-4 p-6">
                <div className="h-3 w-1/3 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
                <div className="h-6 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
                <div className="h-4 w-5/6 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
                <div className="h-4 w-2/3 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
              </div>
            </div>
          ))}
        </div>
      ) : posts.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-20 text-center dark:border-slate-700 dark:bg-slate-900">
          <p className="mb-2 font-serif text-3xl italic text-slate-400 dark:text-slate-600">
            Nothing here yet
          </p>
          <h3 className="mb-2 text-xl font-semibold text-slate-900 dark:text-white">
            No posts found
          </h3>
          <p className="text-slate-500 dark:text-slate-400">
            Try a different search term or clear the filters.
          </p>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {posts.map((post) => (
            <PostCard key={post.id} post={post} />
          ))}
        </div>
      )}

      {/* ================= Pagination ================= */}

      <nav
        aria-label="Pagination"
        className="flex items-center justify-between gap-4 border-t border-slate-200 pt-8 dark:border-slate-800"
      >
        <button
          type="button"
          onClick={() => setPage((prev) => prev - 1)}
          disabled={!previousPage}
          className={pagerBtn(!!previousPage)}
        >
          ← Previous
        </button>

        <span className="text-sm font-medium text-slate-500 dark:text-slate-400">
          Page <span className="font-semibold text-slate-900 dark:text-white">{page}</span>
        </span>

        <button
          type="button"
          onClick={() => setPage((prev) => prev + 1)}
          disabled={!nextPage}
          className={pagerBtn(!!nextPage)}
        >
          Next →
        </button>
      </nav>

    </div>
  );
}

export default Home;
