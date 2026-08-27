export default function NotFound() {
  return (
    <section className="hero">
      <div className="hero-eyebrow">404</div>
      <h1>Wrong screen.</h1>
      <p>
        This page doesn&apos;t exist. Head back to{" "}
        <a href="/" style={{ color: "var(--color-marquee)" }}>
          Book Tickets
        </a>{" "}
        to continue.
      </p>
    </section>
  );
}
