import Link from "next/link";

export default function HomePage() {
  return (
    <main style={{ maxWidth: 640, margin: "80px auto", padding: "0 24px", textAlign: "center" }}>
      <h1>Precendenza</h1>
      <p style={{ color: "#555" }}>
        AI-first use case prioritization and governance screening engine.
      </p>
      <div style={{ display: "flex", gap: 16, justifyContent: "center", marginTop: 32 }}>
        <Link
          href="/intake"
          style={{ padding: "12px 20px", background: "#111", color: "#fff", borderRadius: 8, textDecoration: "none" }}
        >
          Submit a use case
        </Link>
        <Link
          href="/history"
          style={{ padding: "12px 20px", background: "#fff", color: "#111", borderRadius: 8, textDecoration: "none", border: "1px solid #ccc" }}
        >
          View history
        </Link>
      </div>
    </main>
  );
}
