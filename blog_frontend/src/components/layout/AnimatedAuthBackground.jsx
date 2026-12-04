function AnimatedAuthBackground() {
  return (
    <div className="auth-scene" aria-hidden="true">
      <div className="auth-scene__dot-grid" />
      <div className="auth-scene__orb auth-scene__orb--rose" />
      <div className="auth-scene__orb auth-scene__orb--lilac" />
      <div className="auth-scene__orb auth-scene__orb--blue" />
      <div className="auth-scene__orbit auth-scene__orbit--outer" />
      <div className="auth-scene__orbit auth-scene__orbit--inner" />
      <span className="auth-scene__spark auth-scene__spark--one" />
      <span className="auth-scene__spark auth-scene__spark--two" />
      <span className="auth-scene__spark auth-scene__spark--three" />
    </div>
  );
}

export default AnimatedAuthBackground;
