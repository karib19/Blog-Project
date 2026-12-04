import toast from "react-hot-toast";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  LuLock,
  LuEye,
  LuEyeOff,
  LuShieldCheck,
  LuCircleCheck,
  LuCircleX,
  LuLightbulb,
} from "react-icons/lu";
import api from "../../api/axios";

const inputClass =
  "block w-full min-w-0 box-border rounded-xl border border-slate-300 bg-white py-3 pl-4 pr-12 text-slate-900 placeholder:text-slate-400 transition focus:border-rose-800 focus:outline-none focus:ring-4 focus:ring-rose-800/10 dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:focus:border-rose-500 dark:focus:ring-rose-500/20";

const labelClass = "mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300";

function ToggleButton({ shown, onToggle }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={shown ? "Hide password" : "Show password"}
      className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-rose-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-rose-400"
    >
      {shown ? <LuEyeOff size={18} /> : <LuEye size={18} />}
    </button>
  );
}

function ChangePassword() {
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);

  const [showOldPassword, setShowOldPassword] =
    useState(false);

  const [showNewPassword, setShowNewPassword] =
    useState(false);

  const [
    showConfirmPassword,
    setShowConfirmPassword,
  ] = useState(false);

  const [formData, setFormData] = useState({
    old_password: "",
    new_password: "",
    confirm_password: "",
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const passwordsMatch =
    formData.new_password ===
    formData.confirm_password;

  const passwordStrength = () => {
    const password = formData.new_password;

    if (password.length < 8) return "Weak";

    const hasUpper = /[A-Z]/.test(password);
    const hasLower = /[a-z]/.test(password);
    const hasNumber = /\d/.test(password);
    const hasSpecial =
      /[@$!%*?&]/.test(password);

    const score = [
      hasUpper,
      hasLower,
      hasNumber,
      hasSpecial,
    ].filter(Boolean).length;

    if (score <= 1) return "Weak";
    if (score <= 3) return "Medium";

    return "Strong";
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!passwordsMatch) {
      toast.error("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      await api.put("change-password/", formData);

      toast.success("Password changed successfully. Please login again.");

      localStorage.removeItem("access");
      localStorage.removeItem("refresh");
      localStorage.removeItem("role");

      navigate("/login");
    } catch (error) {
      console.error(error.response?.data);
      toast.error("Password change failed.");
    } finally {
      setLoading(false);
    }
  };

  const strength = passwordStrength();

  const strengthMeta = {
    Weak: { bars: 1, bar: "bg-rose-500", text: "text-rose-600 dark:text-rose-400" },
    Medium: { bars: 2, bar: "bg-amber-500", text: "text-amber-600 dark:text-amber-400" },
    Strong: { bars: 3, bar: "bg-emerald-500", text: "text-emerald-600 dark:text-emerald-400" },
  };

  const meta = strengthMeta[strength];

  const submitDisabled =
    loading ||
    !passwordsMatch ||
    strength === "Weak";

  return (
    <div className="mx-auto w-full max-w-3xl overflow-hidden px-4 py-10 sm:px-6 lg:px-8">

      {/* =========================
          HEADER
      ========================== */}
      <section className="relative overflow-hidden rounded-3xl bg-slate-900 p-6 text-white shadow-xl shadow-slate-900/10 sm:p-10 dark:ring-1 dark:ring-slate-800">
        <div className="pointer-events-none absolute -top-24 -right-16 h-72 w-72 rounded-full bg-rose-700/40 blur-3xl" />

        <div className="relative flex items-start gap-4 sm:gap-5">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white/10 text-rose-200 ring-1 ring-white/15">
            <LuShieldCheck size={28} />
          </div>

          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-rose-300">
              Security
            </p>
            <h1 className="mt-2 font-serif text-3xl font-semibold tracking-tight wrap-break-words sm:text-4xl">
              Change Password
            </h1>
            <p className="mt-2 text-sm text-slate-300 sm:text-base">
              Keep your account secure by using a strong password.
            </p>
          </div>
        </div>
      </section>

      {/* =========================
          FORM
      ========================== */}
      <section className="mt-6 overflow-hidden rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm sm:mt-8 sm:p-8 dark:border-slate-800 dark:bg-slate-900">

        <form onSubmit={handleSubmit} className="min-w-0 space-y-6">

          {/* Current Password */}
          <div className="min-w-0">

            <label htmlFor="old_password" className={labelClass}>
              Current Password
            </label>

            <div className="relative">
              <input
                id="old_password"
                type={showOldPassword ? "text" : "password"}
                name="old_password"
                placeholder="Enter current password"
                value={formData.old_password}
                onChange={handleChange}
                required
                className={inputClass}
              />

              <ToggleButton
                shown={showOldPassword}
                onToggle={() => setShowOldPassword(!showOldPassword)}
              />
            </div>

          </div>

          {/* New Password */}
          <div className="min-w-0">

            <label htmlFor="new_password" className={labelClass}>
              New Password
            </label>

            <div className="relative">
              <input
                id="new_password"
                type={showNewPassword ? "text" : "password"}
                name="new_password"
                placeholder="New password"
                value={formData.new_password}
                onChange={handleChange}
                required
                className={inputClass}
              />

              <ToggleButton
                shown={showNewPassword}
                onToggle={() => setShowNewPassword(!showNewPassword)}
              />
            </div>

            {/* Strength meter */}
            <div className="mt-3">
              <div className="flex gap-1.5" aria-hidden="true">
                {[1, 2, 3].map((n) => (
                  <span
                    key={n}
                    className={`h-1.5 flex-1 rounded-full transition-colors ${
                      formData.new_password && meta.bars >= n
                        ? meta.bar
                        : "bg-slate-200 dark:bg-slate-800"
                    }`}
                  />
                ))}
              </div>

              <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                Password Strength:
                {formData.new_password && (
                  <span className={`ml-2 font-semibold ${meta.text}`}>
                    {strength}
                  </span>
                )}
              </p>
            </div>

          </div>

          {/* Confirm Password */}
          <div className="min-w-0">

            <label htmlFor="confirm_password" className={labelClass}>
              Confirm New Password
            </label>

            <div className="relative">
              <input
                id="confirm_password"
                type={showConfirmPassword ? "text" : "password"}
                name="confirm_password"
                placeholder="Re-enter new password"
                value={formData.confirm_password}
                onChange={handleChange}
                required
                className={inputClass}
              />

              <ToggleButton
                shown={showConfirmPassword}
                onToggle={() => setShowConfirmPassword(!showConfirmPassword)}
              />
            </div>

            {formData.confirm_password && (
              <p
                className={`mt-2 flex items-center gap-1.5 text-sm font-medium ${
                  passwordsMatch
                    ? "text-emerald-600 dark:text-emerald-400"
                    : "text-rose-600 dark:text-rose-400"
                }`}
              >
                {passwordsMatch ? (
                  <>
                    <LuCircleCheck size={16} />
                    Passwords match
                  </>
                ) : (
                  <>
                    <LuCircleX size={16} />
                    Passwords do not match
                  </>
                )}
              </p>
            )}

          </div>

          {/* Submit */}
          <div className="border-t border-slate-100 pt-6 dark:border-slate-800">

            <button
              type="submit"
              disabled={submitDisabled}
              className={`inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 font-semibold text-white shadow-lg transition duration-300 ${
                submitDisabled
                  ? "cursor-not-allowed bg-slate-400 shadow-none dark:bg-slate-700"
                  : "bg-rose-800 shadow-rose-900/20 hover:bg-rose-900 dark:bg-rose-600 dark:hover:bg-rose-500"
              }`}
            >
              {loading ? (
                <>
                  <span className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent"></span>
                  Updating Password...
                </>
              ) : (
                <>
                  <LuLock size={18} />
                  Change Password
                </>
              )}
            </button>

          </div>

        </form>
      </section>

      {/* =========================
          SECURITY TIPS
      ========================== */}
      <section className="mt-6 overflow-hidden rounded-3xl border border-amber-200 bg-amber-50/70 p-6 sm:mt-8 sm:p-8 dark:border-amber-900/40 dark:bg-amber-950/20">

        <h2 className="mb-4 flex items-center gap-2 font-serif text-xl font-semibold text-slate-900 dark:text-white">
          <LuLightbulb size={20} className="text-amber-600 dark:text-amber-400" />
          Security Tips
        </h2>

        <ul className="space-y-2.5 text-sm text-slate-700 dark:text-slate-300">
          <li className="flex gap-2">
            <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-500" />
            Use at least <strong>8 characters</strong>.
          </li>
          <li className="flex gap-2">
            <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-500" />
            Mix uppercase, lowercase, numbers and symbols.
          </li>
          <li className="flex gap-2">
            <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-500" />
            Never reuse passwords from other websites.
          </li>
          <li className="flex gap-2">
            <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-500" />
            After changing your password you'll need to login again.
          </li>
        </ul>

      </section>

    </div>
  );
}

export default ChangePassword;
