import { useEffect, useRef } from "react";

/** A silent clip that plays while it is on screen; a click pauses it. Without autoplay, or with reduced motion, the poster stays. */
const LoopClip = ({ src, poster, label }: { src: string; poster: string; label: string }) => {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    v.muted = true; // React drops the attribute, and phones refuse to autoplay without it
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? v.play().catch(() => {}) : v.pause()), { threshold: 0.2 });
    io.observe(v);
    return () => io.disconnect();
  }, []);

  return (
    <video
      ref={ref}
      onClick={() => (ref.current?.paused ? ref.current.play().catch(() => {}) : ref.current?.pause())}
      src={src}
      poster={poster}
      aria-label={label}
      width={360}
      height={640}
      muted
      loop
      playsInline
      preload="none"
      className="block w-full aspect-[9/16] object-cover rounded-[10px] border border-border bg-card"
    />
  );
};

export default LoopClip;
