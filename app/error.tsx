"use client";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main className="wrap end"><div className="page-top"><h1 className="title">The machine jammed</h1><p className="lead" style={{ margin: "20px 0 32px" }}>The page could not be loaded. It is usually fine a moment later.</p><button className="btn" onClick={reset}>Try again</button></div></main>
  );
}
