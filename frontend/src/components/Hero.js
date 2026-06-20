import { motion } from "framer-motion";
import "./Hero.css";

const lineOne = ["Understand", "Every", "Review."];
const lineTwo = ["Feel", "Every", "Emotion."];

const wordVariant = {
  hidden: { opacity: 0, y: 28, filter: "blur(8px)" },
  visible: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] },
  },
};

const containerVariant = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.07, delayChildren: 0.15 },
  },
};

export default function Hero() {
  const scrollToAnalyzer = () => {
    document.getElementById("analyzer")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section className="hero" id="hero">
      <div className="hero__orbs" aria-hidden="true">
        <div className="hero__orb hero__orb--1" />
        <div className="hero__orb hero__orb--2" />
        <div className="hero__orb hero__orb--3" />
      </div>

      <div className="hero__grid" aria-hidden="true" />

      <div className="hero__content">
        <motion.div
          className="hero__badge"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
        >
          <span className="hero__badge-dot" />
          AI-Powered Sentiment Intelligence
        </motion.div>

        <motion.h1
          className="hero__title"
          variants={containerVariant}
          initial="hidden"
          animate="visible"
        >
          <span className="hero__line">
            {lineOne.map((word) => (
              <motion.span key={word} className="hero__word" variants={wordVariant}>
                {word}{" "}
              </motion.span>
            ))}
          </span>
          <span className="hero__line hero__line--gradient">
            {lineTwo.map((word) => (
              <motion.span key={word} className="hero__word" variants={wordVariant}>
                {word}{" "}
              </motion.span>
            ))}
          </span>
        </motion.h1>

        <motion.p
          className="hero__subtitle"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.75, duration: 0.6 }}
        >
          ReviewLens decodes customer feedback in seconds — surfacing sentiment,
          confidence scores, and emotional signals so you can act with clarity.
        </motion.p>

        <motion.div
          className="hero__actions"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.95, duration: 0.6 }}
        >
          <motion.button
            type="button"
            className="hero__cta"
            onClick={scrollToAnalyzer}
            whileHover={{ scale: 1.03, boxShadow: "0 8px 40px rgba(255, 60, 172, 0.4)" }}
            whileTap={{ scale: 0.98 }}
          >
            Analyze a Review
            <span aria-hidden="true">→</span>
          </motion.button>
          <button type="button" className="hero__secondary" onClick={scrollToAnalyzer}>
            See how it works
          </button>
        </motion.div>

        <motion.div
          className="hero__stats"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.15, duration: 0.6 }}
        >
          <div className="hero__stat">
            <strong>3</strong>
            <span>Sentiment classes</span>
          </div>
          <div className="hero__stat-divider" />
          <div className="hero__stat">
            <strong>Real-time</strong>
            <span>Claude AI analysis</span>
          </div>
          <div className="hero__stat-divider" />
          <div className="hero__stat">
            <strong>20</strong>
            <span>Saved in history</span>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
