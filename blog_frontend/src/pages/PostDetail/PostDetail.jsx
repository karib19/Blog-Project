import { useCallback, useEffect, useMemo, useState } from "react";
import { useParams, useNavigate, useLocation, Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import toast from "react-hot-toast";
import CommentItem from "../../components/post/CommentItem";
import PopularSidebar from "../../components/post/Popularsidebar";
import TableOfContents, { injectHeadingIds } from "../../components/post/TableOfContents";
import ReportModal from "../../components/post/ReportModal";
import api from "../../api/axios";
import {
  LuHeart,
  LuBookmark,
  LuEye,
  LuClock,
  LuFlag,
  LuNewspaper,
  LuFileText,
  LuArrowLeft,
  LuCalendar,
  LuStar,
  LuLink,
  LuCheck,
  LuList,
  LuX,
  LuMessageSquare,
  LuHash,
} from "react-icons/lu";

const serifStyle = { fontFamily: "var(--font-serif, serif)" };

const shareBtnClass =
  "flex h-10 w-10 items-center justify-center rounded-full text-white transition hover:-translate-y-0.5 hover:shadow-lg";

function PostDetail() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  const token = localStorage.getItem("access");

  const [post, setPost] = useState(null);
  const [comments, setComments] = useState([]);
  const [comment, setComment] = useState("");
  const [actionLoading, setActionLoading] = useState({ like: false, bookmark: false });
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [currentUserId, setCurrentUserId] = useState(null);
  const [tocOpen, setTocOpen] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);

  const loadPost = useCallback(() => {
    api
      .get(`posts/${slug}/`)
      .then((response) => {
        setPost(response.data);
      })
      .catch((error) => {
        console.error(error);
      })
      .finally(() => {
        setLoading(false);
      });
  }, [slug]);

  const loadComments = useCallback(() => {
    api
      .get(`posts/${slug}/comments/`)
      .then((response) => {
        if (Array.isArray(response.data)) {
          setComments(response.data);
        } else {
          setComments(response.data.results || []);
        }
      })
      .catch((error) => {
        console.error(error);
        setComments([]);
      });
  }, [slug]);

  useEffect(() => {
    if (token) {
      api
        .get("profile/")
        .then((response) => {
          setCurrentUserId(response.data.id);
        })
        .catch(() => { });
    }
  }, [token]);


  const { html: processedContent, headings } = useMemo(
    () => (post?.content ? injectHeadingIds(post.content) : { html: "", headings: [] }),
    [post]
  );

  useEffect(() => {
    loadPost();
    loadComments();
  }, [loadPost, loadComments]);

  // Close drawer with Escape key
  useEffect(() => {
    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setTocOpen(false);
      }
    };

    if (tocOpen) {
      document.addEventListener("keydown", handleEscape);
    }

    return () => {
      document.removeEventListener("keydown", handleEscape);
    };
  }, [tocOpen]);


  useEffect(() => {
    if (tocOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }

    return () => {
      document.body.style.overflow = "";
    };
  }, [tocOpen]);

  const handlePostAction = async (action) => {
    if (!token) {
      navigate("/login", { state: { from: location.pathname } });
      return;
    }

    if (actionLoading[action]) return;

    const isLike = action === "like";
    const stateKey = isLike ? "is_liked" : "is_bookmarked";
    const countKey = isLike ? "likes_count" : "bookmarks_count";
    const wasActive = Boolean(post[stateKey]);
    setActionLoading((previous) => ({ ...previous, [action]: true }));

    try {
      await api.post(`posts/${slug}/${action}/`);

      setPost((previous) => {
        const wasActive = Boolean(previous[stateKey]);
        const currentCount = Number(previous[countKey]) || 0;

        return {
          ...previous,
          [stateKey]: !wasActive,
          [countKey]: Math.max(0, currentCount + (wasActive ? -1 : 1)),
        };
      });

      toast.success(
        isLike
          ? wasActive ? "Like removed." : "Post liked."
          : wasActive ? "Bookmark removed." : "Post bookmarked."
      );
    } catch (error) {
      if (error.response?.status === 401) {
        navigate("/login", { state: { from: location.pathname } });
        return;
      }

      console.error(error.response?.data || error);
      toast.error(`Couldn't update ${isLike ? "like" : "bookmark"}. Please try again.`);
    } finally {
      setActionLoading((previous) => ({ ...previous, [action]: false }));
    }
  };

  const handleComment = async (e) => {
    e.preventDefault();

    if (!comment.trim()) return;

    try {
      await api.post(`posts/${slug}/comments/`, {
        content: comment,
      });

      setComment("");
      loadComments();
    } catch (error) {
      if (error.response?.status === 401) {
        navigate("/login", {
          state: {
            from: location.pathname,
          },
        });
        return;
      }

      console.error(error.response?.data);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl animate-pulse px-4 py-10">
        <div className="mb-8 h-96 rounded-3xl bg-slate-200 dark:bg-slate-800"></div>

        <div className="mb-6 h-10 w-2/3 rounded bg-slate-200 dark:bg-slate-800"></div>

        <div className="mb-10 h-5 w-1/3 rounded bg-slate-200 dark:bg-slate-800"></div>

        <div className="space-y-4">
          <div className="h-5 rounded bg-slate-200 dark:bg-slate-800"></div>

          <div className="h-5 rounded bg-slate-200 dark:bg-slate-800"></div>

          <div className="h-5 w-5/6 rounded bg-slate-200 dark:bg-slate-800"></div>
        </div>
      </div>
    );
  }

  const postUrl = window.location.href;
  const postTitle = post?.title || "";

  const shareLinks = {
    facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(
      postUrl
    )}`,

    twitter: `https://twitter.com/intent/tweet?text=${encodeURIComponent(
      postTitle
    )}&url=${encodeURIComponent(postUrl)}`,

    whatsapp: `https://wa.me/?text=${encodeURIComponent(
      postTitle + " " + postUrl
    )}`,
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(postUrl);

      setCopied(true);

      setTimeout(() => {
        setCopied(false);
      }, 2000);
    } catch (error) {
      console.error("Failed to copy:", error);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:py-10">
      <Helmet>
        <title>{post.title} | BlogSphere</title>

        <meta
          name="description"
          content={post.meta_description || post.excerpt || post.title}
        />

        {/* Open Graph */}
        <meta property="og:title" content={post.title} />

        <meta
          property="og:description"
          content={post.meta_description || post.excerpt || ""}
        />

        {post.featured_image && (
          <meta property="og:image" content={post.featured_image} />
        )}

        <meta property="og:type" content="article" />

        <meta property="og:url" content={window.location.href} />

        {/* Twitter Card */}
        <meta name="twitter:card" content="summary_large_image" />

        <meta name="twitter:title" content={post.title} />

        <meta
          name="twitter:description"
          content={post.meta_description || post.excerpt || ""}
        />

        {post.featured_image && (
          <meta name="twitter:image" content={post.featured_image} />
        )}
      </Helmet>

      {/* Back link */}
      <Link
        to="/"
        className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-rose-800 dark:text-slate-400 dark:hover:text-rose-400"
      >
        <LuArrowLeft className="h-4 w-4" />
        Back to articles
      </Link>

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1fr)_320px]">
        {/* Main Column */}

        <div className="min-w-0">
          {/* Hero Image */}

          {post.featured_image && (
            <div className="relative mb-10 overflow-hidden rounded-3xl shadow-xl shadow-slate-900/10">
              <img
                src={post.featured_image}
                alt={post.title}
                className="h-72 w-full object-cover sm:h-112.5"
              />
              <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-slate-900/30 via-transparent to-transparent" />
            </div>
          )}

          {/* Category + Date */}

          <div className="mb-5 flex flex-wrap items-center gap-2">
            <span
              className="rounded-full bg-rose-50 px-3 py-1 text-xs font-semibold uppercase tracking-widest text-rose-800 ring-1 ring-rose-100 dark:bg-rose-950/40 dark:text-rose-400 dark:ring-rose-900/50"
              style={{ fontFamily: "var(--font-mono, monospace)" }}
            >
              {post.category?.name || "General"}
            </span>

            {post.is_featured && (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700 ring-1 ring-amber-100 dark:bg-amber-950/40 dark:text-amber-400 dark:ring-amber-900/50">
                <LuStar className="h-3.5 w-3.5 fill-current" />
                Featured
              </span>
            )}

            <span className="inline-flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
              <LuCalendar className="h-3.5 w-3.5" />
              {post.created_at
                ? new Date(post.created_at).toLocaleDateString()
                : ""}
            </span>
          </div>

          {/* Title */}

          <h1
            className="mb-6 text-4xl font-semibold leading-tight tracking-tight text-slate-900 sm:text-5xl dark:text-white"
            style={serifStyle}
          >
            {post.title}
          </h1>

          {/* Author + Stats */}

          <div className="mb-8 flex flex-wrap items-center justify-between gap-6 border-y border-slate-200 py-5 dark:border-slate-800">

            {/* Author Info */}
            <div className="flex items-center gap-3">

              {/* Author Avatar */}
              {post.author?.avatar ? (
                <img
                  src={post.author.avatar}
                  alt={`${post.author.username} avatar`}
                  className="h-12 w-12 shrink-0 rounded-full object-cover ring-2 ring-rose-100 dark:ring-rose-900/50"
                />
              ) : (
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-linear-to-br from-rose-700 to-rose-900 text-base font-bold text-white ring-2 ring-rose-100 dark:ring-rose-900/50">
                  {post.author?.username?.charAt(0).toUpperCase() || "?"}
                </div>
              )}

              {/* Author Name */}
              <div>
                <Link
                  to={`/author/${post.author.username}`}
                  className="text-base font-semibold text-slate-900 transition hover:text-rose-800 dark:text-white dark:hover:text-rose-400"
                >
                  {post.author.username}
                </Link>

                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Author
                </p>
              </div>

            </div>

            {/* Post Stats + Report */}
            <div className="flex flex-wrap items-center gap-2">

              <button
                type="button"
                onClick={() => handlePostAction("like")}
                disabled={actionLoading.like}
                aria-pressed={Boolean(post.is_liked)}
                aria-label={post.is_liked ? "Unlike this article" : "Like this article"}
                title={post.is_liked ? "Unlike this article" : "Like this article"}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition disabled:cursor-wait disabled:opacity-60 ${
                  post.is_liked
                    ? "bg-rose-100 text-rose-800 dark:bg-rose-950/50 dark:text-rose-300"
                    : "bg-slate-100 text-slate-600 hover:bg-rose-50 hover:text-rose-800 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-rose-950/40 dark:hover:text-rose-300"
                }`}
              >
                <LuHeart className={`h-3.5 w-3.5 ${post.is_liked ? "fill-current" : ""}`} />
                {post.likes_count ?? 0}
              </button>

              <button
                type="button"
                onClick={() => handlePostAction("bookmark")}
                disabled={actionLoading.bookmark}
                aria-pressed={Boolean(post.is_bookmarked)}
                aria-label={post.is_bookmarked ? "Remove article bookmark" : "Bookmark this article"}
                title={post.is_bookmarked ? "Remove bookmark" : "Bookmark this article"}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition disabled:cursor-wait disabled:opacity-60 ${
                  post.is_bookmarked
                    ? "bg-amber-100 text-amber-800 dark:bg-amber-950/50 dark:text-amber-300"
                    : "bg-slate-100 text-slate-600 hover:bg-amber-50 hover:text-amber-800 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-amber-950/40 dark:hover:text-amber-300"
                }`}
              >
                <LuBookmark className={`h-3.5 w-3.5 ${post.is_bookmarked ? "fill-current" : ""}`} />
                {post.bookmarks_count ?? 0}
              </button>

              <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                <LuEye className="h-3.5 w-3.5" />
                {post.views}
              </span>

              <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                <LuClock className="h-3.5 w-3.5" />
                {post.reading_time} min read
              </span>

              {/* Report বাটন */}
              <button
                type="button"
                onClick={() => setShowReportModal(true)}
                className="ml-1 inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium text-slate-400 transition hover:bg-rose-50 hover:text-rose-700 dark:text-slate-500 dark:hover:bg-rose-950/30 dark:hover:text-rose-400"
                title="Report this post"
              >
                <LuFlag className="h-3.5 w-3.5" /> Report
              </button>

            </div>

          </div>

          {/* Tags */}

          {post.tags?.length > 0 && (
            <div className="mb-8 flex flex-wrap gap-2">
              {post.tags.map((tag) => (
                <span
                  key={tag.id}
                  className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-3 py-1 text-sm text-slate-600 transition hover:border-rose-200 hover:text-rose-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400 dark:hover:border-rose-900 dark:hover:text-rose-400"
                >
                  <LuHash className="h-3.5 w-3.5" />
                  {tag.name}
                </span>
              ))}
            </div>
          )}

          {/* Share Buttons */}

          <div className="mb-10 flex flex-wrap items-center gap-3 rounded-2xl bg-slate-50 px-5 py-4 dark:bg-slate-900">
            <span className="mr-1 text-sm font-semibold text-slate-700 dark:text-slate-200">
              Share this article
            </span>

            {/* Facebook */}

            <a
              href={shareLinks.facebook}
              target="_blank"
              rel="noopener noreferrer"
              className={`${shareBtnClass} bg-blue-600 hover:bg-blue-700`}
              title="Share on Facebook"
              aria-label="Share on Facebook"
            >
              <svg
                className="h-5 w-5"
                fill="currentColor"
                viewBox="0 0 24 24"
              >
                <path d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.879V14.89h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.989C18.343 21.128 22 16.991 22 12z" />
              </svg>
            </a>

            {/* X */}

            <a
              href={shareLinks.twitter}
              target="_blank"
              rel="noopener noreferrer"
              className={`${shareBtnClass} bg-black hover:bg-slate-800`}
              title="Share on X"
              aria-label="Share on X"
            >
              <svg
                className="h-4 w-4"
                fill="currentColor"
                viewBox="0 0 24 24"
              >
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
              </svg>
            </a>

            {/* WhatsApp */}

            <a
              href={shareLinks.whatsapp}
              target="_blank"
              rel="noopener noreferrer"
              className={`${shareBtnClass} bg-green-500 hover:bg-green-600`}
              title="Share on WhatsApp"
              aria-label="Share on WhatsApp"
            >
              <svg
                className="h-5 w-5"
                fill="currentColor"
                viewBox="0 0 24 24"
              >
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.05-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z" />

                <path d="M12.001 2C6.478 2 2 6.477 2 12c0 1.876.51 3.632 1.397 5.14L2 22l4.995-1.311A9.955 9.955 0 0012 22c5.523 0 10-4.477 10-10S17.523 2 12.001 2zm0 18.06a8.02 8.02 0 01-4.09-1.12l-.293-.174-3.02.793.806-2.943-.19-.303A8.024 8.024 0 014 12c0-4.418 3.582-8 8-8s8 3.582 8 8-3.582 8-8 8z" />
              </svg>
            </a>

            {/* Copy Link */}

            <button
              type="button"
              onClick={handleCopyLink}
              className={`${shareBtnClass} ${copied
                ? "bg-emerald-500 hover:bg-emerald-600"
                : "bg-slate-700 hover:bg-slate-800 dark:bg-slate-700 dark:hover:bg-slate-600"
                }`}
              title="Copy Link"
              aria-label="Copy link"
            >
              {copied ? <LuCheck className="h-5 w-5" /> : <LuLink className="h-5 w-5" />}
            </button>

            {copied && (
              <span className="text-sm font-medium text-emerald-600 dark:text-emerald-400">
                Link copied!
              </span>
            )}
          </div>

          {/* Article */}

          <article
            className="prose prose-lg max-w-none wrap-break-word leading-8 text-slate-700 dark:prose-invert dark:text-slate-300 prose-headings:font-serif prose-headings:text-slate-900 dark:prose-headings:text-white prose-a:text-rose-800 prose-a:no-underline hover:prose-a:underline dark:prose-a:text-rose-400 prose-blockquote:border-rose-800 prose-blockquote:bg-rose-50/60 prose-blockquote:rounded-r-xl prose-blockquote:py-1 dark:prose-blockquote:bg-rose-950/20 prose-img:rounded-2xl prose-code:text-rose-800 dark:prose-code:text-rose-300 [&_pre]:overflow-x-auto [&_table]:block [&_table]:overflow-x-auto [&_img]:h-auto [&_img]:max-w-full"
            dangerouslySetInnerHTML={{ __html: processedContent }}
          />

          {/* Related Posts */}

          {post.related_posts?.length > 0 && (
            <section className="mt-16">
              <h2
                className="mb-8 text-3xl font-semibold text-slate-900 dark:text-white"
                style={serifStyle}
              >
                Related Articles
              </h2>

              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {post.related_posts.map((related) => (
                  <Link
                    key={related.slug}
                    to={`/posts/${related.slug}`}
                    className="group block overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-xl dark:border-slate-800 dark:bg-slate-900"
                  >
                    {related.featured_image ? (
                      <div className="h-36 overflow-hidden">
                        <img
                          src={related.featured_image}
                          alt={related.title}
                          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                        />
                      </div>
                    ) : (
                      <div className="flex h-36 items-center justify-center bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500">
                        <LuNewspaper className="h-8 w-8" />
                      </div>
                    )}

                    <div className="p-5">
                      <p
                        className="mb-2 text-xs font-semibold uppercase tracking-widest text-rose-800 dark:text-rose-400"
                        style={{
                          fontFamily: "var(--font-mono, monospace)",
                        }}
                      >
                        {related.category}
                      </p>

                      <h3
                        className="line-clamp-2 font-serif text-lg font-semibold leading-snug text-slate-900 transition group-hover:text-rose-800 dark:text-white dark:group-hover:text-rose-400"
                        style={serifStyle}
                      >
                        {related.title}
                      </h3>

                      <p className="mt-3 flex items-center gap-1.5 text-xs text-slate-400 dark:text-slate-500">
                        <LuClock className="h-3.5 w-3.5" />
                        {related.reading_time} min read
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {/* Comments */}

          <section className="mt-16">
            <div className="mb-8 flex items-center justify-between gap-4">
              <h2
                className="flex items-center gap-3 text-3xl font-semibold text-slate-900 dark:text-white"
                style={serifStyle}
              >
                <LuMessageSquare className="h-7 w-7 text-rose-800 dark:text-rose-400" />
                Comments
              </h2>

              <span className="rounded-full bg-rose-50 px-4 py-1.5 text-sm font-semibold text-rose-800 ring-1 ring-rose-100 dark:bg-rose-950/40 dark:text-rose-400 dark:ring-rose-900/50">
                {comments.length} {comments.length === 1 ? "Comment" : "Comments"}
              </span>
            </div>

            {comments.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-slate-300 bg-slate-50 p-10 text-center dark:border-slate-700 dark:bg-slate-900">
                <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-white text-rose-800 shadow-sm ring-1 ring-slate-200 dark:bg-slate-950 dark:text-rose-400 dark:ring-slate-800">
                  <LuMessageSquare className="h-6 w-6" />
                </div>

                <h3
                  className="mb-2 text-xl font-semibold text-slate-900 dark:text-white"
                  style={serifStyle}
                >
                  No comments yet
                </h3>

                <p className="text-slate-500 dark:text-slate-400">
                  Be the first person to comment on this article.
                </p>
              </div>
            ) : (
              <div className="space-y-6">
                {comments.map((item) => (
                  <CommentItem
                    key={item.id}
                    comment={item}
                    slug={slug}
                    token={token}
                    currentUserId={currentUserId}
                    onLoginRequired={() =>
                      navigate("/login", {
                        state: {
                          from: location.pathname,
                        },
                      })
                    }
                    onCommentPosted={loadComments}
                  />
                ))}
              </div>
            )}
          </section>

          {/* Comment Form */}

          <section className="mt-14">
            <div className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white p-6 shadow-lg shadow-slate-900/5 sm:p-8 dark:border-slate-800 dark:bg-slate-900">
              <h3
                className="mb-6 text-2xl font-semibold text-slate-900 dark:text-white"
                style={serifStyle}
              >
                Leave a Comment
              </h3>

              {token ? (
                <form onSubmit={handleComment} className="space-y-5">
                  <label htmlFor="comment-text" className="sr-only">
                    Your comment
                  </label>

                  <textarea
                    id="comment-text"
                    rows="5"
                    placeholder="Write your thoughts..."
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    className="w-full resize-none rounded-xl border border-slate-300 bg-white px-5 py-4 text-slate-900 placeholder:text-slate-400 transition focus:border-rose-800 focus:outline-none focus:ring-4 focus:ring-rose-800/10 dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:placeholder:text-slate-500 dark:focus:border-rose-500 dark:focus:ring-rose-500/20"
                  />

                  <div className="flex justify-end">
                    <button
                      type="submit"
                      className="inline-flex items-center gap-2 rounded-xl bg-rose-800 px-7 py-3 font-semibold text-white shadow-lg shadow-rose-900/20 transition hover:bg-rose-900 dark:bg-rose-600 dark:hover:bg-rose-500"
                    >
                      Post Comment
                    </button>
                  </div>
                </form>
              ) : (
                <div className="rounded-2xl bg-slate-50 p-8 text-center dark:bg-slate-950">
                  <p className="mb-5 text-slate-600 dark:text-slate-400">
                    You must login to post a comment.
                  </p>

                  <button
                    type="button"
                    onClick={() =>
                      navigate("/login", {
                        state: {
                          from: location.pathname,
                        },
                      })
                    }
                    className="rounded-xl bg-rose-800 px-6 py-3 font-semibold text-white shadow-lg shadow-rose-900/20 transition hover:bg-rose-900 dark:bg-rose-600 dark:hover:bg-rose-500"
                  >
                    Login to Comment
                  </button>
                </div>
              )}
            </div>
          </section>
        </div>

        {/* DESKTOP SIDEBAR */}

        <aside className="hidden h-fit min-w-0 space-y-6 lg:sticky lg:top-24 lg:block">
          <div className="min-w-0 max-w-full overflow-hidden">
            <TableOfContents headings={headings} />
          </div>

          <PopularSidebar excludeSlug={slug} />
        </aside>
      </div>

      {/* MOBILE TABLE OF CONTENTS */}

      {headings.length > 0 && (
        <>


          <button
            type="button"
            onClick={() => setTocOpen(true)}
            aria-label="Open table of contents"
            aria-expanded={tocOpen}
            className="fixed right-4 top-1/2 z-40 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-slate-700 bg-slate-900 text-white shadow-xl transition hover:bg-slate-800 lg:hidden dark:border-slate-200 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-100"
          >
            <LuList className="h-6 w-6" />
          </button>

          {/* Overlay */}

          {tocOpen && (
            <div
              className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-[2px] lg:hidden"
              onClick={() => setTocOpen(false)}
              aria-hidden="true"
            />
          )}

          {/* Mobile Drawer */}

          <aside
            className={`fixed bottom-0 right-0 top-0 z-60 w-[min(85vw,360px)] transform border-l border-slate-200 bg-white shadow-2xl transition-transform duration-300 ease-in-out lg:hidden dark:border-slate-800 dark:bg-slate-950 ${tocOpen ? "translate-x-0" : "translate-x-full"
              }`}
            aria-label="Table of contents"
          >
            <div className="flex h-full flex-col">
              {/* Drawer Header */}

              <div className="flex shrink-0 items-center justify-between border-b border-slate-200 px-5 py-4 dark:border-slate-800">
                <div className="flex items-center gap-2">
                  <LuFileText className="h-5 w-5 text-rose-800 dark:text-rose-400" />

                  <h2
                    className="text-lg font-semibold text-slate-900 dark:text-white"
                    style={serifStyle}
                  >
                    On This Page
                  </h2>
                </div>

                <button
                  type="button"
                  onClick={() => setTocOpen(false)}
                  aria-label="Close table of contents"
                  className="flex h-9 w-9 items-center justify-center rounded-full text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
                >
                  <LuX className="h-5 w-5" />
                </button>
              </div>

              {/* Drawer Content */}

              <div
                className="flex-1 overflow-y-auto p-4"
                onClick={() => {
                  setTimeout(() => {
                    setTocOpen(false);
                  }, 100);
                }}
              >
                <TableOfContents headings={headings} />
              </div>
            </div>
          </aside>
        </>
      )}

      {/* Report Modal — component এর একদম শেষে, সবসময় mount করা থাকে */}
      <ReportModal
        isOpen={showReportModal}
        onClose={() => setShowReportModal(false)}
        targetType="post"
        targetId={post?.id}
      />
    </div>
  );
}

export default PostDetail;
