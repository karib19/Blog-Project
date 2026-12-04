import toast from "react-hot-toast";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { LuCheck, LuX, LuArrowRight } from "react-icons/lu";
import api from "../../api/axios";
import GoogleLoginButton from "../Auth/GoogleLoginButton";
import BrandName from "../../components/layout/BrandName";
import AnimatedAuthBackground from "../../components/layout/AnimatedAuthBackground";

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-slate-900 placeholder:text-slate-400 transition focus:border-rose-700 focus:outline-none focus:ring-4 focus:ring-rose-700/15 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500";

const labelClass = "mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300";

const errorClass = "mt-1.5 text-sm text-rose-600 dark:text-rose-400";

function Register() {
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] =
    useState(false);

  const [errors, setErrors] = useState({});

  const [formData, setFormData] = useState({
    username: "",
    first_name: "",
    last_name: "",
    email: "",
    password: "",
    confirm_password: "",
  });

  const handleChange = (e) => {
    setErrors({});

    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const passwordsMatch =
    formData.password === formData.confirm_password;

  const passwordStrength = () => {
    const password = formData.password;

    if (password.length < 8) return "Weak";

    const hasUpper = /[A-Z]/.test(password);
    const hasLower = /[a-z]/.test(password);
    const hasNumber = /\d/.test(password);
    const hasSpecial = /[@$!%*?&]/.test(password);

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

    setErrors({});

    if (!passwordsMatch) {
      toast.error("Passwords do not match.");
      return;
    }

    if (passwordStrength() === "Weak") {
      toast.error("Choose a stronger password.");
      return;
    }

    setLoading(true);

    try {
      await api.post("register/", {
        username: formData.username,
        first_name: formData.first_name,
        last_name: formData.last_name,
        email: formData.email,
        password: formData.password,
      });

      localStorage.setItem("verify_email", formData.email);

      navigate("/verify-otp", {
        state: {
          email: formData.email,
        },
      });
    } catch (error) {
      if (error.response?.data) {
        setErrors(error.response.data);
      }

      console.error(error.response?.data);
    } finally {
      setLoading(false);
    }
  };

  const strength = passwordStrength();
  const strengthStyle =
    strength === "Strong"
      ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300"
      : strength === "Medium"
      ? "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300"
      : "bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-300";
  const strengthBars =
    strength === "Strong" ? 3 : strength === "Medium" ? 2 : 1;

  const disabled = loading || !passwordsMatch || strength === "Weak";

  const toggleBtn =
    "absolute top-1/2 right-3 -translate-y-1/2 rounded-lg px-2.5 py-1 text-xs font-semibold text-rose-800 transition hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-slate-800";

  return (
    <div className="relative isolate flex min-h-[calc(100vh-4rem)] items-center justify-center overflow-hidden bg-slate-50 px-4 py-12 dark:bg-slate-950">
      <AnimatedAuthBackground />

      <div className="relative z-10 w-full max-w-2xl rounded-3xl border border-slate-200/80 bg-white p-8 shadow-xl shadow-slate-900/5 sm:p-10 dark:border-slate-800 dark:bg-slate-900 dark:shadow-none">
        <div className="mb-8 text-center">
          <Link to="/" aria-label="BlogSphere home" className="mb-6 inline-flex">
            <BrandName className="text-2xl" />
          </Link>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-rose-800 dark:text-rose-400">
            Join the community
          </p>
          <h1 className="mt-3 font-serif text-4xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
            Create your account
          </h1>
          <p className="mt-3 text-slate-500 dark:text-slate-400">
            Start writing and sharing stories today.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid gap-5 md:grid-cols-2">
            <div>
              <label htmlFor="first_name" className={labelClass}>
                First Name
              </label>
              <input
                id="first_name"
                type="text"
                name="first_name"
                placeholder="First name"
                value={formData.first_name}
                onChange={handleChange}
                className={inputClass}
              />
              {errors.first_name && (
                <p className={errorClass}>{errors.first_name[0]}</p>
              )}
            </div>

            <div>
              <label htmlFor="last_name" className={labelClass}>
                Last Name
              </label>
              <input
                id="last_name"
                type="text"
                name="last_name"
                placeholder="Last name"
                value={formData.last_name}
                onChange={handleChange}
                className={inputClass}
              />
              {errors.last_name && (
                <p className={errorClass}>{errors.last_name[0]}</p>
              )}
            </div>
          </div>

          <div>
            <label htmlFor="username" className={labelClass}>
              Username
            </label>
            <input
              id="username"
              type="text"
              name="username"
              placeholder="Choose a username"
              value={formData.username}
              onChange={handleChange}
              required
              className={inputClass}
            />
            {errors.username && (
              <p className={errorClass}>{errors.username[0]}</p>
            )}
          </div>

          <div>
            <label htmlFor="email" className={labelClass}>
              Email Address
            </label>
            <input
              id="email"
              type="email"
              name="email"
              placeholder="Enter your email"
              value={formData.email}
              onChange={handleChange}
              required
              className={inputClass}
            />
            {errors.email && (
              <p className={errorClass}>{errors.email[0]}</p>
            )}
          </div>

          <div>
            <label htmlFor="password" className={labelClass}>
              Password
            </label>
            <div className="relative">
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                name="password"
                placeholder="Create a strong password"
                value={formData.password}
                onChange={handleChange}
                required
                className={`${inputClass} pr-16`}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className={toggleBtn}
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>

            {errors.password && (
              <p className={errorClass}>{errors.password[0]}</p>
            )}

            {formData.password && (
              <div className="mt-3 flex items-center gap-3">
                <div className="flex flex-1 gap-1.5">
                  {[1, 2, 3].map((bar) => (
                    <span
                      key={bar}
                      className={`h-1.5 flex-1 rounded-full transition ${
                        bar <= strengthBars
                          ? strength === "Strong"
                            ? "bg-emerald-500"
                            : strength === "Medium"
                            ? "bg-amber-500"
                            : "bg-rose-500"
                          : "bg-slate-200 dark:bg-slate-700"
                      }`}
                    />
                  ))}
                </div>
                <span
                  className={`rounded-full px-3 py-1 text-xs font-semibold ${strengthStyle}`}
                >
                  {strength}
                </span>
              </div>
            )}
          </div>

          <div>
            <label htmlFor="confirm_password" className={labelClass}>
              Confirm Password
            </label>
            <div className="relative">
              <input
                id="confirm_password"
                type={showConfirmPassword ? "text" : "password"}
                name="confirm_password"
                placeholder="Confirm your password"
                value={formData.confirm_password}
                onChange={handleChange}
                required
                className={`${inputClass} pr-16`}
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className={toggleBtn}
              >
                {showConfirmPassword ? "Hide" : "Show"}
              </button>
            </div>

            {formData.confirm_password && (
              <p
                className={`mt-2 flex items-center gap-1.5 text-sm font-medium ${
                  passwordsMatch
                    ? "text-emerald-600 dark:text-emerald-400"
                    : "text-rose-600 dark:text-rose-400"
                }`}
              >
                {passwordsMatch ? <LuCheck size={16} /> : <LuX size={16} />}
                {passwordsMatch ? "Passwords match" : "Passwords do not match"}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={disabled}
            className={`group flex w-full items-center justify-center gap-2 rounded-xl py-3 font-semibold text-white shadow-lg transition ${
              disabled
                ? "cursor-not-allowed bg-slate-400 shadow-none"
                : "bg-rose-800 shadow-rose-900/20 hover:bg-rose-900"
            }`}
          >
            {loading ? "Creating Account..." : "Create Account"}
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
          Already have an account?{" "}
          <Link
            to="/login"
            className="font-semibold text-rose-800 transition hover:text-rose-900 hover:underline dark:text-rose-400"
          >
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}

export default Register;
