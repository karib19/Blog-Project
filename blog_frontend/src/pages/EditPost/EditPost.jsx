import toast from "react-hot-toast";
import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import ReactQuill from "react-quill-new";
import "react-quill-new/dist/quill.snow.css";
import {
  LuPencil,
  LuSave,
  LuClock,
  LuFilePen,
  LuRocket,
  LuImage,
  LuLightbulb,
  LuCircleCheck,
} from "react-icons/lu";
import api from "../../api/axios";
import useAutoSave, { loadDraft, clearDraft } from "../hooks/useAutoSave";

const quillModules = {
  toolbar: [
    [{ header: [1, 2, 3, false] }],
    ["bold", "italic", "underline", "strike"],
    [{ list: "ordered" }, { list: "bullet" }],
    ["blockquote", "code-block"],
    ["link", "image"],
    [{ align: [] }],
    ["clean"],
  ],
};

const inputClass =
  "block w-full min-w-0 box-border rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900 placeholder:text-slate-400 transition focus:border-rose-800 focus:outline-none focus:ring-4 focus:ring-rose-800/10 dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:placeholder:text-slate-500 dark:focus:border-rose-500 dark:focus:ring-rose-500/20";

const labelClass = "mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300";

const statusOptions = [
  { value: "draft", label: "Save as Draft", icon: LuFilePen },
  { value: "published", label: "Publish Now", icon: LuRocket },
  { value: "scheduled", label: "Schedule", icon: LuClock },
];

