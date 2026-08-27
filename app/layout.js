import "./globals.css";

export const metadata = {
  title: "CineWave Entertainment - Ticket Booking",
  description: "Movie Ticket Booking Management for CineWave Entertainment"
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="true" />
        <link
          href="https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Inter:wght@400;500;600;700&family=Space+Mono:wght@400;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <div className="film-strip film-strip-top" aria-hidden="true" />
        <header className="site-header">
          <a className="brand" href="/">
            <span className="brand-mark">CW</span>
            <span className="brand-name">CineWave Entertainment</span>
          </a>
          <nav className="site-nav">
            <a href="/">Book Tickets</a>
            <a href="/admin">Box Office Admin</a>
          </nav>
        </header>
        <main>{children}</main>
        <footer className="site-footer">
          <span>CineWave Entertainment &middot; Booking Support Team</span>
        </footer>
        <div className="film-strip film-strip-bottom" aria-hidden="true" />
      </body>
    </html>
  );
}
