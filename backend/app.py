import json
import os
import re
import sqlite3
from datetime import datetime, timezone

from dotenv import load_dotenv
from flask import Flask, jsonify, request
from flask_cors import CORS
from openai import OpenAI

load_dotenv()

app = Flask(__name__)
CORS(app)

DATABASE = "reviewlens.db"
OPENROUTER_BASE_URL = "https://openrouter.ai/api/v1"
MODEL = "google/gemma-3-4b-it"


def get_db():
    conn = sqlite3.connect(DATABASE)
    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    with get_db() as conn:
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS analyses (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                text TEXT NOT NULL,
                sentiment TEXT NOT NULL,
                confidence INTEGER NOT NULL,
                emotions TEXT NOT NULL,
                summary TEXT NOT NULL,
                created_at TEXT NOT NULL
            )
            """
        )
        conn.commit()


def save_analysis(text, sentiment, confidence, emotions, summary):
    created_at = datetime.now(timezone.utc).isoformat()
    with get_db() as conn:
        conn.execute(
            """
            INSERT INTO analyses (text, sentiment, confidence, emotions, summary, created_at)
            VALUES (?, ?, ?, ?, ?, ?)
            """,
            (text, sentiment, confidence, json.dumps(emotions), summary, created_at),
        )
        conn.commit()


def get_history(limit=20):
    with get_db() as conn:
        rows = conn.execute(
            """
            SELECT id, text, sentiment, confidence, emotions, summary, created_at
            FROM analyses
            ORDER BY id DESC
            LIMIT ?
            """,
            (limit,),
        ).fetchall()

    return [
        {
            "id": row["id"],
            "text": row["text"],
            "sentiment": row["sentiment"],
            "confidence": row["confidence"],
            "emotions": json.loads(row["emotions"]),
            "summary": row["summary"],
            "timestamp": row["created_at"],
        }
        for row in rows
    ]


def parse_model_json(raw_text):
    text = raw_text.strip()
    fence_match = re.search(r"```(?:json)?\s*(.*?)\s*```", text, re.DOTALL)
    if fence_match:
        text = fence_match.group(1).strip()
    return json.loads(text)


def validate_analysis(result):
    sentiment = result.get("sentiment")
    if sentiment not in {"positive", "negative", "neutral"}:
        raise ValueError("Invalid sentiment value from model")

    confidence = result.get("confidence")
    if isinstance(confidence, float):
        confidence = int(confidence)
    if not isinstance(confidence, int) or not 0 <= confidence <= 100:
        raise ValueError("Invalid confidence value from model")

    emotions = result.get("emotions")
    if not isinstance(emotions, list) or not all(isinstance(e, str) for e in emotions):
        raise ValueError("Invalid emotions value from model")

    summary = result.get("summary")
    if not isinstance(summary, str) or not summary.strip():
        raise ValueError("Invalid summary value from model")

    return {
        "sentiment": sentiment,
        "confidence": confidence,
        "emotions": emotions,
        "summary": summary.strip(),
    }


def get_openrouter_client():
    api_key = os.environ.get("OPENROUTER_API_KEY")
    if not api_key:
        raise RuntimeError("OPENROUTER_API_KEY is not set")

    return OpenAI(base_url=OPENROUTER_BASE_URL, api_key=api_key)


def analyze_text(text):
    client = get_openrouter_client()

    prompt = f"""Analyze the sentiment of the following text.

Return ONLY valid JSON with this exact structure (no markdown, no extra text):
{{
  "sentiment": "positive" or "negative" or "neutral",
  "confidence": <integer from 0 to 100>,
  "emotions": ["emotion1", "emotion2"],
  "summary": "one line explanation"
}}

Text to analyze:
{text}"""

    response = client.chat.completions.create(
        model=MODEL,
        max_tokens=1024,
        messages=[{"role": "user", "content": prompt}],
    )

    raw = response.choices[0].message.content
    parsed = parse_model_json(raw)
    return validate_analysis(parsed)


@app.route("/analyze", methods=["POST"])
def analyze():
    data = request.get_json(silent=True)
    if not data or "text" not in data:
        return jsonify({"error": "Request body must include 'text'"}), 400

    text = data["text"]
    if not isinstance(text, str) or not text.strip():
        return jsonify({"error": "'text' must be a non-empty string"}), 400

    text = text.strip()

    try:
        result = analyze_text(text)
    except RuntimeError as exc:
        return jsonify({"error": str(exc)}), 500
    except (json.JSONDecodeError, ValueError, KeyError, IndexError) as exc:
        return jsonify({"error": f"Failed to parse analysis: {exc}"}), 502
    except Exception as exc:
        if exc.__class__.__module__.startswith("openai"):
            return jsonify({"error": f"OpenRouter API error: {exc}"}), 502
        raise

    save_analysis(
        text=text,
        sentiment=result["sentiment"],
        confidence=result["confidence"],
        emotions=result["emotions"],
        summary=result["summary"],
    )

    return jsonify(result)


@app.route("/history", methods=["GET"])
def history():
    return jsonify(get_history(20))


init_db()

if __name__ == "__main__":
    app.run(host='0.0.0.0',port=5000,debug=False)
