import { useState, useEffect } from "react";
import { useLocation, useNavigate, Link } from "react-router-dom";
import { LuMailCheck, LuArrowLeft, LuCircleCheck, LuCircleAlert } from "react-icons/lu";
import api from "../../api/axios";
import BrandName from "../../components/layout/BrandName";

function VerifyOTP() {

  const navigate = useNavigate();
  const location = useLocation();

  const email =
    location.state?.email ||
    localStorage.getItem("verify_email") ||
    "";

  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);

  useEffect(() => {
    if (!email) {
      navigate("/register");
    }
  }, [email, navigate]);

  const handleVerify = async (e) => {

    e.preventDefault();

    setLoading(true);
    setMessage("");

    try {

      const res = await api.post("verify-otp/", {
        email,
        otp,
      });

      setIsError(false);
      setMessage(res.data.message);

      localStorage.removeItem("verify_email");

      setTimeout(() => {
        navigate("/login");
      }, 1500);

    } catch (error) {

      setIsError(true);
      setMessage(
        error.response?.data?.error ||
        "Verification failed."
      );

    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {

    setResending(true);
    setMessage("");

    try {

      const res = await api.post("resend-otp/", {
        email,
      });

      setIsError(false);
      setMessage(res.data.message);

    } catch (error) {

      setIsError(true);
      setMessage(
        error.response?.data?.error ||
        "Failed to resend OTP."
      );

    } finally {
      setResending(false);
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
            <LuMailCheck size={26} />
          </span>

          <h1 className="mt-5 font-serif text-3xl font-semibold tracking-tight text-slate-900 dark:text-white">
            Verify Email
          </h1>

          <p className="mt-2 text-slate-500 dark:text-slate-400">
            We sent a 6-digit code to
            <br />
            <strong className="font-semibold text-slate-800 dark:text-slate-200">{email}</strong>
          </p>

        </div>

        <form
          onSubmit={handleVerify}
          className="space-y-5"
        >

          <input
            type="text"
            maxLength={6}
            value={otp}
            onChange={(e) => setOtp(e.target.value)}
            placeholder="••••••"
            className="w-full rounded-xl border border-slate-300 bg-white px-4 py-4 text-center font-mono text-2xl tracking-[0.5em] text-slate-900 placeholder:text-slate-300 transition focus:border-rose-800 focus:outline-none focus:ring-4 focus:ring-rose-800/10 dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:focus:border-rose-500 dark:focus:ring-rose-500/20"
            required
          />

          <button
            type="submit"
            disabled={loading}
            className={`w-full rounded-xl py-3 font-semibold text-white shadow-lg transition ${
              loading
                ? "cursor-not-allowed bg-slate-400"
                : "bg-rose-800 shadow-rose-900/20 hover:bg-rose-900 dark:bg-rose-600 dark:hover:bg-rose-500"
            }`}
          >
            {loading ? "Verifying..." : "Verify OTP"}
          </button>

        </form>

        <button
          onClick={handleResend}
          disabled={resending}
          className="mt-4 w-full rounded-xl border border-slate-300 py-3 font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          {resending ? "Sending..." : "Resend OTP"}
        </button>

        {message && (
          <p
            className={`mt-6 flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-center text-sm font-medium ${
              isError
                ? "bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-400"
                : "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400"
            }`}
          >
            {isError ? <LuCircleAlert size={18} /> : <LuCircleCheck size={18} />}
            {message}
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

export default VerifyOTP;
