"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function HomePage() {
  const router = useRouter();
  const [movies, setMovies] = useState([]);
  const [shows, setShows] = useState([]);
  const [cases, setCases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    customerName: "",
    customerEmail: "",
    movieId: "",
    showId: "",
    numberOfTickets: 1
  });

  async function loadAll() {
    setLoading(true);
    const [moviesRes, showsRes, casesRes] = await Promise.all([
      fetch("/api/movies").then((r) => r.json()),
      fetch("/api/shows").then((r) => r.json()),
      fetch("/api/bookings").then((r) => r.json())
    ]);
    setMovies(moviesRes.movies || []);
    setShows(showsRes.shows || []);
    setCases(casesRes.cases || []);
    setLoading(false);
  }

  useEffect(() => {
    loadAll();
  }, []);

  const showsForMovie = shows.filter((s) => s.movie?._id === form.movieId);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: form.customerName,
          customerEmail: form.customerEmail,
          movieId: form.movieId,
          showId: form.showId,
          numberOfTickets: Number(form.numberOfTickets)
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Something went wrong.");
      router.push(`/booking/${data.bookingCase._id}`);
    } catch (err) {
      setError(err.message);
      setSubmitting(false);
    }
  }

  return (
    <>
      <section className="hero">
        <div className="hero-eyebrow">CineWave Entertainment</div>
        <h1>Book your seats.</h1>
        <p>
          Submit a ticket request, we'll check seat availability, calculate your total, and confirm the
          booking before a single seat is held.
        </p>
      </section>

      <div className="panel">
        <h2>New Booking Request</h2>
        {error && <div className="error-banner">{error}</div>}

        {loading ? (
          <p className="helper-text">Loading movies and showtimes&hellip;</p>
        ) : movies.length === 0 ? (
          <p className="helper-text">
            No movies or shows are set up yet. Add some from{" "}
            <a href="/admin" style={{ color: "var(--color-marquee)" }}>
              Box Office Admin
            </a>{" "}
            first.
          </p>
        ) : (
          <form onSubmit={handleSubmit}>
            <div className="grid-2">
              <div>
                <label htmlFor="customerName">Your Name</label>
                <input
                  id="customerName"
                  required
                  value={form.customerName}
                  onChange={(e) => setForm({ ...form, customerName: e.target.value })}
                  placeholder="e.g. Priya Rao"
                />
              </div>
              <div>
                <label htmlFor="customerEmail">Email</label>
                <input
                  id="customerEmail"
                  type="email"
                  required
                  value={form.customerEmail}
                  onChange={(e) => setForm({ ...form, customerEmail: e.target.value })}
                  placeholder="you@example.com"
                />
              </div>
            </div>

            <div className="grid-2">
              <div>
                <label htmlFor="movie">Movie Name</label>
                <select
                  id="movie"
                  required
                  value={form.movieId}
                  onChange={(e) => setForm({ ...form, movieId: e.target.value, showId: "" })}
                >
                  <option value="">Select a movie</option>
                  {movies.map((m) => (
                    <option key={m._id} value={m._id}>
                      {m.movieName}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="show">Show Date &amp; Time</label>
                <select
                  id="show"
                  required
                  disabled={!form.movieId}
                  value={form.showId}
                  onChange={(e) => setForm({ ...form, showId: e.target.value })}
                >
                  <option value="">{form.movieId ? "Select a showtime" : "Choose a movie first"}</option>
                  {showsForMovie.map((s) => (
                    <option key={s._id} value={s._id}>
                      {s.showDate} &middot; {s.showTime} &middot; {s.showType} &middot; ${s.ticketPrice}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <label htmlFor="tickets">Number of Tickets</label>
            <input
              id="tickets"
              type="number"
              min="1"
              max="10"
              required
              value={form.numberOfTickets}
              onChange={(e) => setForm({ ...form, numberOfTickets: e.target.value })}
            />

            <div className="btn-row">
              <button type="submit" disabled={submitting}>
                {submitting ? "Submitting…" : "Submit Booking Request"}
              </button>
            </div>
          </form>
        )}
      </div>

      <div className="panel">
        <h2>Your Bookings</h2>
        {cases.length === 0 ? (
          <div className="empty-state">No booking requests yet. Submit one above to get started.</div>
        ) : (
          cases.map((c) => (
            <div className="case-row" key={c._id}>
              <div className="case-row-main">
                <span className="case-row-title">{c.movie?.movieName || "Unknown Movie"}</span>
                <span className="case-row-id">
                  {c.caseId} &middot; {c.show?.showDate} {c.show?.showTime}
                </span>
              </div>
              <div className="case-row-right">
                <StatusBadge status={c.status} bookingConfirmationStatus={c.bookingConfirmationStatus} />
                <button className="secondary" onClick={() => router.push(`/booking/${c._id}`)}>
                  Open
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </>
  );
}

function StatusBadge({ status, bookingConfirmationStatus }) {
  if (status === "Resolved-Confirmed") {
    return (
      <span className="badge good">
        <span className="badge-dot" /> Confirmed
      </span>
    );
  }
  if (status === "Resolved-Cancelled") {
    return (
      <span className="badge bad">
        <span className="badge-dot" /> Cancelled
      </span>
    );
  }
  return (
    <span className="badge neutral">
      <span className="badge-dot" /> In Progress
    </span>
  );
}
