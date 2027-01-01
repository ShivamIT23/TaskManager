import Link from "next/link";
import Navbar from "@taskShivManager/components/Home/NavBar";
import Footer from "@taskShivManager/components/Home/Footer";
import "./not-found.css";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col bg-white">
      <Navbar />
      <main className="ts404 flex-1" aria-labelledby="ts404-title">
        <div className="ts404-inner">
          <section className="ts404-copy">
            <div className="ts404-kicker">
              <span className="ts404-kicker-dot" />
              404 · Page not found
            </div>
            <h1 id="ts404-title" className="ts404-title">
              This page is
              <br />
              <span>off the board.</span>
            </h1>
            <p className="ts404-description">
              The page you&apos;re looking for may have moved, been deleted, or
              never existed. Let&apos;s get you back on track.
            </p>
            <div className="ts404-actions">
              <Link className="ts404-btn ts404-primary" href="/">
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z" />
                </svg>
                <span>Back to home</span>
              </Link>
              <Link className="ts404-btn ts404-secondary" href="/dashboard">
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <rect x="3" y="3" width="7" height="7" rx="1.5" />
                  <rect x="14" y="3" width="7" height="7" rx="1.5" />
                  <rect x="3" y="14" width="7" height="7" rx="1.5" />
                  <rect x="14" y="14" width="7" height="7" rx="1.5" />
                </svg>
                <span>Open workspace</span>
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M4 12h15m-6-6 6 6-6 6" />
                </svg>
              </Link>
            </div>
            <p className="ts404-note">
              Following a task link? Check it with your workspace admin.
            </p>
          </section>

          <section className="ts404-art" aria-hidden="true">
            <div className="ts404-orbit ts404-orbit-one" />
            <div className="ts404-orbit ts404-orbit-two" />
            <div className="ts404-board">
              <div className="ts404-board-top">
                <span className="ts404-board-name">
                  <span className="ts404-board-icon">
                    <svg
                      width="17"
                      height="17"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <rect x="3" y="4" width="18" height="16" rx="2.5" />
                      <path d="M9 4v16m6-16v16" />
                    </svg>
                  </span>
                  Workspace board
                </span>
                <span className="ts404-board-menu">···</span>
              </div>
              <div className="ts404-lanes">
                <div className="ts404-lane">
                  <div className="ts404-lane-title">
                    <i className="ts404-status-progress" />
                    In progress
                  </div>
                  <div className="ts404-small-card">
                    <div className="ts404-skeleton ts404-sk-id" />
                    <div className="ts404-skeleton ts404-sk-full" />
                    <div className="ts404-skeleton ts404-sk-medium" />
                    <div className="ts404-avatar-row">
                      <i />
                      <div className="ts404-skeleton ts404-sk-short" />
                    </div>
                  </div>
                  <div className="ts404-ghost">
                    <span />
                    <span />
                  </div>
                </div>
                <div className="ts404-lane ts404-lane-missing">
                  <div className="ts404-lane-title">
                    <i className="ts404-status-missing" />
                    Needs sign-off
                  </div>
                  <div className="ts404-placeholder" />
                </div>
                <div className="ts404-lane">
                  <div className="ts404-lane-title">
                    <i className="ts404-status-done" />
                    Signed off
                  </div>
                  <div className="ts404-small-card">
                    <div className="ts404-skeleton ts404-sk-id" />
                    <div className="ts404-skeleton ts404-sk-full" />
                    <div className="ts404-skeleton ts404-sk-medium" />
                    <div className="ts404-approved">
                      <svg
                        width="14"
                        height="14"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <path d="m5 12 4 4L19 6" />
                      </svg>
                      Approved
                    </div>
                  </div>
                  <div className="ts404-ghost">
                    <span />
                    <span />
                  </div>
                </div>
              </div>
            </div>
            <div className="ts404-lost-card">
              <div className="ts404-lost-top">
                <span className="ts404-search">
                  <svg
                    width="22"
                    height="22"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <circle cx="10.8" cy="10.8" r="6.3" />
                    <path d="m16 16 4 4" />
                  </svg>
                </span>
                <span className="ts404-lost-status">
                  <i />
                  Not found
                </span>
              </div>
              <div className="ts404-number">
                404<span>.</span>
              </div>
              <div className="ts404-divider" />
              <div className="ts404-lost-caption">
                <span>Missing page</span>
                <span>—</span>
              </div>
            </div>
            <div className="ts404-spark ts404-spark-one">+</div>
            <div className="ts404-spark ts404-spark-two">+</div>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
}
