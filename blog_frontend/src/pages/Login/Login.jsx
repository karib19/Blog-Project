import toast from "react-hot-toast";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { LuUser, LuLock, LuEye, LuEyeOff, LuArrowRight } from "react-icons/lu";
import api from "../../api/axios";
import { useAuth } from "../../context/AuthContext";
import GoogleLoginButton from "../Auth/GoogleLoginButton";
import BrandName from "../../components/layout/BrandName";
import AnimatedAuthBackground from "../../components/layout/AnimatedAuthBackground";

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white py-3 text-slate-900 placeholder:text-slate-400 transition focus:border-rose-700 focus:outline-none focus:ring-4 focus:ring-rose-700/15 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500";

function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [error] = useState("");

  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const [formData, setFormData] = useState({
    username: "",
    password: "",
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);

    try {
      const response = await api.post("token/", formData);

      localStorage.setItem("access", response.data.access);
      localStorage.setItem("refresh", response.data.refresh);

      login();

      toast.success("Welcome back!");

      navigate("/dashboard");
    } catch (error) {
      console.error(error.response?.data);

      toast.error("Invalid username or password.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative isolate flex min-h-[calc(100vh-4rem)] items-center justify-center overflow-hidden bg-slate-50 px-4 py-12 dark:bg-slate-950">
      <AnimatedAuthBackground />

      <div className="relative z-10 w-full max-w-md rounded-3xl border border-slate-200/80 bg-white p-8 shadow-xl shadow-slate-900/5 sm:p-10 dark:border-slate-800 dark:bg-slate-900 dark:shadow-none">
        <div className="mb-8 text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-rose-800 dark:text-rose-400">
            Welcome back
          </p>
          <h1 className="mt-3 font-serif text-4xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
            Sign in to <BrandName className="text-4xl" />
          </h1>
          <p className="mt-3 text-slate-500 dark:text-slate-400">
            Continue to your account and stories.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label
              htmlFor="username"
              className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300"
            >
              Username
            </label>
            <div className="relative">
              <LuUser className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-slate-400" size={18} />
              <input
                id="username"
                type="text"
                name="username"
                placeholder="Enter username"
                value={formData.username}
                onChange={handleChange}
                required
                className={`${inputClass} pr-4 pl-11`}
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="password"
              className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300"
            >
              Password
            </label>
            <div className="relative">
              <LuLock className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-slate-400" size={18} />
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                name="password"
                placeholder="Enter password"
                value={formData.password}
                onChange={handleChange}
                required
                className={`${inputClass} pr-12 pl-11`}
              />
              {error && (
                <p className="mt-2 text-center text-rose-600">{error}</p>
              )}
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute top-1/2 right-3 -translate-y-1/2 rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-rose-800 dark:hover:bg-slate-800"
              >
                {showPassword ? <LuEyeOff size={18} /> : <LuEye size={18} />}
              </button>
            </div>
          </div>

          <div className="flex justify-end">
            <Link
              to="/forgot-password"
              className="text-sm font-medium text-rose-800 transition hover:text-rose-900 hover:underline dark:text-rose-400"
            >
              Forgot password?
            </Link>
          </div>

          <button
            type="submit"
            disabled={loading}
            className={`group flex w-full items-center justify-center gap-2 rounded-xl py-3 font-semibold text-white shadow-lg transition ${
              loading
                ? "cursor-not-allowed bg-slate-400 shadow-none"
                : "bg-rose-800 shadow-rose-900/20 hover:bg-rose-900"
            }`}
          >
            {loading ? "Signing In..." : "Login"}
            {!loading && (
              <LuArrowRight className="transition group-hover:translate-x-0.5" size={18} />
            )}
          </button>
        </form>

        <div className="my-7 flex items-center gap-3">
          <div className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
          <span className="text-xs font-medium tracking-wide text-slate-400 uppercase">or</span>
          <div className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
        </div>

        <GoogleLoginButton />

        <p className="mt-8 text-center text-slate-600 dark:text-slate-400">
          New here?{" "}
          <Link
            to="/register"
            className="font-semibold text-rose-800 transition hover:text-rose-900 hover:underline dark:text-rose-400"
          >
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}

export default Login;
