import React, { useState, useCallback } from 'react';
import './index.css';
import UploadScreen from './components/UploadScreen';
import Dashboard from './components/Dashboard';
import { useSpotifyData } from './hooks/useSpotifyData';
import { processData } from './utils/dataProcessor';

/* ─── Synthetic demo data generator ─────────────────────────────────────────── */
const GENRES = [
  'pop', 'rock', 'hip-hop', 'electronic', 'jazz', 'classical', 'country',
  'r&b', 'metal', 'indie', 'acoustic', 'latin', 'blues', 'soul', 'reggae',
  'punk', 'folk', 'dance', 'alternative', 'funk',
];
const ARTISTS = [
  'Taylor Swift', 'Drake', 'Ed Sheeran', 'Billie Eilish', 'The Weeknd',
  'Ariana Grande', 'Post Malone', 'Bad Bunny', 'Dua Lipa', 'Harry Styles',
  'Olivia Rodrigo', 'Kendrick Lamar', 'SZA', 'Bruno Mars', 'Beyoncé',
  'Eminem', 'Rihanna', 'Travis Scott', 'Doja Cat', 'Justin Bieber',
];
const TRACK_NAMES = [
  'Midnight Rain', 'Blinding Lights', 'Shape of You', 'Bad Guy', 'Levitating',
  'Watermelon Sugar', 'Good 4 U', 'Stay', 'Heat Waves', 'Industry Baby',
  'Peaches', 'Montero', 'Butter', 'Permission to Dance', 'Mood',
  'Laugh Now Cry Later', 'Dynamite', 'Savage Love', 'Drivers License', 'Positions',
  'Golden', 'Sunflower', 'Circles', 'Rockstar', 'Memories',
];

function rnd(min, max) { return Math.random() * (max - min) + min; }
function rndInt(min, max) { return Math.floor(rnd(min, max + 1)); }
function pick(arr) { return arr[rndInt(0, arr.length - 1)]; }

function generateDemoRows(n = 8000) {
  const rows = [];
  for (let i = 0; i < n; i++) {
    rows.push({
      track_id: `demo_${i}`,
      track_name: `${pick(TRACK_NAMES)} ${i > TRACK_NAMES.length ? `(${i})` : ''}`,
      artists: pick(ARTISTS),
      album_name: `Album ${rndInt(1, 100)}`,
      track_genre: pick(GENRES),
      popularity: rndInt(0, 100),
      duration_ms: rndInt(120000, 360000),
      explicit: Math.random() < 0.18,
      danceability: parseFloat(rnd(0.1, 0.99).toFixed(3)),
      energy: parseFloat(rnd(0.05, 0.99).toFixed(3)),
      valence: parseFloat(rnd(0.02, 0.99).toFixed(3)),
      acousticness: parseFloat(rnd(0.001, 0.99).toFixed(3)),
      speechiness: parseFloat(rnd(0.02, 0.5).toFixed(3)),
      instrumentalness: parseFloat(rnd(0, 0.9).toFixed(4)),
      liveness: parseFloat(rnd(0.05, 0.5).toFixed(3)),
      tempo: parseFloat(rnd(60, 210).toFixed(1)),
      key: rndInt(0, 11),
      mode: rndInt(0, 1),
      time_signature: 4,
      loudness: parseFloat(rnd(-30, -2).toFixed(1)),
    });
  }
  return rows;
}

export default function App() {
  const { status, data, error, progress, fileName, loadFile, loadFromURL, reset } = useSpotifyData();
  const [demoData, setDemoData] = useState(null);
  const [demoFileName, setDemoFileName] = useState(null);

  const handleFile = useCallback((file) => {
    setDemoData(null);
    loadFile(file);
  }, [loadFile]);

  const handleDemo = useCallback(() => {
    // Always generate synthetic demo data immediately (no network dependency)
    const rows = generateDemoRows(8000);
    const processed = processData(rows);
    setDemoData(processed);
    setDemoFileName('Demo Dataset (8K synthetic tracks)');
  }, []);

  const handleReset = useCallback(() => {
    reset();
    setDemoData(null);
    setDemoFileName(null);
  }, [reset]);

  // Determine what to show
  const isReady = status === 'ready' || demoData !== null;
  const activeData = demoData !== null ? demoData : data;
  const activeName = demoFileName !== null ? demoFileName : fileName;

  return isReady ? (
    <Dashboard data={activeData} fileName={activeName} onReset={handleReset} />
  ) : (
    <UploadScreen
      onFile={handleFile}
      onDemo={handleDemo}
      loading={status === 'loading'}
      error={error}
      progress={progress}
    />
  );
}
