/**
 * BlogSphere brand wordmark — Navbar-er logo er same design.
 * "Blog" italic serif, "Sphere" rose accent.
 *
 * tone="default" → light background (Login, page text)
 * tone="inverse" → dark background (Footer)
 */
function BrandName({ tone = "default", className = "" }) {
  const sphereColor =
    tone === "inverse"
      ? "text-rose-400"
      : "text-rose-800 dark:text-rose-400";

  return (
    <span
      className={`font-serif font-semibold tracking-tight whitespace-nowrap ${className}`}
    >
      <span className="italic">Blog</span>
      <span className={sphereColor}>Sphere</span>
    </span>
  );
}

export default BrandName;
