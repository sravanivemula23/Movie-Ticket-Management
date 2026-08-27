"use client";

import { useEffect, useState } from "react";

export default function AdminPage() {
  const [movies, setMovies] = useState([]);
  const [shows, setShows] = useState([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const [movieForm, setMovieForm] = useState({ movieName: "", genre: "" });
  const [showForm, setShowForm] = useState({
    movie: "",
    showDate: "",
    showTime: "",
    showType: "Standard",
    seatCapacity: 50,
    ticketPrice: 10
  });

  async function loadAll() {
    const [moviesRes, showsRes] = await Promise.all([
      fetch("/api/movies").then((r) => r.json()),
      fetch("/api/shows").then((r) => r.json())
    ]);
    setMovies(moviesRes.movies || []);
    setShows(showsRes.shows || []);
  }

  useEffect(() => {
    loadAll();
  }, []);

  async function addMovie(e) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const res = await fetch("/api/movies", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(movieForm)
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error);
      setMovieForm({ movieName: "", genre: "" });
      await loadAll();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function addShow(e) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const res = await fetch("/api/shows", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(showForm)
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error);
      setShowForm({ ...showForm, showDate: "", showTime: "" });
      await loadAll();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <section className="hero">
        <div className="hero-eyebrow">Staff Only</div>
        <h1>Box Office Admin</h1>
        <p>Maintain the Movie and Show data objects that power seat availability and pricing.</p>
      </section>

      {error && <div className="error-banner">{error}</div>}

      <div className="panel">
        <h2>Add a Movie</h2>
        <form onSubmit={addMovie}>
          <div className="grid-2">
            <div>
              <label htmlFor="movieName">Movie Name</label>
              <input
                id="movieName"
                required
                value={movieForm.movieName}
                onChange={(e) => setMovieForm({ ...movieForm, movieName: e.target.value })}
                placeholder="e.g. The Last Reel"
              />
            </div>
            <div>
              <label htmlFor="genre">Genre</label>
              <input
                id="genre"
                value={movieForm.genre}
                onChange={(e) => setMovieForm({ ...movieForm, genre: e.target.value })}
                placeholder="e.g. Thriller"
              />
            </div>
          </div>
          <button type="submit" disabled={busy}>
            Add Movie
          </button>
        </form>
      </div>

      <div className="panel">
        <h2>Add a Show</h2>
        <form onSubmit={addShow}>
          <label htmlFor="showMovie">Movie</label>
          <select
            id="showMovie"
            required
            value={showForm.movie}
            onChange={(e) => setShowForm({ ...showForm, movie: e.target.value })}
          >
            <option value="">Select a movie</option>
            {movies.map((m) => (
              <option key={m._id} value={m._id}>
                {m.movieName}
              </option>
            ))}
          </select>

          <div className="grid-2">
            <div>
              <label htmlFor="showDate">Show Date</label>
              <input
                id="showDate"
                type="date"
                required
                value={showForm.showDate}
                onChange={(e) => setShowForm({ ...showForm, showDate: e.target.value })}
              />
            </div>
            <div>
              <label htmlFor="showTime">Show Time</label>
              <input
                id="showTime"
                type="time"
                required
                value={showForm.showTime}
                onChange={(e) => setShowForm({ ...showForm, showTime: e.target.value })}
              />
            </div>
          </div>

          <div className="grid-2">
            <div>
              <label htmlFor="showType">Show Type</label>
              <select
                id="showType"
                value={showForm.showType}
                onChange={(e) => setShowForm({ ...showForm, showType: e.target.value })}
              >
                <option value="Standard">Standard</option>
                <option value="Premium">Premium</option>
                <option value="IMAX">IMAX</option>
                <option value="3D">3D</option>
              </select>
            </div>
            <div>
              <label htmlFor="ticketPrice">Ticket Price ($)</label>
              <input
                id="ticketPrice"
                type="number"
                min="0"
                step="0.5"
                required
                value={showForm.ticketPrice}
                onChange={(e) => setShowForm({ ...showForm, ticketPrice: e.target.value })}
              />
            </div>
          </div>

          <label htmlFor="seatCapacity">Seat Capacity</label>
          <input
            id="seatCapacity"
            type="number"
            min="1"
            required
            value={showForm.seatCapacity}
            onChange={(e) => setShowForm({ ...showForm, seatCapacity: e.target.value })}
          />

          <button type="submit" disabled={busy || movies.length === 0}>
            Add Show
          </button>
          {movies.length === 0 && <p className="helper-text">Add a movie first.</p>}
        </form>
      </div>

      <div className="panel">
        <h2>Shows &amp; Seat Availability</h2>
        {shows.length === 0 ? (
          <div className="empty-state">No shows scheduled yet.</div>
        ) : (
          shows.map((s) => (
            <div className="case-row" key={s._id}>
              <div className="case-row-main">
                <span className="case-row-title">{s.movie?.movieName}</span>
                <span className="case-row-id">
                  {s.showDate} &middot; {s.showTime} &middot; {s.showType} &middot; ${s.ticketPrice}
                </span>
              </div>
              <div className="case-row-right">
                <span className="badge neutral">
                  <span className="badge-dot" /> {s.availableSeats}/{s.seatCapacity} seats
                </span>
              </div>
            </div>
          ))
        )}
      </div>
    </>
  );
}
