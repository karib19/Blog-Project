import { useState } from "react";
import { Link } from "react-router-dom";
import { LuMail, LuArrowLeft, LuCircleCheck, LuCircleAlert } from "react-icons/lu";
import api from "../../api/axios";
import BrandName from "../../components/layout/BrandName";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");
    setLoading(true);

    try {
      const response = await api.post("password-reset/request/", { email });
      setMessage(response.data.message || "Reset link sent to your email.");
    } catch (err) {
      setError(
        err.response?.data?.email?.[0] ||
        err.response?.data?.message ||
        "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-slate-50 px-4 py-12 dark:bg-slate-950">
      <div className="pointer-events-none absolute -top-40 -left-32 h-[28rem] w-[28rem] rounded-full bg-rose-200/60 blur-3xl dark:bg-rose-900/30" />
      <div className="pointer-events-none absolute -bottom-40 -right-32 h-[28rem] w-[28rem] rounded-full bg-slate-300/50 blur-3xl dark:bg-slate-800/60" />

      <div className="relative w-full max-w-md rounded-3xl border border-slate-200/80 bg-white p-8 shadow-xl shadow-slate-900/5 sm:p-10 dark:border-slate-800 dark:bg-slate-900 dark:shadow-none">
        <div className="mb-8 text-center">
          <Link to="/" aria-label="BlogSphere home" className="mb-6 inline-flex">
            <BrandName className="text-2xl" />
          </Link>
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 text-rose-800 dark:bg-rose-950/40 dark:text-rose-400">
            <LuMail size={26} />
          </span>
          <h1 className="mt-5 font-serif text-3xl font-semibold tracking-tight text-slate-900 dark:text-white">
            Forgot Password
          </h1>
          <p className="mt-2 text-slate-500 dark:text-slate-400">
            Enter your email and we'll send you a link to reset your password.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label htmlFor="email" className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300">
              Email address
            </label>
            <input
              id="email"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900 placeholder:text-slate-400 transition focus:border-rose-800 focus:outline-none focus:ring-4 focus:ring-rose-800/10 dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:focus:border-rose-500 dark:focus:ring-rose-500/20"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-rose-800 py-3 font-semibold text-white shadow-lg shadow-rose-900/20 transition hover:bg-rose-900 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-rose-600 dark:hover:bg-rose-500"
          >
            {loading ? "Sending..." : "Send Reset Link"}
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

        <div className="mt-8 border-t border-slate-100 pt-6 text-center dark:border-slate-800">
          <Link
            to="/login"
            className="inline-flex items-center gap-2 text-sm font-semibold text-rose-800 transition hover:text-rose-900 dark:text-rose-400 dark:hover:text-rose-300"
          >
            <LuArrowLeft size={16} />
            Back to Login
          </Link>
        </div>
      </div>
    </div>
  );
}
