import React, { useState } from 'react';
import { Upload, Music, Loader2, AlertCircle } from 'lucide-react';
import styles from './UploadScreen.module.css';

export default function UploadScreen({ onFile, onDemo, loading, error, progress }) {
  const [dragging, setDragging] = useState(false);

  function handleDrop(files) {
    if (files[0]) onFile(files[0]);
  }

  return (
    <div className={styles.root}>
      {/* Background orbs */}
      <div className={styles.orb1} />
      <div className={styles.orb2} />
      <div className={styles.orb3} />

      <div className={styles.content}>
        {/* Logo */}
        <div className={styles.logo}>
          <div className={styles.logoIcon}>
            <Music size={28} />
          </div>
          <div>
            <span className={styles.logoText}>Spotify</span>
            <span className={styles.logoBadge}>Analytics</span>
          </div>
        </div>

        <h1 className={styles.heading}>
          Explore Your Music Universe
        </h1>
        <p className={styles.sub}>
          Upload the Spotify dataset CSV to unlock deep insights across genres, audio features, and music trends.
        </p>

        {loading ? (
          <div className={styles.loadingBox}>
            <Loader2 size={36} className={styles.spinner} />
            <p className={styles.loadingText}>Processing dataset…</p>
            <div className={styles.progressBar}>
              <div className={styles.progressFill} style={{ width: `${progress}%` }} />
            </div>
            <span className={styles.progressLabel}>{progress}%</span>
          </div>
        ) : (
          <>
            <DropZone onDrop={handleDrop} dragging={dragging} setDragging={setDragging} />

            {error && (
              <div className={styles.error}>
                <AlertCircle size={16} />
                <span>{error}</span>
              </div>
            )}

            <div className={styles.divider}>
              <span>or</span>
            </div>

            <button className={styles.demoBtn} onClick={onDemo}>
              <Music size={16} />
              Load Demo Dataset
            </button>

            <p className={styles.hint}>
              Supports the Kaggle "Spotify Tracks Dataset" CSV (~114K tracks)
            </p>
          </>
        )}
      </div>
    </div>
  );
}

function DropZone({ onDrop, dragging, setDragging }) {
  function handleDragOver(e) { e.preventDefault(); setDragging(true); }
  function handleDragLeave() { setDragging(false); }
  function handleDrop(e) {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) onDrop([file]);
  }
  function handleChange(e) {
    const file = e.target.files[0];
    if (file) onDrop([file]);
  }

  return (
    <label
      className={`${styles.dropzone} ${dragging ? styles.dragging : ''}`}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      <input type="file" accept=".csv" onChange={handleChange} className={styles.hiddenInput} />
      <div className={styles.dropIcon}>
        <Upload size={24} />
      </div>
      <p className={styles.dropTitle}>Drop your CSV here</p>
      <p className={styles.dropSub}>or click to browse files</p>
    </label>
  );
}
