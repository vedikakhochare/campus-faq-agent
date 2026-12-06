"use client";

import { FormEvent, useState } from "react";
import type { FaqAnswer } from "@/lib/faq";

type Turn = {
  id: string;
  question: string;
  answer?: FaqAnswer;
  pending?: boolean;
};

const prompts = [
  "What are the Main Library hours on Sunday?",
  "How much does an official transcript cost?",
  "Can I host an overnight guest?",
  "What is the campus mascot?",
];

export function Chat() {
  const [question, setQuestion] = useState("");
  const [turns, setTurns] = useState<Turn[]>([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function ask(text: string) {
    const trimmed = text.trim();
    if (!trimmed || busy) return;

    const id = crypto.randomUUID();
    setQuestion("");
    setError("");
    setBusy(true);
    setTurns((current) => [...current, { id, question: trimmed, pending: true }]);

    try {
      const response = await fetch("/api/ask", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ question: trimmed }),
      });
      const payload = (await response.json()) as FaqAnswer & { error?: string };
      if (!response.ok) {
        throw new Error(payload.error || "The desk could not answer.");
      }
      setTurns((current) =>
        current.map((turn) => (turn.id === id ? { ...turn, pending: false, answer: payload } : turn)),
      );
    } catch (caught) {
      setTurns((current) => current.filter((turn) => turn.id !== id));
      setQuestion(trimmed);
      setError(caught instanceof Error ? caught.message : "The desk could not answer.");
    } finally {
      setBusy(false);
    }
  }

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    void ask(question);
  }

  return (
    <section className="desk">
      <div className="thread">
        {turns.length === 0 ? (
          <div className="empty">
            <h2>Ask the campus desk</h2>
            <p>
              Answers come only from Library, Registrar, Housing, and IT Help Desk documents.
              Anything else comes back as “I don’t know”.
            </p>
            <div className="prompts">
              {prompts.map((prompt) => (
                <button key={prompt} type="button" onClick={() => void ask(prompt)}>
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        ) : (
          turns.map((turn) => (
            <div className="turn" key={turn.id}>
              <div className="bubble user">{turn.question}</div>
              {turn.pending ? (
                <div className="bubble assistant pending">Checking the department documents…</div>
              ) : turn.answer ? (
                <div className={`bubble assistant${turn.answer.refused ? " refused" : ""}`}>
                  {turn.answer.answer}
                  {turn.answer.sources.map((source) => (
                    <span className="source" key={source.title}>
                      Source: {source.title} · {source.department}
                    </span>
                  ))}
                </div>
              ) : null}
            </div>
          ))
        )}
      </div>
      {error ? <p className="error">{error}</p> : null}
      <form className="composer" onSubmit={onSubmit}>
        <textarea
          value={question}
          placeholder="Ask about hours, deadlines, housing, or campus Wi-Fi"
          aria-label="Question"
          rows={2}
          maxLength={500}
          onChange={(event) => setQuestion(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.shiftKey) {
              event.preventDefault();
              void ask(question);
            }
          }}
        />
        <button type="submit" disabled={busy || question.trim().length === 0}>
          {busy ? "Asking" : "Ask"}
        </button>
      </form>
    </section>
  );
}
