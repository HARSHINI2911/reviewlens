import { useCallback, useEffect, useState } from "react";
import { motion } from "framer-motion";
import { fetchHistory } from "../api";
import {
  formatTimestamp,
  SENTIMENT_EMOJI,
  SENTIMENT_LABEL,
  truncateText,
} from "../utils/sentiment";
import "./History.css";

const listVariant = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.06 },
  },
};

const itemVariant = {
  hidden: { opacity: 0, x: -16 },
  visible: {
    opacity: 1,
    x: 0,
    transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] },
  },
};

export default function History({ refreshKey }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadHistory = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await fetchHistory();
      setItems(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(
        err.response?.data?.error ||
          "Could not load history. Make sure the backend is running."
      );
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadHistory();
  }, [loadHistory, refreshKey]);

  return (
    <section className="history" id="history">
      <div className="history__inner">
        <div className="history__header">
          <motion.span
            className="section-label"
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            History
          </motion.span>
          <motion.h2
            className="section-title"
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.08 }}
          >
            Recent analyses
          </motion.h2>
          <motion.p
            className="section-desc"
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.14 }}
          >
            Your last 20 reviews, saved automatically with timestamps and sentiment
            scores.
          </motion.p>
        </div>

        {loading && (
          <div className="history__loading">
            <span className="history__spinner" aria-hidden="true" />
            Loading history…
          </div>
        )}

        {!loading && error && <p className="history__error">{error}</p>}

        {!loading && !error && items.length === 0 && (
          <motion.div
            className="history__empty"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <span aria-hidden="true">📋</span>
            <p>No analyses yet. Run your first review above!</p>
          </motion.div>
        )}

        {!loading && !error && items.length > 0 && (
          <motion.ul
            className="history__list"
            variants={listVariant}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-40px" }}
          >
            {items.map((item) => (
              <motion.li
                key={item.id}
                className="history-item"
                variants={itemVariant}
              >
                <div className="history-item__main">
                  <div className="history-item__top">
                    <span
                      className={`sentiment-badge sentiment-badge--${item.sentiment}`}
                    >
                      <span aria-hidden="true">
                        {SENTIMENT_EMOJI[item.sentiment]}
                      </span>
                      {SENTIMENT_LABEL[item.sentiment] || item.sentiment}
                    </span>
                    <time className="history-item__time" dateTime={item.timestamp}>
                      {formatTimestamp(item.timestamp)}
                    </time>
                  </div>
                  <p className="history-item__text">{truncateText(item.text, 160)}</p>
                  {item.summary && (
                    <p className="history-item__summary">{item.summary}</p>
                  )}
                  {item.emotions?.length > 0 && (
                    <div className="history-item__tags">
                      {item.emotions.slice(0, 4).map((emotion) => (
                        <span key={emotion} className="history-item__tag">
                          {emotion}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
                <div className="history-item__confidence">
                  <span>{item.confidence}%</span>
                  <small>confidence</small>
                </div>
              </motion.li>
            ))}
          </motion.ul>
        )}
      </div>
    </section>
  );
}
