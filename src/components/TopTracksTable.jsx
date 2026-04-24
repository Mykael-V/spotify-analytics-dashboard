import React, { useState } from 'react';
import { formatDuration } from '../utils/dataProcessor';
import styles from './TopTracksTable.module.css';

const PAGE_SIZE = 15;

export default function TopTracksTable({ tracks }) {
  const [page, setPage] = useState(0);
  const [search, setSearch] = useState('');

  const filtered = tracks.filter(t =>
    t.name?.toLowerCase().includes(search.toLowerCase()) ||
    t.artists?.toLowerCase().includes(search.toLowerCase()) ||
    t.genre?.toLowerCase().includes(search.toLowerCase())
  );

  const total = Math.ceil(filtered.length / PAGE_SIZE);
  const slice = filtered.slice(page * PAGE_SIZE, page * PAGE_SIZE + PAGE_SIZE);

  function bar(value, color = '#1DB954') {
    return (
      <div className={styles.miniBar}>
        <div className={styles.miniBarFill} style={{ width: `${value * 100}%`, background: color }} />
      </div>
    );
  }

  return (
    <div className={styles.wrap}>
      {/* Search */}
      <div className={styles.controls}>
        <input
          className={styles.search}
          placeholder="Search tracks, artists, genres…"
          value={search}
          onChange={e => { setSearch(e.target.value); setPage(0); }}
        />
        <span className={styles.count}>{filtered.length} results</span>
      </div>

      {/* Table */}
      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>#</th>
              <th>Track</th>
              <th>Artist</th>
              <th>Genre</th>
              <th>Popularity</th>
              <th>Dance</th>
              <th>Energy</th>
              <th>Valence</th>
              <th>Duration</th>
              <th>E</th>
            </tr>
          </thead>
          <tbody>
            {slice.map((t, i) => (
              <tr key={i} className={styles.row}>
                <td className={styles.rank}>{page * PAGE_SIZE + i + 1}</td>
                <td className={styles.trackName} title={t.name}>{t.name}</td>
                <td className={styles.artist} title={t.artists}>{t.artists?.split(';')[0]}</td>
                <td><span className={styles.genreTag}>{t.genre}</span></td>
                <td>
                  <div className={styles.popWrap}>
                    <span className={styles.popScore}>{t.popularity}</span>
                    {bar(t.popularity / 100, '#1DB954')}
                  </div>
                </td>
                <td>{bar(t.danceability, '#8b5cf6')}</td>
                <td>{bar(t.energy, '#f59e0b')}</td>
                <td>{bar(t.valence, '#06b6d4')}</td>
                <td className={styles.duration}>{formatDuration(t.duration_ms)}</td>
                <td>{t.explicit ? <span className={styles.explicit}>E</span> : null}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {total > 1 && (
        <div className={styles.pagination}>
          <button className={styles.pageBtn} disabled={page === 0} onClick={() => setPage(p => p - 1)}>←</button>
          <span className={styles.pageInfo}>Page {page + 1} / {total}</span>
          <button className={styles.pageBtn} disabled={page >= total - 1} onClick={() => setPage(p => p + 1)}>→</button>
        </div>
      )}
    </div>
  );
}
