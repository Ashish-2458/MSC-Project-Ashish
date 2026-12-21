"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

const NOTES = [
  { src: "/note1.jpg", title: "Dialogue-Oriented Materials Modeling (Simulation Copilot)" },
  { src: "/note2.jpg", title: "Short Description — Starting Situation, Motivation & Goal" },
  { src: "/note3.jpg", title: "Abstract — What is this Project Actually Building?" },
  { src: "/note4.jpg", title: "Project Tasks — Domain Model, Dialogue Schema & RAG" },
];

const ZOOM_LEVELS = [1, 1.4, 1.85, 2.3];

export function NotesSection() {
  const [noteIdx, setNoteIdx] = useState(0);
  const [zoomIdx, setZoomIdx] = useState(0);
  const [rotation, setRotation] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const selectNote = useCallback((idx: number) => {
    setNoteIdx(idx);
    setZoomIdx(0);
    setRotation(0);
  }, []);

  const stepNote = useCallback(
    (dir: number) => {
      const next = (noteIdx + dir + NOTES.length) % NOTES.length;
      selectNote(next);
    },
    [noteIdx, selectNote]
  );

  const zoomIn = useCallback(() => {
    setZoomIdx((prev) => Math.min(ZOOM_LEVELS.length - 1, prev + 1));
  }, []);

  const zoomOut = useCallback(() => {
    setZoomIdx((prev) => Math.max(0, prev - 1));
  }, []);

  const resetView = useCallback(() => {
    setZoomIdx(0);
    setRotation(0);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;

      if (e.key === "Escape" && lightboxOpen) {
        setLightboxOpen(false);
        return;
      }
      if (e.key === "ArrowRight") stepNote(1);
      if (e.key === "ArrowLeft") stepNote(-1);
      if (e.key === "+" || e.key === "=") zoomIn();
      if (e.key === "-") zoomOut();
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lightboxOpen, stepNote, zoomIn, zoomOut]);

  const current = NOTES[noteIdx];
  const zoom = ZOOM_LEVELS[zoomIdx];
  const zoomPct = Math.round(zoom * 100);

  return (
    <>
      <div className="notes-page-wrap" id="notes">
        <div className="notes-page">
          {/* HEADER */}
          <div className="notes-header">
            <div className="section-label">Project Notes</div>
            <h2 className="section-title">Research Understanding</h2>
            <p className="section-desc" style={{ marginBottom: 0 }}>
              Hand-written study notes covering the full project — dialogue schema, RAG, domain ontologies, evaluation,
              and the abstract.
            </p>
          </div>

          {/* WORKSPACE: INDEX + VIEWER */}
          <div className="notes-workspace">
            {/* LEFT THUMBNAIL INDEX */}
            <aside className="notes-sidebar" aria-label="Study Notes Index">
              <div className="notes-sidebar-head">
                <span>Pages ({NOTES.length})</span>
                <span className="notes-kb-hint">Use ← → keys</span>
              </div>
              <div className="notes-thumb-list">
                {NOTES.map((note, idx) => {
                  const isActive = idx === noteIdx;
                  return (
                    <button
                      key={note.src}
                      type="button"
                      className={`notes-thumb-btn${isActive ? " active" : ""}`}
                      onClick={() => selectNote(idx)}
                      aria-current={isActive ? "true" : undefined}
                    >
                      <div className="notes-thumb-img-wrap">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={note.src} alt={`Thumbnail for Note ${idx + 1}`} />
                      </div>
                      <div className="notes-thumb-meta">
                        <span className="notes-thumb-num">Note 0{idx + 1}</span>
                        <span className="notes-thumb-title">{note.title}</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </aside>

            {/* MAIN DOCUMENT VIEWER */}
            <div className="notes-viewer-card">
              {/* TOOLBAR */}
              <div className="notes-toolbar">
                <div className="notes-toolbar-left">
                  <span className="notes-badge">
                    Note {noteIdx + 1} of {NOTES.length}
                  </span>
                  <span className="notes-current-title">{current.title}</span>
                </div>

                <div className="notes-toolbar-controls">
                  <div className="notes-control-group" role="group" aria-label="Zoom controls">
                    <button
                      type="button"
                      className="notes-tool-btn"
                      onClick={zoomOut}
                      disabled={zoomIdx === 0}
                      title="Zoom out (-)"
                      aria-label="Zoom out"
                    >
                      −
                    </button>
                    <span className="notes-zoom-val">{zoomPct}%</span>
                    <button
                      type="button"
                      className="notes-tool-btn"
                      onClick={zoomIn}
                      disabled={zoomIdx === ZOOM_LEVELS.length - 1}
                      title="Zoom in (+)"
                      aria-label="Zoom in"
                    >
                      +
                    </button>
                  </div>

                  <button
                    type="button"
                    className="notes-tool-btn"
                    onClick={() => setRotation((r) => (r + 90) % 360)}
                    title="Rotate 90°"
                    aria-label="Rotate note 90 degrees"
                  >
                    ↻
                  </button>

                  {(zoomIdx !== 0 || rotation !== 0) && (
                    <button
                      type="button"
                      className="notes-tool-btn text"
                      onClick={resetView}
                      title="Reset view"
                    >
                      Reset
                    </button>
                  )}

                  <button
                    type="button"
                    className="notes-tool-btn text primary"
                    onClick={() => setLightboxOpen(true)}
                    title="Open fullscreen view"
                  >
                    ⤢ Expand
                  </button>
                </div>
              </div>

              {/* VIEWPORT */}
              <div
                className={`notes-stage${zoom > 1 ? " zoomed" : ""}`}
                onClick={() => {
                  if (zoom === 1) setLightboxOpen(true);
                }}
                title={zoom === 1 ? "Click to open fullscreen view" : "Scroll to inspect zoomed note"}
              >
                <div
                  className="notes-stage-inner"
                  style={{
                    width: `${zoom * 100}%`,
                    minHeight: "100%",
                  }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={current.src}
                    alt={current.title}
                    className="notes-main-img"
                    style={{
                      transform: `rotate(${rotation}deg)`,
                      maxHeight: zoom === 1 ? "100%" : "none",
                      width: zoom === 1 ? "auto" : "100%",
                      maxWidth: zoom === 1 ? "100%" : "none",
                    }}
                  />
                </div>
              </div>

              {/* FOOTER CONTROLS */}
              <div className="notes-viewer-footer">
                <button type="button" className="notes-step-btn" onClick={() => stepNote(-1)}>
                  ← Previous Note
                </button>

                <div className="notes-dots" aria-label="Note pagination">
                  {NOTES.map((n, i) => (
                    <button
                      key={n.src}
                      type="button"
                      aria-label={`Go to Note ${i + 1}`}
                      className={`notes-dot${i === noteIdx ? " active" : ""}`}
                      onClick={() => selectNote(i)}
                    />
                  ))}
                </div>

                <button type="button" className="notes-step-btn primary" onClick={() => stepNote(1)}>
                  Next Note →
                </button>
              </div>
            </div>
          </div>

          {/* BOTTOM PAGE NAVIGATION */}
          <div className="page-next-bar" style={{ marginTop: "2.25rem" }}>
            <div className="page-next-meta">
              <span className="page-next-kicker">Next Section</span>
              <span className="page-next-sub">4-semester roadmap and editable weekly research progress log</span>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", flexWrap: "wrap" }}>
              <Link href="/demo" className="page-prev-btn">
                <span aria-hidden="true">←</span>
                <span>Live Demo</span>
              </Link>
              <Link href="/tracker" className="page-next-btn">
                <span>Continue to Tracker</span>
                <span aria-hidden="true">→</span>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* FULLSCREEN LIGHTBOX */}
      {lightboxOpen && (
        <div
          className="notes-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={current.title}
          onClick={() => setLightboxOpen(false)}
        >
          <div className="notes-lb-topbar" onClick={(e) => e.stopPropagation()}>
            <div className="notes-lb-title">
              <span className="notes-badge">
                Note {noteIdx + 1} / {NOTES.length}
              </span>
              <span>{current.title}</span>
            </div>
            <div className="notes-lb-actions">
              <button type="button" className="notes-lb-btn" onClick={zoomOut} disabled={zoomIdx === 0}>
                −
              </button>
              <span className="notes-lb-zoom">{zoomPct}%</span>
              <button
                type="button"
                className="notes-lb-btn"
                onClick={zoomIn}
                disabled={zoomIdx === ZOOM_LEVELS.length - 1}
              >
                +
              </button>
              <button
                type="button"
                className="notes-lb-btn"
                onClick={() => setRotation((r) => (r + 90) % 360)}
                title="Rotate 90°"
              >
                ↻
              </button>
              <button type="button" className="notes-lb-btn" onClick={() => stepNote(-1)}>
                ← Prev
              </button>
              <button type="button" className="notes-lb-btn" onClick={() => stepNote(1)}>
                Next →
              </button>
              <button
                type="button"
                className="notes-lb-btn close"
                onClick={() => setLightboxOpen(false)}
                aria-label="Close fullscreen viewer"
              >
                ✕ Close
              </button>
            </div>
          </div>

          <div className="notes-lb-body" onClick={(e) => e.stopPropagation()}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={current.src}
              alt={current.title}
              style={{
                transform: `rotate(${rotation}deg) scale(${zoom})`,
                transformOrigin: "center center",
              }}
            />
          </div>
        </div>
      )}
    </>
  );
}
