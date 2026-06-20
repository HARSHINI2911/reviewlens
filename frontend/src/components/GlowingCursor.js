import { useEffect, useState } from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";
import "./GlowingCursor.css";

export default function GlowingCursor() {
  const [enabled, setEnabled] = useState(false);
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const springX = useSpring(x, { stiffness: 420, damping: 32, mass: 0.4 });
  const springY = useSpring(y, { stiffness: 420, damping: 32, mass: 0.4 });

  useEffect(() => {
    const prefersFinePointer = window.matchMedia("(pointer: fine)").matches;
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (!prefersFinePointer || prefersReducedMotion) {
      return undefined;
    }

    setEnabled(true);
    document.body.classList.add("custom-cursor");

    const onMove = (event) => {
      x.set(event.clientX);
      y.set(event.clientY);
    };

    window.addEventListener("mousemove", onMove);
    return () => {
      window.removeEventListener("mousemove", onMove);
      document.body.classList.remove("custom-cursor");
    };
  }, [x, y]);

  if (!enabled) return null;

  return (
    <>
      <motion.div
        className="glow-cursor glow-cursor--outer"
        style={{ x: springX, y: springY }}
        aria-hidden="true"
      />
      <motion.div
        className="glow-cursor glow-cursor--inner"
        style={{ x: springX, y: springY }}
        aria-hidden="true"
      />
    </>
  );
}
