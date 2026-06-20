import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { analyzeText } from "../api";
import { SENTIMENT_EMOJI, SENTIMENT_LABEL } from "../utils/sentiment";
import "./Analyzer.css";

export default function Analyzer({ onAnalysisComplete }) {
  const [text, setText] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();
    const trimmed = text.trim();
    if (!trimmed) {
      setError("Please enter some review text to analyze.");
      return;
    }

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const data = await analyzeText(trimmed);
      setResult(data);
      onAnalysisComplete?.();
    } catch (err) {
      const message =
        err.response?.data?.error ||
        err.message ||
        "Something went wrong. Is the backend running?";
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="analyzer" id="analyzer">
      <div className="analyzer__header">
        <motion.span
          className="section-label"
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
        >
          Analyzer
        </motion.span>
        <motion.h2
          className="section-title"
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.08 }}
        >
          Paste any review. Get instant insight.
        </motion.h2>
        <motion.p
          className="section-desc"
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.14 }}
        >
          Our AI reads between the lines — detecting sentiment, confidence, and
          the emotions behind every word.
        </motion.p>
      </div>

      <motion.form
        className="analyzer__form"
        onSubmit={handleSubmit}
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.55, delay: 0.2 }}
      >
        <div className="analyzer__input-wrap">
          <textarea
            className="analyzer__textarea"
            placeholder="e.g. The product arrived quickly and exceeded my expectations! The build quality is fantastic, though the packaging could be better..."
            value={text}
            onChange={(event) => setText(event.target.value)}
            rows={7}
            disabled={loading}
          />
          <span className="analyzer__char-count">{text.length} chars</span>
        </div>

        {error && (
          <motion.p
            className="analyzer__error"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
          >
            {error}
          </motion.p>
        )}

        <motion.button
          type="submit"
          className="analyzer__submit"
          disabled={loading || !text.trim()}
          whileHover={!loading ? { scale: 1.02 } : {}}
          whileTap={!loading ? { scale: 0.98 } : {}}
        >
          {loading ? (
            <>
              <span className="analyzer__spinner" aria-hidden="true" />
              Analyzing…
            </>
          ) : (
            <>
              Analyze Sentiment
              <span aria-hidden="true">✦</span>
            </>
          )}
        </motion.button>
      </motion.form>

      <AnimatePresence mode="wait">
        {result && (
          <motion.div
            key="result"
            className={`result-card result-card--${result.sentiment}`}
            initial={{ opacity: 0, y: 32, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -16, scale: 0.97 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="result-card__top">
              <div className="result-card__sentiment">
                <span className="result-card__emoji" aria-hidden="true">
                  {SENTIMENT_EMOJI[result.sentiment] || "😐"}
                </span>
                <div>
                  <p className="result-card__label">Sentiment</p>
                  <h3 className="result-card__value">
                    {SENTIMENT_LABEL[result.sentiment] || result.sentiment}
                  </h3>
                </div>
              </div>

              <div className="result-card__confidence">
                <p className="result-card__label">Confidence</p>
                <div className="result-card__confidence-row">
                  <strong>{result.confidence}%</strong>
                  <div className="result-card__bar">
                    <motion.div
                      className="result-card__bar-fill"
                      initial={{ width: 0 }}
                      animate={{ width: `${result.confidence}%` }}
                      transition={{ duration: 0.8, ease: "easeOut", delay: 0.2 }}
                    />
                  </div>
                </div>
              </div>
            </div>

            {result.emotions?.length > 0 && (
              <div className="result-card__emotions">
                <p className="result-card__label">Emotions detected</p>
                <div className="result-card__tags">
                  {result.emotions.map((emotion, index) => (
                    <motion.span
                      key={emotion}
                      className="emotion-tag"
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: 0.3 + index * 0.06 }}
                    >
                      {emotion}
                    </motion.span>
                  ))}
                </div>
              </div>
            )}

            {result.summary && (
              <p className="result-card__summary">{result.summary}</p>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
