import Papa from 'papaparse';

/**
 * Parses and processes the Spotify dataset CSV.
 * Samples up to MAX_ROWS for performance, then aggregates.
 */
export const MAX_ROWS = 114002;

export const AUDIO_FEATURES = [
  { key: 'danceability', label: 'Danceability', color: '#1DB954', unit: '' },
  { key: 'energy', label: 'Energy', color: '#8b5cf6', unit: '' },
  { key: 'valence', label: 'Valence (Mood)', color: '#f59e0b', unit: '' },
  { key: 'acousticness', label: 'Acousticness', color: '#06b6d4', unit: '' },
  { key: 'speechiness', label: 'Speechiness', color: '#ec4899', unit: '' },
  { key: 'instrumentalness', label: 'Instrumentalness', color: '#6366f1', unit: '' },
  { key: 'liveness', label: 'Liveness', color: '#f43f5e', unit: '' },
];

export const KEY_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

export function parseCSV(file) {
  return new Promise((resolve, reject) => {
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      dynamicTyping: true,
      complete: (results) => resolve(results.data),
      error: reject,
    });
  });
}

export function fetchAndParseCSV(url) {
  return new Promise((resolve, reject) => {
    Papa.parse(url, {
      header: true,
      skipEmptyLines: true,
      dynamicTyping: true,
      download: true,
      complete: (results) => resolve(results.data),
      error: reject,
    });
  });
}

