import { motion } from "framer-motion";
import "./Navbar.css";

export default function Navbar() {
  const scrollTo = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <motion.nav
      className="navbar"
      initial={{ opacity: 0, y: -16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
    >
      <div className="navbar__inner">
        <button type="button" className="navbar__brand" onClick={() => scrollTo("hero")}>
          <span className="navbar__logo" aria-hidden="true">
            ◎
          </span>
          ReviewLens
        </button>

        <div className="navbar__links">
          <button type="button" onClick={() => scrollTo("analyzer")}>
            Analyze
          </button>
          <button type="button" onClick={() => scrollTo("history")}>
            History
          </button>
          <button
            type="button"
            className="navbar__cta"
            onClick={() => scrollTo("analyzer")}
          >
            Get Started
          </button>
        </div>
      </div>
    </motion.nav>
  );
}