function EditPost() {
  const { slug } = useParams();
  const navigate = useNavigate();

  const draftKey = `blogsphere_edit_post_draft_${slug}`;

  const [loading, setLoading] = useState(false);
  const [postLoaded, setPostLoaded] = useState(false);

  const [categories, setCategories] = useState([]);
  const [tags, setTags] = useState([]);

  const [previewImage, setPreviewImage] = useState("");

  const quillRef = useRef(null);

  const [formData, setFormData] = useState({
    title: "",
    category: "",
    tags: [],
    content: "",
    meta_description: "",
    status: "draft",
    published_at: "",
    featured_image: null,
  });

  const { lastSaved } = useAutoSave(draftKey, formData);

  // =========================
  // LOAD CATEGORIES
  // =========================
  const loadCategories = useCallback(async () => {
    try {
      const response = await api.get("categories/");

      setCategories(response.data.results || response.data);
    } catch (error) {
      console.error(
        "Failed to load categories:",
        error.response?.data || error.message
      );
    }
  }, []);

  // =========================
  // LOAD TAGS
  // =========================
  const loadTags = useCallback(async () => {
    try {
      const response = await api.get("tags/");

      setTags(response.data.results || response.data);
    } catch (error) {
      console.error(
        "Failed to load tags:",
        error.response?.data || error.message
      );
    }
  }, []);

  // =========================
  // LOAD POST
  // =========================
  const loadPost = useCallback(async () => {
    if (!slug) return;

    try {
      const response = await api.get(`posts/${slug}/edit/`);

      const post = response.data;

      const serverData = {
        title: post.title || "",
        category: post.category || "",
        tags: (post.tags || []).map((tag) => String(tag.id)),
        content: post.content || "",
        meta_description: post.meta_description || "",
        status: post.status || "draft",
        published_at: post.published_at
          ? post.published_at.slice(0, 16)
          : "",
        featured_image: null,
      };

      setFormData(serverData);
      setPreviewImage(post.featured_image || "");

      const draft = loadDraft(draftKey);

      if (draft?.data && draft.data.content !== serverData.content) {
        const savedTime = new Date(draft.savedAt).toLocaleString();
        const restore = window.confirm(
          `Found unsaved changes to this post from ${savedTime}. Restore them?`
        );

        if (restore) {
          setFormData((prev) => ({
            ...prev,
            ...draft.data,
            featured_image: null,
          }));
        } else {
          clearDraft(draftKey);
        }
      }

      setPostLoaded(true);
    } catch (error) {
      console.error(
        "Failed to load post:",
        error.response?.data || error.message
      );
    }
  }, [slug, draftKey]);

  // =========================
  // LOAD INITIAL DATA
  // =========================
  useEffect(() => {
    const timer = setTimeout(() => {
      loadCategories();
      loadTags();
      loadPost();
    }, 0);

    return () => clearTimeout(timer);
  }, [loadCategories, loadTags, loadPost]);

  // =========================
  // AUTO-CONVERT PASTED "- " / "* " LINES TO BULLET LIST
  // =========================
  useEffect(() => {
    const quill = quillRef.current?.getEditor?.();
    if (!quill) return;

    const handlePaste = () => {
      setTimeout(() => {
        const lines = quill.getLines(0, quill.getLength());

        lines.forEach((line) => {
          const start = quill.getIndex(line);
          const length = line.length();
          const text = quill.getText(start, length);

          const match = text.match(/^(-|\*)\s+/);

          if (match) {
            quill.deleteText(start, match[0].length);
            quill.formatLine(start, 1, "list", "bullet");
          }
        });
      }, 50);
    };

    const editorRoot = quill.root;
    editorRoot.addEventListener("paste", handlePaste);

    return () => {
      editorRoot.removeEventListener("paste", handlePaste);
    };
  }, [postLoaded]);

  // =========================
  // HANDLE INPUT CHANGE
  // =========================
  const handleChange = (e) => {
    const { name, value, files, options } = e.target;

    if (files) {
      const file = files[0];

      setFormData((prev) => ({
        ...prev,
        featured_image: file,
      }));

      if (file) {
        setPreviewImage(URL.createObjectURL(file));
      }

      return;
    }

    if (name === "tags") {
      const selectedTags = Array.from(options)
        .filter((option) => option.selected)
        .map((option) => option.value);

      setFormData((prev) => ({
        ...prev,
        tags: selectedTags,
      }));

      return;
    }

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // =========================
  // HANDLE QUILL CONTENT
  // =========================
  const handleContentChange = (value) => {
    setFormData((prev) => ({
      ...prev,
      content: value,
    }));
  };

  // =========================
  // HANDLE SUBMIT
  // =========================
  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);

    const data = new FormData();

    data.append("title", formData.title);
    data.append("category", formData.category);
    data.append("content", formData.content);
    data.append("meta_description", formData.meta_description);
    data.append("status", formData.status);

    if (formData.status === "scheduled" && formData.published_at) {
      data.append("published_at", formData.published_at);
    }

    formData.tags.forEach((tag) => {
      data.append("tags", tag);
    });

    if (formData.featured_image) {
      data.append("featured_image", formData.featured_image);
    }

    try {
      await api.put(`posts/${slug}/update/`, data, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      toast.success("Post updated successfully!");

      clearDraft(draftKey);

      navigate("/dashboard");
    } catch (error) {
      console.error(
        "Update failed:",
        error.response?.data || error.message
      );

      toast.error("Failed to update post. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const tipItems = [
    "Keep the title short and descriptive.",
    "Update outdated information before publishing.",
    "Add or remove tags if needed.",
    "Replace the featured image for better engagement.",
    "Review grammar and formatting before saving.",
  ];

  return (
    <div className="mx-auto w-full max-w-5xl overflow-hidden px-4 py-10 sm:px-6 lg:px-8">

      {/* =========================
          HEADER
      ========================== */}
      <section className="relative overflow-hidden rounded-3xl bg-slate-900 p-6 text-white shadow-xl shadow-slate-900/10 sm:p-10 dark:ring-1 dark:ring-slate-800">
        <div className="pointer-events-none absolute -top-24 -right-16 h-72 w-72 rounded-full bg-rose-700/40 blur-3xl" />

        <div className="relative flex items-start gap-4 sm:gap-5">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white/10 text-rose-200 ring-1 ring-white/15">
            <LuPencil size={26} />
          </div>

          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-rose-300">
              Editor
            </p>
            <h1 className="mt-2 font-serif text-3xl font-semibold tracking-tight wrap-break-words sm:text-4xl">
              Edit Your Post
            </h1>
            <p className="mt-2 text-sm text-slate-300 sm:text-base">
              Update your article and keep it fresh.
            </p>
          </div>
        </div>
      </section>

      {/* =========================
          FORM
      ========================== */}
      <form
        onSubmit={handleSubmit}
        className="mt-6 min-w-0 space-y-7 overflow-hidden rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm sm:mt-8 sm:p-8 dark:border-slate-800 dark:bg-slate-900"
      >

        {postLoaded && lastSaved && (
          <p className="-mb-2 flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
            <LuSave size={13} />
            Draft auto-saved at {lastSaved.toLocaleTimeString()}
          </p>
        )}

        {/* Title */}
        <div className="min-w-0">

          <label htmlFor="title" className={labelClass}>
            Post Title
          </label>

          <input
            id="title"
            type="text"
            name="title"
            value={formData.title}
            onChange={handleChange}
            required
            className={`${inputClass} font-serif text-lg`}
          />

        </div>

        {/* Category + Tags */}
        <div className="grid min-w-0 grid-cols-1 gap-6 md:grid-cols-2">

          <div className="min-w-0">

            <label htmlFor="category" className={labelClass}>
              Category
            </label>

            <select
              id="category"
              name="category"
              value={formData.category}
              onChange={handleChange}
              required
              className={inputClass}
            >
              <option value="">Select Category</option>

              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>

          </div>

          <div className="min-w-0">

            <label htmlFor="tags" className={labelClass}>
              Tags
            </label>

            <select
              id="tags"
              multiple
              name="tags"
              value={formData.tags}
              onChange={handleChange}
              className={`${inputClass} h-36 py-2`}
            >
              {tags.map((tag) => (
                <option key={tag.id} value={tag.id} className="py-1">
                  {tag.name}
                </option>
              ))}
            </select>

            <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
              Hold Ctrl (Windows) or Cmd (Mac) to
              select multiple tags.
            </p>

          </div>

        </div>

        {/* Featured Image */}
        <div className="min-w-0">

          <span className={labelClass}>
            Featured Image
          </span>

          {previewImage && (
            <img
              src={previewImage}
              alt="Preview"
              className="mb-4 h-60 w-full rounded-2xl border border-slate-200 object-cover shadow-md md:w-96 dark:border-slate-700"
            />
          )}

          <label className="group flex w-full min-w-0 cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 px-6 py-8 text-center transition hover:border-rose-800 hover:bg-rose-50/50 dark:border-slate-700 dark:bg-slate-950 dark:hover:border-rose-500 dark:hover:bg-rose-950/20">

            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-rose-800 shadow-sm ring-1 ring-slate-200 transition group-hover:scale-105 dark:bg-slate-900 dark:text-rose-400 dark:ring-slate-800">
              <LuImage size={22} />
            </span>

            <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
              {previewImage ? "Click to replace the image" : "Click to choose an image"}
            </span>

            <span className="text-xs text-slate-500 dark:text-slate-400">
              PNG, JPG or WebP
            </span>

            <input
              type="file"
              name="featured_image"
              accept="image/*"
              onChange={handleChange}
              className="sr-only"
            />

          </label>

        </div>

        {/* Content */}
        <div className="min-w-0">

          <span className={labelClass}>
            Content
          </span>

          <div
            className="overflow-hidden rounded-2xl border border-slate-300 transition focus-within:border-rose-800 focus-within:ring-4 focus-within:ring-rose-800/10 dark:border-slate-700 dark:focus-within:border-rose-500 dark:focus-within:ring-rose-500/20
            [&_.ql-toolbar]:dark:bg-slate-800 [&_.ql-toolbar]:dark:border-slate-700
            [&_.ql-container]:dark:bg-slate-800 [&_.ql-container]:dark:border-slate-700
            [&_.ql-editor]:dark:text-slate-100 [&_.ql-editor.ql-blank::before]:dark:text-slate-500
            [&_.ql-stroke]:dark:stroke-slate-300 [&_.ql-fill]:dark:fill-slate-300
            [&_.ql-picker-label]:dark:text-slate-300"
          >
            <ReactQuill
              ref={quillRef}
              theme="snow"
              value={formData.content}
              onChange={handleContentChange}
              modules={quillModules}
              placeholder="Update your article..."
              className="bg-white dark:bg-slate-800 [&_.ql-container]:min-h-70 [&_.ql-container]:text-base"
            />
          </div>

        </div>

        {/* Meta Description */}
        <div className="min-w-0">

          <label htmlFor="meta_description" className={labelClass}>
            Meta Description (SEO)
          </label>

          <textarea
            id="meta_description"
            name="meta_description"
            rows="2"
            maxLength={160}
            placeholder="Short summary shown in Google search results..."
            value={formData.meta_description}
            onChange={handleChange}
            className={`${inputClass} resize-none`}
          />

          <p className="mt-1.5 text-right text-xs text-slate-400 dark:text-slate-500">
            {formData.meta_description.length}/160 characters
          </p>

        </div>

        {/* Publish Status */}
        <div className="min-w-0">

          <span className={labelClass}>
            Publish Status
          </span>

          <div className="grid gap-3 sm:grid-cols-3">

            {statusOptions.map((option) => {
              const Icon = option.icon;
              const active = formData.status === option.value;

              return (
                <button
                  key={option.value}
                  type="button"
                  aria-pressed={active}
                  onClick={() =>
                    setFormData((prev) => ({
                      ...prev,
                      status: option.value,
                    }))
                  }
                  className={`flex items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-medium transition ${
                    active
                      ? "border-rose-800 bg-rose-800 text-white shadow-md shadow-rose-900/20 dark:border-rose-600 dark:bg-rose-600"
                      : "border-slate-300 bg-white text-slate-700 hover:border-rose-800 hover:text-rose-800 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300 dark:hover:border-rose-500 dark:hover:text-rose-400"
                  }`}
                >
                  <Icon size={17} />
                  {option.label}
                </button>
              );
            })}

          </div>

          {formData.status === "scheduled" && (
            <div className="mt-5 min-w-0 rounded-2xl border border-rose-100 bg-rose-50/60 p-5 dark:border-rose-900/40 dark:bg-rose-950/20">

              <label htmlFor="published_at" className={labelClass}>
                Publish Date & Time
              </label>

              <input
                id="published_at"
                type="datetime-local"
                name="published_at"
                value={formData.published_at}
                onChange={handleChange}
                min={new Date().toISOString().slice(0, 16)}
                required
                className={inputClass}
              />

              <p className="mt-2 flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                <LuCircleCheck size={14} className="text-rose-800 dark:text-rose-400" />
                Your post will automatically go live at this date and time.
              </p>

            </div>
          )}

        </div>

        {/* Submit */}
        <div className="border-t border-slate-100 pt-6 dark:border-slate-800">

          <button
            type="submit"
            disabled={loading}
            className={`inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 font-semibold text-white shadow-lg transition ${
              loading
                ? "cursor-not-allowed bg-slate-400 shadow-none dark:bg-slate-700"
                : "bg-rose-800 shadow-rose-900/20 hover:bg-rose-900 dark:bg-rose-600 dark:hover:bg-rose-500"
            }`}
          >
            {loading ? (
              <>
                <span className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent"></span>
                Updating Post...
              </>
            ) : (
              <>
                <LuSave size={18} />
                Update Post
              </>
            )}
          </button>

        </div>

      </form>

      {/* =========================
          EDITING TIPS
      ========================== */}
      <section className="mt-6 overflow-hidden rounded-3xl border border-rose-100 bg-rose-50/60 p-6 sm:mt-8 sm:p-8 dark:border-rose-900/40 dark:bg-rose-950/20">

        <h2 className="mb-4 flex items-center gap-2 font-serif text-xl font-semibold text-slate-900 dark:text-white">
          <LuLightbulb size={20} className="text-rose-800 dark:text-rose-400" />
          Editing Tips
        </h2>

        <ul className="space-y-2.5 text-sm text-slate-700 dark:text-slate-300">
          {tipItems.map((tip) => (
            <li key={tip} className="flex gap-2">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-rose-800 dark:bg-rose-400" />
              {tip}
            </li>
          ))}
        </ul>

      </section>

    </div>
  );
}

export default EditPost;
