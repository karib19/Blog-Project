import { useEffect, useState } from "react";
import { NavLink, Link } from "react-router-dom";
import api from "../../api/axios";
import BrandName from "./BrandName";

function Footer() {
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    api
      .get("categories/")
      .then((response) => {
        setCategories(response.data.results || response.data);
      })
      .catch((error) => {
        console.error(error.response?.data);
      });
  }, []);

  return (
    <footer className="mt-20 border-t border-slate-800 bg-slate-950 text-slate-300">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-4 py-12 sm:px-6 md:grid-cols-2 lg:grid-cols-4">

        {/* Brand */}
        <div>
          <h2 className="text-2xl text-white">
            <BrandName tone="inverse" />
          </h2>

          <p className="mt-4 max-w-sm text-sm leading-6 text-slate-400">
            <BrandName tone="inverse" className="text-slate-200" /> is a home for stories worth reading — programming,
            AI, technology, lifestyle and everything in between,
            written by writers who care about their craft.
          </p>
        </div>

        {/* Quick Links */}
        <div>
          <h3 className="mb-4 text-lg font-semibold text-white">
            Quick Links
          </h3>

          <ul className="space-y-2 text-sm">
            <li>
              <NavLink
                to="/"
                className="transition hover:text-rose-400"
              >
                Home
              </NavLink>
            </li>

            <li>
              <NavLink
                to="/archive"
                className="transition hover:text-rose-400"
              >
                Archive
              </NavLink>
            </li>

            <li>
              <NavLink
                to="/login"
                className="transition hover:text-rose-400"
              >
                Login
              </NavLink>
            </li>

            <li>
              <NavLink
                to="/register"
                className="transition hover:text-rose-400"
              >
                Register
              </NavLink>
            </li>

            <li>
              <NavLink
                to="/dashboard"
                className="transition hover:text-rose-400"
              >
                Dashboard
              </NavLink>
            </li>
          </ul>
        </div>

        {/* Categories */}
        <div>
          <h3 className="mb-4 text-lg font-semibold text-white">
            Categories
          </h3>

          {categories.length === 0 ? (
            <p className="text-sm text-slate-500">
              No categories yet.
            </p>
          ) : (
            <ul className="space-y-2 text-sm text-slate-400">
              {categories.slice(0, 5).map((category) => (
                <li key={category.id}>
                  <Link
                    to={`/?category=${category.id}`}
                    className="transition hover:text-rose-400"
                  >
                    {category.name}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Contact */}
        <div>
          <h3 className="mb-4 text-lg font-semibold text-white">
            Contact
          </h3>

          <p className="text-sm text-slate-400">
            Email
          </p>

          <a
            href="mailto:support@blogsphere.com"
            className="mt-1 block break-all text-sm text-slate-300 transition hover:text-rose-400"
          >
            support@blogsphere.com
          </a>

          {/* Social Buttons */}
          <div className="mt-5 flex flex-wrap gap-2">
            <a
              href="#"
              className="rounded-full bg-slate-900 px-4 py-2 text-sm ring-1 ring-slate-800 transition hover:bg-rose-800 hover:text-white hover:ring-rose-800"
            >
              Facebook
            </a>

            <a
              href="#"
              className="rounded-full bg-slate-900 px-4 py-2 text-sm ring-1 ring-slate-800 transition hover:bg-rose-800 hover:text-white hover:ring-rose-800"
            >
              Twitter
            </a>

            <a
              href="#"
              className="rounded-full bg-slate-900 px-4 py-2 text-sm ring-1 ring-slate-800 transition hover:bg-rose-800 hover:text-white hover:ring-rose-800"
            >
              Instagram
            </a>
          </div>
        </div>
      </div>

      {/* Bottom Footer */}
      <div className="border-t border-slate-800">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-6 text-center sm:px-6 md:flex-row md:text-left">

          <p className="text-sm text-slate-400">
            © 2026 <BrandName tone="inverse" className="text-slate-300" />. All rights reserved.
          </p>

          <div className="flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm">
            <NavLink
              to="/privacy"
              className="transition hover:text-rose-400"
            >
              Privacy Policy
            </NavLink>

            <NavLink
              to="/terms"
              className="transition hover:text-rose-400"
            >
              Terms of Service
            </NavLink>

            <NavLink
              to="/cookies"
              className="transition hover:text-rose-400"
            >
              Cookies
            </NavLink>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;