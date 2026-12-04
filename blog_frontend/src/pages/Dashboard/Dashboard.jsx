import { useEffect, useState } from "react";
import { NavLink } from "react-router-dom";
import toast from "react-hot-toast";
import {
  LuFileText,
  LuCircleCheck,
  LuClock,
  LuPencil,
  LuPencilLine,
  LuTrash2,
  LuEye,
  LuFolder,
  LuPlus,
} from "react-icons/lu";
import { useConfirm } from "../../components/layout/ConfirmDialog";
import api from "../../api/axios";

const statusStyles = {
  published:
    "bg-emerald-50 text-emerald-700 ring-emerald-600/15 dark:bg-emerald-950/40 dark:text-emerald-400 dark:ring-emerald-400/20",
  scheduled:
    "bg-sky-50 text-sky-700 ring-sky-600/15 dark:bg-sky-950/40 dark:text-sky-400 dark:ring-sky-400/20",
  draft:
    "bg-amber-50 text-amber-700 ring-amber-600/15 dark:bg-amber-950/40 dark:text-amber-400 dark:ring-amber-400/20",
};

const statLabels = {
  published: { text: "Published", Icon: LuCircleCheck, color: "text-emerald-600 dark:text-emerald-400", bg: "bg-emerald-50 dark:bg-emerald-950/40" },
  scheduled: { text: "Scheduled", Icon: LuClock, color: "text-sky-600 dark:text-sky-400", bg: "bg-sky-50 dark:bg-sky-950/40" },
  draft: { text: "Drafts", Icon: LuPencilLine, color: "text-amber-600 dark:text-amber-400", bg: "bg-amber-50 dark:bg-amber-950/40" },
};

