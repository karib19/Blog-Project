import { useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { LuLockKeyhole, LuCircleCheck, LuCircleAlert } from "react-icons/lu";
import api from "../../api/axios";
import BrandName from "../../components/layout/BrandName";

const inputClass =
  "w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900 placeholder:text-slate-400 transition focus:border-rose-800 focus:outline-none focus:ring-4 focus:ring-rose-800/10 dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:focus:border-rose-500 dark:focus:ring-rose-500/20";

export default function ResetPassword() {
  const { token } = useParams();
  const navigate = useNavigate();

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");

    if (newPassword !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const response = await api.post("password-reset/confirm/", {
        token,
        new_password: newPassword,
      });

      setMessage(response.data.message || "Password reset successful.");

      setTimeout(() => {
        navigate("/login");
      }, 2000);
    } catch (err) {
      setError(
        err.response?.data?.token?.[0] ||
        err.response?.data?.new_password?.[0] ||
        err.response?.data?.message ||
        "Invalid or expired link."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-slate-50 px-4 py-12 dark:bg-slate-950">
      <div className="pointer-events-none absolute -top-40 -right-32 h-[28rem] w-[28rem] rounded-full bg-rose-200/60 blur-3xl dark:bg-rose-900/30" />
      <div className="pointer-events-none absolute -bottom-40 -left-32 h-[28rem] w-[28rem] rounded-full bg-slate-300/50 blur-3xl dark:bg-slate-800/60" />

      <div className="relative w-full max-w-md rounded-3xl border border-slate-200/80 bg-white p-8 shadow-xl shadow-slate-900/5 sm:p-10 dark:border-slate-800 dark:bg-slate-900 dark:shadow-none">
        <div className="mb-8 text-center">
          <Link to="/" aria-label="BlogSphere home" className="mb-6 inline-flex">
            <BrandName className="text-2xl" />
          </Link>
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 text-rose-800 dark:bg-rose-950/40 dark:text-rose-400">
            <LuLockKeyhole size={26} />
          </span>
          <h1 className="mt-5 font-serif text-3xl font-semibold tracking-tight text-slate-900 dark:text-white">
            Reset Password
          </h1>
          <p className="mt-2 text-slate-500 dark:text-slate-400">
            Choose a new password for your account.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <label htmlFor="new-password" className="sr-only">New password</label>
          <input
            id="new-password"
            type="password"
            placeholder="New password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            required
            minLength={6}
            className={inputClass}
          />

          <label htmlFor="confirm-password" className="sr-only">Confirm new password</label>
          <input
            id="confirm-password"
            type="password"
            placeholder="Confirm new password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
            minLength={6}
            className={inputClass}
          />

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-rose-800 py-3 font-semibold text-white shadow-lg shadow-rose-900/20 transition hover:bg-rose-900 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-rose-600 dark:hover:bg-rose-500"
          >
            {loading ? "Resetting..." : "Reset Password"}
          </button>
        </form>

        {message && (
          <p className="mt-6 flex items-center justify-center gap-2 rounded-xl bg-emerald-50 px-4 py-3 text-center text-sm font-medium text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400">
            <LuCircleCheck size={18} />
            {message}
          </p>
        )}

        {error && (
          <p className="mt-6 flex items-center justify-center gap-2 rounded-xl bg-rose-50 px-4 py-3 text-center text-sm font-medium text-rose-700 dark:bg-rose-950/40 dark:text-rose-400">
            <LuCircleAlert size={18} />
            {error}
          </p>
        )}
      </div>
    </div>
  );
}
