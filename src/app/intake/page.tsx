"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import type { UseCaseRecord } from "@/lib/schemas";

export default function IntakePage() {
  const router = useRouter();
  const [record, setRecord] = useState<UseCaseRecord | null>(null);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetch("/api/use-cases", { method: "POST" })
      .then((res) => res.json())
      .then((data: UseCaseRecord) => setRecord(data));
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [record?.conversation.length]);

  async function sendMessage() {
    if (!input.trim() || !record || sending) return;
    setSending(true);
    const message = input;
    setInput("");

    const res = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ useCaseId: record.id, message }),
    });
    const updated: UseCaseRecord = await res.json();
    setRecord(updated);
    setSending(false);

    if (updated.status === "screened") {
      router.push(`/history/${updated.id}`);
    }
  }

  if (!record) {
    return <main style={{ maxWidth: 640, margin: "40px auto" }}>Loading…</main>;
  }

  return (
    <main style={{ maxWidth: 640, margin: "40px auto", padding: "0 24px" }}>
      <h2>Use case intake</h2>
      <div
        style={{
          background: "#fff",
          border: "1px solid #ddd",
          borderRadius: 8,
          padding: 16,
          height: 480,
          overflowY: "auto",
          display: "flex",
          flexDirection: "column",
          gap: 12,
        }}
      >
        {record.conversation.map((m, i) => (
          <div
            key={i}
            style={{
              alignSelf: m.role === "user" ? "flex-end" : "flex-start",
              background: m.role === "user" ? "#111" : "#f0f0f0",
              color: m.role === "user" ? "#fff" : "#111",
              padding: "8px 12px",
              borderRadius: 8,
              maxWidth: "80%",
              whiteSpace: "pre-wrap",
            }}
          >
            {m.content}
          </div>
        ))}
        <div ref={bottomRef} />
      </div>
      <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && sendMessage()}
          placeholder="Type your response…"
          disabled={sending}
          style={{ flex: 1, padding: 10, borderRadius: 8, border: "1px solid #ccc" }}
        />
        <button
          onClick={sendMessage}
          disabled={sending}
          style={{ padding: "10px 16px", background: "#111", color: "#fff", borderRadius: 8, border: "none" }}
        >
          {sending ? "…" : "Send"}
        </button>
      </div>
    </main>
  );
}