function Dashboard() {
  const [user, setUser] = useState(null);
  const [posts, setPosts] = useState([]);

  const confirm = useConfirm();

  useEffect(() => {
    api
      .get("profile/")
      .then((response) => {
        setUser(response.data);
      })
      .catch((error) => {
        console.error(error);
      });

    api
      .get("my-posts/")
      .then((response) => {
        setPosts(response.data.results);
      })
      .catch((error) => {
        console.error(error);
      });
  }, []);

  const handleDelete = async (slug, title) => {
    const confirmed = await confirm({
      title: "Delete this post?",
      message: `"${title}" will be permanently deleted. This action cannot be undone.`,
      confirmLabel: "Delete",
      cancelLabel: "Cancel",
      variant: "danger",
    });

    if (!confirmed) return;

    try {
      await api.delete(`posts/${slug}/delete/`);

      setPosts((prevPosts) =>
        prevPosts.filter((post) => post.slug !== slug)
      );

      toast.success("Post deleted successfully.");
    } catch (error) {
      console.error(error.response?.data);
      toast.error("Failed to delete post. Please try again.");
    }
  };

  if (!user) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center">
        <div className="h-12 w-12 animate-spin rounded-full border-4 border-rose-800 border-t-transparent dark:border-rose-400" />
      </div>
    );
  }

  const counts = {
    published: posts.filter((p) => p.status === "published").length,
    scheduled: posts.filter((p) => p.status === "scheduled").length,
    draft: posts.filter((p) => p.status === "draft").length,
  };

  const statusLabel = (status) =>
    status === "published" ? "Published" : status === "scheduled" ? "Scheduled" : "Draft";

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-3xl bg-slate-900 p-8 text-white shadow-xl shadow-slate-900/10 sm:p-10 dark:bg-slate-900/80 dark:ring-1 dark:ring-slate-800">
        <div className="pointer-events-none absolute -top-24 -right-16 h-72 w-72 rounded-full bg-rose-700/40 blur-3xl" />
        <div className="relative">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-rose-300">
            Dashboard
          </p>
          <h1 className="mt-3 font-serif text-3xl font-semibold tracking-tight sm:text-4xl">
            Welcome back, {user.first_name || user.username}
          </h1>
          <p className="mt-3 text-slate-300">
            {user.email}
          </p>
          <p className="mt-1 text-slate-400">
            Manage your posts, create new content and track your activity.
          </p>
        </div>
      </section>

      {/* Stats */}
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Total Posts</p>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
              <LuFileText size={18} />
            </span>
          </div>
          <p className="mt-3 font-serif text-4xl font-semibold text-slate-900 dark:text-white">
            {posts.length}
          </p>
        </div>

        {["published", "scheduled", "draft"].map((key) => {
          const { text, Icon, color, bg } = statLabels[key];
          return (
            <div
              key={key}
              className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{text}</p>
                <span className={`flex h-9 w-9 items-center justify-center rounded-xl ${bg} ${color}`}>
                  <Icon size={18} />
                </span>
              </div>
              <p className={`mt-3 font-serif text-4xl font-semibold ${color}`}>
                {counts[key]}
              </p>
            </div>
          );
        })}
      </div>

      {/* Posts header */}
      <div className="mt-12 mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-rose-800 dark:text-rose-400">
            Content
          </p>
          <h2 className="mt-1 font-serif text-2xl font-semibold text-slate-900 dark:text-white">
            My Posts
          </h2>
        </div>

        <NavLink
          to="/create-post"
          className="inline-flex items-center gap-2 self-start rounded-xl bg-rose-800 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-rose-900/20 transition hover:bg-rose-900 sm:self-auto dark:bg-rose-600 dark:hover:bg-rose-500"
        >
          <LuPlus size={18} />
          New post
        </NavLink>
      </div>

      {posts.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-12 text-center dark:border-slate-700 dark:bg-slate-900">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 text-rose-800 dark:bg-rose-950/40 dark:text-rose-400">
            <LuPencil size={26} />
          </span>
          <h3 className="mt-5 font-serif text-2xl font-semibold text-slate-900 dark:text-white">
            No posts yet
          </h3>
          <p className="mt-2 text-slate-500 dark:text-slate-400">
            Start writing your first blog post.
          </p>
          <NavLink
            to="/create-post"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-rose-800 px-6 py-3 font-semibold text-white transition hover:bg-rose-900 dark:bg-rose-600 dark:hover:bg-rose-500"
          >
            <LuPlus size={18} />
            Create your first post
          </NavLink>
        </div>
      ) : (
        <div className="grid gap-4">
          {posts.map((post) => (
            <article
              key={post.id}
              className="group rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg hover:shadow-slate-900/5 sm:p-6 dark:border-slate-800 dark:bg-slate-900 dark:hover:shadow-none"
            >
              <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
                <div className="min-w-0 flex-1">
                  <h3 className="truncate font-serif text-xl font-semibold text-slate-900 sm:text-2xl dark:text-white">
                    {post.title}
                  </h3>

                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-3 py-1 text-xs font-medium text-rose-800 dark:bg-rose-950/40 dark:text-rose-400">
                      <LuFolder size={13} />
                      {post.category?.name || "Uncategorized"}
                    </span>

                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ring-1 ring-inset ${
                        statusStyles[post.status] || statusStyles.draft
                      }`}
                    >
                      {statusLabel(post.status)}
                    </span>

                    {post.status === "scheduled" && post.published_at && (
                      <span className="rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                        Goes live {new Date(post.published_at).toLocaleString()}
                      </span>
                    )}

                    <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                      <LuEye size={13} />
                      {post.views} views
                    </span>
                  </div>

                  <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">
                    Created {new Date(post.created_at).toLocaleDateString()}
                  </p>
                </div>

                <div className="flex shrink-0 gap-2">
                  <NavLink
                    to={`/posts/${post.slug}/edit`}
                    className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-rose-300 hover:text-rose-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-rose-500 dark:hover:text-rose-400"
                  >
                    <LuPencil size={15} />
                    Edit
                  </NavLink>

                  <button
                    onClick={() => handleDelete(post.slug, post.title)}
                    className="inline-flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-sm font-semibold text-rose-800 transition hover:bg-rose-800 hover:text-white dark:border-rose-900/50 dark:bg-rose-950/30 dark:text-rose-400 dark:hover:bg-rose-600 dark:hover:text-white"
                  >
                    <LuTrash2 size={15} />
                    Delete
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

export default Dashboard;