export function processData(raw) {
  const data = raw.filter(r => r && r.track_name && r.track_genre);

  /* ───── KPIs ───── */
  const totalTracks = data.length;
  if (totalTracks === 0) return null;

  const uniqueArtists = new Set(data.flatMap(r => (r.artists || '').split(';').map(a => a.trim()))).size;
  const uniqueGenres = new Set(data.map(r => r.track_genre)).size;
  const avgPopularity = +(data.reduce((s, r) => s + (r.popularity || 0), 0) / totalTracks).toFixed(1);

  /* ───── Genre Distribution (top 20) ───── */
  const genreMap = {};
  data.forEach(r => {
    genreMap[r.track_genre] = (genreMap[r.track_genre] || 0) + 1;
  });
  const genreDistribution = Object.entries(genreMap)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 20)
    .map(([genre, count]) => ({ genre, count, pct: +((count / totalTracks) * 100).toFixed(1) }));

  /* ───── Audio Features per Genre (top 10) ───── */
  const top10Genres = genreDistribution.slice(0, 10).map(g => g.genre);
  const genreFeatureMap = {};
  data.forEach(r => {
    if (!top10Genres.includes(r.track_genre)) return;
    if (!genreFeatureMap[r.track_genre]) {
      genreFeatureMap[r.track_genre] = { count: 0, danceability: 0, energy: 0, valence: 0, acousticness: 0, speechiness: 0 };
    }
    const g = genreFeatureMap[r.track_genre];
    g.count++;
    g.danceability += r.danceability || 0;
    g.energy += r.energy || 0;
    g.valence += r.valence || 0;
    g.acousticness += r.acousticness || 0;
    g.speechiness += r.speechiness || 0;
  });
  const genreFeatures = Object.entries(genreFeatureMap).map(([genre, v]) => ({
    genre: genre.length > 14 ? genre.slice(0, 14) + '…' : genre,
    danceability: +(v.danceability / v.count).toFixed(3),
    energy: +(v.energy / v.count).toFixed(3),
    valence: +(v.valence / v.count).toFixed(3),
    acousticness: +(v.acousticness / v.count).toFixed(3),
    speechiness: +(v.speechiness / v.count).toFixed(3),
  }));

  /* ───── Popularity Distribution ───── */
  const buckets = Array.from({ length: 10 }, (_, i) => ({
    range: `${i * 10}–${i * 10 + 9}`,
    count: 0,
  }));
  data.forEach(r => {
    const idx = Math.min(Math.floor((r.popularity || 0) / 10), 9);
    buckets[idx].count++;
  });

  /* ───── Tempo Distribution ───── */
  const tempoBuckets = [
    { range: '< 80', min: 0, max: 80, count: 0 },
    { range: '80–100', min: 80, max: 100, count: 0 },
    { range: '100–120', min: 100, max: 120, count: 0 },
    { range: '120–140', min: 120, max: 140, count: 0 },
    { range: '140–160', min: 140, max: 160, count: 0 },
    { range: '> 160', min: 160, max: Infinity, count: 0 },
  ];
  data.forEach(r => {
    const t = r.tempo || 0;
    const b = tempoBuckets.find(b => t >= b.min && t < b.max);
    if (b) b.count++;
  });

  /* ───── Top Tracks by Popularity ───── */
  const topTracks = [...data]
    .filter(r => r.popularity > 0)
    .sort((a, b) => b.popularity - a.popularity)
    .slice(0, 50)
    .map(r => ({
      name: r.track_name,
      artists: r.artists,
      genre: r.track_genre,
      popularity: r.popularity,
      danceability: r.danceability,
      energy: r.energy,
      valence: r.valence,
      duration_ms: r.duration_ms,
      explicit: r.explicit,
    }));

  /* ───── Correlation: Energy vs Valence scatter (sampled 1000) ───── */
  const step = Math.max(1, Math.floor(data.length / 1000));
  const scatter = data
    .filter((_, i) => i % step === 0)
    .map(r => ({
      x: +(r.energy || 0).toFixed(3),
      y: +(r.valence || 0).toFixed(3),
      genre: r.track_genre,
      name: r.track_name,
    }));

  /* ───── Explicit vs Clean ───── */
  let explicit = 0, clean = 0;
  data.forEach(r => {
    if (r.explicit === true || r.explicit === 'True') explicit++;
    else clean++;
  });

  /* ───── Musical Key Distribution ───── */
  const keyCount = Array(12).fill(0);
  data.forEach(r => {
    if (r.key >= 0 && r.key < 12) keyCount[r.key]++;
  });
  const keyDistribution = keyCount.map((count, i) => ({ key: KEY_NAMES[i], count }));

  /* ───── Duration distribution ───── */
  const durationBuckets = [
    { range: '< 2min', count: 0 },
    { range: '2–3min', count: 0 },
    { range: '3–4min', count: 0 },
    { range: '4–5min', count: 0 },
    { range: '> 5min', count: 0 },
  ];
  data.forEach(r => {
    const ms = r.duration_ms || 0;
    const min = ms / 60000;
    if (min < 2) durationBuckets[0].count++;
    else if (min < 3) durationBuckets[1].count++;
    else if (min < 4) durationBuckets[2].count++;
    else if (min < 5) durationBuckets[3].count++;
    else durationBuckets[4].count++;
  });

  /* ───── Average audio features (global) ───── */
  const globalFeatures = AUDIO_FEATURES.map(f => ({
    ...f,
    value: +(data.reduce((s, r) => s + (r[f.key] || 0), 0) / totalTracks).toFixed(3),
  }));

  /* ───── Mode distribution ───── */
  let major = 0, minor = 0;
  data.forEach(r => {
    if (r.mode === 1) major++;
    else minor++;
  });

  return {
    totalTracks,
    uniqueArtists,
    uniqueGenres,
    avgPopularity,
    genreDistribution,
    genreFeatures,
    popularityDistribution: buckets,
    tempoBuckets,
    topTracks,
    scatter,
    explicit,
    clean,
    keyDistribution,
    durationBuckets,
    globalFeatures,
    major,
    minor,
  };
}

export function formatDuration(ms) {
  const min = Math.floor(ms / 60000);
  const sec = Math.floor((ms % 60000) / 1000);
  return `${min}:${sec.toString().padStart(2, '0')}`;
}

export function formatNumber(n) {
  if (n >= 1000000) return (n / 1000000).toFixed(1) + 'M';
  if (n >= 1000) return (n / 1000).toFixed(1) + 'K';
  return n.toString();
}
