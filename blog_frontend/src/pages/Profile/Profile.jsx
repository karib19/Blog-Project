import toast from "react-hot-toast";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { LuSave, LuLock, LuCamera, LuUserRound, LuInfo } from "react-icons/lu";
import api from "../../api/axios";

const inputClass =
  "block w-full min-w-0 box-border rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900 placeholder:text-slate-400 transition focus:border-rose-800 focus:outline-none focus:ring-4 focus:ring-rose-800/10 dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:focus:border-rose-500 dark:focus:ring-rose-500/20";

const labelClass = "mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300";

function Profile() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState(null);

  const [formData, setFormData] = useState({
    username: "",
    first_name: "",
    last_name: "",
    email: "",
    avatar: null,
  });

  const loadProfile = async () => {
    try {
      const response = await api.get("profile/");

      setFormData({
        username: response.data.username || "",
        first_name: response.data.first_name || "",
        last_name: response.data.last_name || "",
        email: response.data.email || "",
        avatar: response.data.avatar || null,
      });

      setAvatarFile(null);

      if (avatarPreview) {
        URL.revokeObjectURL(avatarPreview);
      }

      setAvatarPreview(null);
    } catch (error) {
      console.error(error.response?.data || error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let cancelled = false;

    const fetchProfile = async () => {
      try {
        const response = await api.get("profile/");

        if (cancelled) return;

        setFormData({
          username: response.data.username || "",
          first_name: response.data.first_name || "",
          last_name: response.data.last_name || "",
          email: response.data.email || "",
          avatar: response.data.avatar || null,
        });

        setAvatarFile(null);

        if (avatarPreview) {
          URL.revokeObjectURL(avatarPreview);
        }

        setAvatarPreview(null);
      } catch (error) {
        console.error(error.response?.data || error);
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    void fetchProfile();

    return () => {
      cancelled = true;
      if (avatarPreview) {
        URL.revokeObjectURL(avatarPreview);
      }
    };
  }, [avatarPreview]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleAvatarChange = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    // Optional validation
    if (!file.type.startsWith("image/")) {
      toast.error("Please select a valid image file.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image size must be less than 5MB.");
      return;
    }

    if (avatarPreview) {
      URL.revokeObjectURL(avatarPreview);
    }

    const previewUrl = URL.createObjectURL(file);

    setAvatarFile(file);
    setAvatarPreview(previewUrl);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setSaving(true);

    const data = new FormData();

    data.append("username", formData.username);
    data.append("first_name", formData.first_name);
    data.append("last_name", formData.last_name);
    data.append("email", formData.email);

    if (avatarFile) {
      data.append("avatar_upload", avatarFile);
    }

    try {
      await api.put("profile/", data);

      toast.success("Profile updated successfully!");

      await loadProfile();
    } catch (error) {
      console.error(error.response?.data || error);
      toast.error("Failed to update profile. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center px-4">
        <div className="h-14 w-14 animate-spin rounded-full border-4 border-rose-800 border-t-transparent dark:border-rose-400"></div>
      </div>
    );
  }

  const displayAvatar = avatarPreview || formData.avatar;

  const avatarLetter = formData.first_name
    ? formData.first_name.charAt(0).toUpperCase()
    : formData.username
      ? formData.username.charAt(0).toUpperCase()
      : "U";

  const infoItems = [
    { label: "Username", value: formData.username },
    { label: "Email", value: formData.email },
    { label: "First Name", value: formData.first_name },
    { label: "Last Name", value: formData.last_name },
  ];

  return (
    <div className="mx-auto w-full max-w-4xl overflow-hidden px-4 py-10 sm:px-6 lg:px-8">

      {/* =========================
          PROFILE HEADER
      ========================== */}
      <section className="relative overflow-hidden rounded-3xl bg-slate-900 p-6 text-white shadow-xl shadow-slate-900/10 sm:p-10 dark:ring-1 dark:ring-slate-800">
        <div className="pointer-events-none absolute -top-24 -right-16 h-72 w-72 rounded-full bg-rose-700/40 blur-3xl" />

        <div className="relative flex flex-col items-center gap-6 sm:flex-row sm:items-center">

          {displayAvatar ? (
            <img
              src={displayAvatar}
              alt="Avatar"
              className="h-24 w-24 shrink-0 rounded-full border-4 border-white/90 object-cover shadow-lg sm:h-28 sm:w-28"
            />
          ) : (
            <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-full bg-white font-serif text-4xl font-semibold text-rose-800 shadow-lg sm:h-28 sm:w-28">
              {avatarLetter}
            </div>
          )}

          <div className="min-w-0 text-center sm:text-left">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-rose-300">
              Account
            </p>
            <h1 className="mt-2 font-serif text-3xl font-semibold tracking-tight wrap-break-words sm:text-4xl">
              My Profile
            </h1>
            <p className="mt-2 text-sm text-slate-300 sm:text-base">
              Manage your account information.
            </p>
          </div>

        </div>
      </section>

      {/* =========================
          PROFILE FORM
      ========================== */}
      <section className="mt-6 overflow-hidden rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm sm:mt-8 sm:p-8 dark:border-slate-800 dark:bg-slate-900">

        <form onSubmit={handleSubmit} className="min-w-0 space-y-7">

          {/* =========================
              PROFILE PICTURE
          ========================== */}
          <div className="min-w-0">

            <span className={labelClass}>Profile Picture</span>

            <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:gap-5">

              {/* Avatar Preview */}
              <div className="relative shrink-0">
                {displayAvatar ? (
                  <img
                    src={displayAvatar}
                    alt="Avatar preview"
                    className="h-20 w-20 rounded-full border border-slate-200 object-cover shadow-sm dark:border-slate-700"
                  />
                ) : (
                  <div className="flex h-20 w-20 items-center justify-center rounded-full bg-rose-50 font-serif text-2xl font-semibold text-rose-800 dark:bg-rose-950/40 dark:text-rose-400">
                    {avatarLetter}
                  </div>
                )}
                <span className="absolute -right-1 -bottom-1 flex h-8 w-8 items-center justify-center rounded-full bg-rose-800 text-white shadow-md dark:bg-rose-600">
                  <LuCamera size={15} />
                </span>
              </div>

              {/* File Input */}
              <div className="w-full min-w-0">
                <input
                  type="file"
                  name="avatar"
                  accept="image/png,image/jpeg,image/jpg,image/webp"
                  onChange={handleAvatarChange}
                  className="
                    block
                    w-full
                    min-w-0
                    max-w-full
                    box-border
                    overflow-hidden
                    rounded-xl
                    border
                    border-slate-300
                    bg-white
                    p-2
                    text-sm
                    text-slate-700
                    dark:border-slate-700
                    dark:bg-slate-950
                    dark:text-slate-300
                    file:mr-3
                    file:rounded-lg
                    file:border-0
                    file:bg-rose-800
                    file:px-3
                    file:py-2
                    file:text-sm
                    file:font-medium
                    file:text-white
                    file:cursor-pointer
                    hover:file:bg-rose-900
                    dark:file:bg-rose-600
                    dark:hover:file:bg-rose-500
                  "
                />
                <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                  PNG or JPG recommended. Square images look best. Maximum 5MB.
                </p>
              </div>

            </div>

          </div>

          {/* =========================
              USERNAME
          ========================== */}
          <div className="min-w-0">

            <label htmlFor="username" className={labelClass}>
              Username
            </label>

            <input
              id="username"
              type="text"
              name="username"
              value={formData.username}
              onChange={handleChange}
              className={inputClass}
            />

          </div>

          {/* =========================
              FIRST + LAST NAME
          ========================== */}
          <div className="grid min-w-0 grid-cols-1 gap-6 md:grid-cols-2">

            <div className="min-w-0">

              <label htmlFor="first_name" className={labelClass}>
                First Name
              </label>

              <input
                id="first_name"
                type="text"
                name="first_name"
                value={formData.first_name}
                onChange={handleChange}
                className={inputClass}
              />

            </div>

            <div className="min-w-0">

              <label htmlFor="last_name" className={labelClass}>
                Last Name
              </label>

              <input
                id="last_name"
                type="text"
                name="last_name"
                value={formData.last_name}
                onChange={handleChange}
                className={inputClass}
              />

            </div>

          </div>

          {/* =========================
              EMAIL
          ========================== */}
          <div className="min-w-0">

            <label htmlFor="email" className={labelClass}>
              Email Address
            </label>

            <input
              id="email"
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              className={inputClass}
            />

          </div>

          {/* =========================
              ACTION BUTTONS
          ========================== */}
          <div className="flex flex-col gap-3 border-t border-slate-100 pt-6 sm:flex-row sm:gap-4 dark:border-slate-800">

            <button
              type="submit"
              disabled={saving}
              className={`inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 font-semibold text-white shadow-lg transition sm:flex-1 ${
                saving
                  ? "cursor-not-allowed bg-slate-400 shadow-none dark:bg-slate-700"
                  : "bg-rose-800 shadow-rose-900/20 hover:bg-rose-900 dark:bg-rose-600 dark:hover:bg-rose-500"
              }`}
            >
              <LuSave size={18} />
              {saving ? "Saving..." : "Update Profile"}
            </button>

            <Link
              to="/change-password"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-3 font-semibold text-slate-800 transition hover:bg-slate-50 sm:flex-1 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:hover:bg-slate-800"
            >
              <LuLock size={18} />
              Change Password
            </Link>

          </div>

        </form>
      </section>

      {/* =========================
          ACCOUNT INFORMATION
      ========================== */}
      <section className="mt-6 overflow-hidden rounded-3xl border border-rose-100 bg-rose-50/60 p-6 sm:mt-8 sm:p-8 dark:border-rose-900/40 dark:bg-rose-950/20">

        <h2 className="mb-5 flex items-center gap-2 font-serif text-xl font-semibold text-slate-900 dark:text-white">
          <LuUserRound size={20} className="text-rose-800 dark:text-rose-400" />
          Account Information
        </h2>

        <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {infoItems.map((item) => (
            <div
              key={item.label}
              className="min-w-0 rounded-2xl bg-white p-4 shadow-sm dark:bg-slate-900"
            >
              <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                {item.label}
              </dt>
              <dd className="mt-1 flex items-center gap-2 wrap-break-words text-slate-800 dark:text-slate-200">
                {item.value || (
                  <span className="flex items-center gap-1.5 text-slate-400 dark:text-slate-500">
                    <LuInfo size={14} />
                    Not set
                  </span>
                )}
              </dd>
            </div>
          ))}
        </dl>

      </section>

    </div>
  );
}

export default Profile;
