/**
 * Ambient layers for the shell: two slow orbs, a fine grid and grain.
 * Pure CSS, no canvas, no animation loop — it costs no main-thread time and
 * degrades to a static background under prefers-reduced-motion.
 */
export function Atmosphere() {
  return (
    <div className="atmosphere" aria-hidden="true">
      <div className="atmosphere-grid" />
      <div className="atmosphere-orb atmosphere-orb-a" />
      <div className="atmosphere-orb atmosphere-orb-b" />
      <div className="atmosphere-grain" />
    </div>
  );
}
