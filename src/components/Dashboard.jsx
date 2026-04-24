import React, { useState } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  ScatterChart, Scatter, Cell, PieChart, Pie, Legend,
  AreaChart, Area,
} from 'recharts';
import {
  Music, Users, Disc, TrendingUp, Zap, Heart, Volume2,
  BarChart2, RefreshCw, Star, Clock, Mic2,
} from 'lucide-react';
import KpiCard from './KpiCard';
import ChartCard from './ChartCard';
import TopTracksTable from './TopTracksTable';
import { formatNumber, AUDIO_FEATURES } from '../utils/dataProcessor';
import styles from './Dashboard.module.css';

const PALETTE = [
  '#1DB954', '#8b5cf6', '#06b6d4', '#f59e0b',
  '#ec4899', '#6366f1', '#f43f5e', '#14b8a6',
  '#e879f9', '#fb923c', '#84cc16', '#f97316',
  '#a78bfa', '#34d399', '#60a5fa', '#fbbf24',
  '#f472b6', '#4ade80', '#38bdf8', '#c084fc',
];

/* ─── Custom Tooltip ─── */
function CustomTooltip({ active, payload, label, formatter }) {
  if (!active || !payload?.length) return null;
  return (
    <div className={styles.tooltip}>
      {label && <p className={styles.tooltipLabel}>{label}</p>}
      {payload.map((p, i) => (
        <p key={i} className={styles.tooltipItem} style={{ color: p.color || p.fill || '#fff' }}>
          <span>{p.name || p.dataKey}</span>
          <strong>{formatter ? formatter(p.value) : p.value}</strong>
        </p>
      ))}
    </div>
  );
}

export default function Dashboard({ data, fileName, onReset }) {
  const [activeTab, setActiveTab] = useState('overview');

  const tabs = [
    { id: 'overview', label: 'Overview', icon: BarChart2 },
    { id: 'genres', label: 'Genres', icon: Disc },
    { id: 'audio', label: 'Audio DNA', icon: Zap },
    { id: 'tracks', label: 'Top Tracks', icon: Star },
  ];

  return (
    <div className={styles.root}>
      {/* ─── Sidebar ─── */}
      <aside className={styles.sidebar}>
        <div className={styles.sidebarLogo}>
          <div className={styles.logoIcon}><Music size={20} /></div>
          <div>
            <span className={styles.logoName}>Spotify</span>
            <span className={styles.logoBadge}>Analytics</span>
          </div>
        </div>

        <nav className={styles.nav}>
          {tabs.map(tab => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                className={`${styles.navItem} ${activeTab === tab.id ? styles.navActive : ''}`}
                onClick={() => setActiveTab(tab.id)}
              >
                <Icon size={18} strokeWidth={activeTab === tab.id ? 2.5 : 2} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>

        <div className={styles.sidebarFooter}>
          <div className={styles.fileInfo}>
            <span className={styles.fileLabel}>Dataset</span>
            <span className={styles.fileName}>{fileName}</span>
            <span className={styles.fileSize}>{formatNumber(data.totalTracks)} tracks</span>
          </div>
          <button className={styles.resetBtn} onClick={onReset} title="Load new file">
            <RefreshCw size={14} />
            <span>New File</span>
          </button>
        </div>
      </aside>

      {/* ─── Main Content ─── */}
      <main className={styles.main}>
        {/* Header */}
        <header className={styles.header}>
          <div>
            <h1 className={styles.pageTitle}>
              {tabs.find(t => t.id === activeTab)?.label}
            </h1>
            <p className={styles.pageSubtitle}>
              {activeTab === 'overview' && 'Global insights across your entire music catalog'}
              {activeTab === 'genres' && 'Genre distribution and comparative audio DNA'}
              {activeTab === 'audio' && 'Deep dive into audio feature correlations'}
              {activeTab === 'tracks' && 'Your most popular tracks ranked by Spotify score'}
            </p>
          </div>
        </header>

        {/* Tab Content */}
        <div className={styles.content}>
          {activeTab === 'overview' && <OverviewTab data={data} />}
          {activeTab === 'genres' && <GenresTab data={data} />}
          {activeTab === 'audio' && <AudioTab data={data} />}
          {activeTab === 'tracks' && <TracksTab data={data} />}
        </div>
      </main>
    </div>
  );
}

/* ══════════════════════════════════════════════════ */
/*  OVERVIEW TAB                                      */
/* ══════════════════════════════════════════════════ */
function OverviewTab({ data }) {
  return (
    <div className={styles.tabContent}>
      {/* KPIs */}
      <div className={styles.kpiGrid}>
        <KpiCard icon={Music} title="Total Tracks" value={formatNumber(data.totalTracks)} subtitle="Unique songs" accent="green" delay={0} />
        <KpiCard icon={Users} title="Artists" value={formatNumber(data.uniqueArtists)} subtitle="Unique artists" accent="purple" delay={50} />
        <KpiCard icon={Disc} title="Genres" value={data.uniqueGenres} subtitle="Music categories" accent="cyan" delay={100} />
        <KpiCard icon={TrendingUp} title="Avg Popularity" value={data.avgPopularity} subtitle="Out of 100" accent="amber" delay={150} />
        <KpiCard icon={Mic2} title="Explicit" value={formatNumber(data.explicit)} subtitle={`${((data.explicit / data.totalTracks) * 100).toFixed(1)}% of tracks`} accent="rose" delay={200} />
        <KpiCard icon={Heart} title="Major Key" value={`${((data.major / data.totalTracks) * 100).toFixed(0)}%`} subtitle="vs Minor key" accent="pink" delay={250} />
      </div>

      {/* Charts row 1 */}
      <div className={styles.chartsGrid2}>
        <ChartCard title="Popularity Distribution" subtitle="How many tracks fall in each popularity bracket">
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={data.popularityDistribution} barCategoryGap="20%">
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
              <XAxis dataKey="range" tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={v => formatNumber(v)} />
              <Tooltip content={<CustomTooltip formatter={v => formatNumber(v)} />} cursor={{ fill: 'rgba(255,255,255,0.03)' }} />
              <Bar dataKey="count" name="Tracks" radius={[4, 4, 0, 0]}>
                {data.popularityDistribution.map((_, i) => (
                  <Cell key={i} fill={`hsl(${141 + i * 8}, 65%, ${35 + i * 3}%)`} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Tempo Distribution" subtitle="BPM ranges across all tracks">
          <ResponsiveContainer width="100%" height={260}>
            <AreaChart data={data.tempoBuckets}>
              <defs>
                <linearGradient id="tempoGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
              <XAxis dataKey="range" tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={v => formatNumber(v)} />
              <Tooltip content={<CustomTooltip formatter={v => formatNumber(v)} />} />
              <Area type="monotone" dataKey="count" name="Tracks" stroke="#8b5cf6" strokeWidth={2} fill="url(#tempoGrad)" />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      {/* Charts row 2 */}
      <div className={styles.chartsGrid3}>
        <ChartCard title="Musical Key Distribution" subtitle="Frequency of each musical key">
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={data.keyDistribution} barCategoryGap="15%">
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
              <XAxis dataKey="key" tick={{ fill: '#94a3b8', fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={v => formatNumber(v)} />
              <Tooltip content={<CustomTooltip formatter={v => formatNumber(v)} />} cursor={{ fill: 'rgba(255,255,255,0.03)' }} />
              <Bar dataKey="count" name="Tracks" radius={[3, 3, 0, 0]} fill="#1DB954" />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Track Duration" subtitle="Song length distribution">
          <ResponsiveContainer width="100%" height={240}>
            <PieChart>
              <Pie
                data={data.durationBuckets}
                dataKey="count"
                nameKey="range"
                cx="50%"
                cy="50%"
                innerRadius={55}
                outerRadius={90}
                paddingAngle={2}
              >
                {data.durationBuckets.map((_, i) => (
                  <Cell key={i} fill={PALETTE[i]} />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip formatter={v => formatNumber(v)} />} />
              <Legend iconType="circle" iconSize={8} formatter={v => <span style={{ color: '#94a3b8', fontSize: 12 }}>{v}</span>} />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Explicit Content" subtitle="Clean vs explicit tracks">
          <ResponsiveContainer width="100%" height={240}>
            <PieChart>
              <Pie
                data={[
                  { name: 'Clean', value: data.clean },
                  { name: 'Explicit', value: data.explicit },
                ]}
                dataKey="value"
                cx="50%"
                cy="50%"
                innerRadius={55}
                outerRadius={90}
                paddingAngle={3}
              >
                <Cell fill="#1DB954" />
                <Cell fill="#f43f5e" />
              </Pie>
              <Tooltip content={<CustomTooltip formatter={v => formatNumber(v)} />} />
              <Legend iconType="circle" iconSize={8} formatter={v => <span style={{ color: '#94a3b8', fontSize: 12 }}>{v}</span>} />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      {/* Global audio features radar */}
      <div className={styles.chartsGrid1}>
        <ChartCard title="Global Audio DNA" subtitle="Average audio features across all 114K tracks" fullWidth>
          <div className={styles.featureRadarWrap}>
            <ResponsiveContainer width="100%" height={340}>
              <RadarChart data={data.globalFeatures.map(f => ({ subject: f.label, value: f.value }))}>
                <PolarGrid stroke="rgba(255,255,255,0.06)" />
                <PolarAngleAxis dataKey="subject" tick={{ fill: '#94a3b8', fontSize: 12 }} />
                <PolarRadiusAxis angle={30} domain={[0, 1]} tick={{ fill: '#475569', fontSize: 10 }} />
                <Radar name="Avg" dataKey="value" stroke="#1DB954" fill="#1DB954" fillOpacity={0.18} strokeWidth={2} />
                <Tooltip content={<CustomTooltip />} />
              </RadarChart>
            </ResponsiveContainer>
            <div className={styles.featureLegend}>
              {data.globalFeatures.map(f => (
                <div key={f.key} className={styles.featureLegendItem}>
                  <div className={styles.featureDot} style={{ background: f.color }} />
                  <span className={styles.featureName}>{f.label}</span>
                  <span className={styles.featureVal}>{f.value}</span>
                  <div className={styles.featureBar}>
                    <div className={styles.featureBarFill} style={{ width: `${f.value * 100}%`, background: f.color }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </ChartCard>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════ */
/*  GENRES TAB                                        */
/* ══════════════════════════════════════════════════ */
function GenresTab({ data }) {
  return (
    <div className={styles.tabContent}>
      <ChartCard title="Top 20 Genres" subtitle="Track count by music genre" fullWidth>
        <ResponsiveContainer width="100%" height={380}>
          <BarChart data={data.genreDistribution} layout="vertical" barCategoryGap="12%">
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" horizontal={false} />
            <XAxis type="number" tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={v => formatNumber(v)} />
            <YAxis dataKey="genre" type="category" width={120} tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} tickLine={false} />
            <Tooltip content={<CustomTooltip formatter={v => `${formatNumber(v)} tracks`} />} cursor={{ fill: 'rgba(255,255,255,0.03)' }} />
            <Bar dataKey="count" name="Tracks" radius={[0, 4, 4, 0]}>
              {data.genreDistribution.map((_, i) => (
                <Cell key={i} fill={PALETTE[i % PALETTE.length]} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>

      <ChartCard title="Audio Features by Genre (Top 10)" subtitle="Comparative analysis of key audio characteristics" fullWidth>
        <ResponsiveContainer width="100%" height={360}>
          <BarChart data={data.genreFeatures} barCategoryGap="20%">
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
            <XAxis dataKey="genre" tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} tickLine={false} angle={-25} textAnchor="end" height={60} />
            <YAxis domain={[0, 1]} tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} tickLine={false} />
            <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.03)' }} />
            <Legend iconType="circle" iconSize={8} formatter={v => <span style={{ color: '#94a3b8', fontSize: 12 }}>{v}</span>} />
            <Bar dataKey="danceability" name="Danceability" fill="#1DB954" radius={[2, 2, 0, 0]} />
            <Bar dataKey="energy" name="Energy" fill="#8b5cf6" radius={[2, 2, 0, 0]} />
            <Bar dataKey="valence" name="Valence" fill="#f59e0b" radius={[2, 2, 0, 0]} />
            <Bar dataKey="acousticness" name="Acousticness" fill="#06b6d4" radius={[2, 2, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>

      {/* Genre radar comparison */}
      <ChartCard title="Genre Radar Comparison" subtitle="Audio profile overlay of top 5 genres">
        <div className={styles.genreRadarGrid}>
          {data.genreFeatures.slice(0, 5).map((g, i) => (
            <div key={g.genre} className={styles.genreRadarItem}>
              <div className={styles.genreRadarLabel} style={{ color: PALETTE[i] }}>{g.genre}</div>
              <ResponsiveContainer width="100%" height={180}>
                <RadarChart data={[
                  { subject: 'Dance', value: g.danceability },
                  { subject: 'Energy', value: g.energy },
                  { subject: 'Valence', value: g.valence },
                  { subject: 'Acoustic', value: g.acousticness },
                  { subject: 'Speech', value: g.speechiness },
                ]}>
                  <PolarGrid stroke="rgba(255,255,255,0.06)" />
                  <PolarAngleAxis dataKey="subject" tick={{ fill: '#94a3b8', fontSize: 10 }} />
                  <PolarRadiusAxis angle={30} domain={[0, 1]} tick={false} axisLine={false} />
                  <Radar dataKey="value" stroke={PALETTE[i]} fill={PALETTE[i]} fillOpacity={0.2} strokeWidth={1.5} />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          ))}
        </div>
      </ChartCard>

      <ChartCard title="Genre Share" subtitle="Percentage distribution of top 20 genres">
        <ResponsiveContainer width="100%" height={360}>
          <PieChart>
            <Pie
              data={data.genreDistribution}
              dataKey="count"
              nameKey="genre"
              cx="50%"
              cy="50%"
              outerRadius={120}
              paddingAngle={1}
            >
              {data.genreDistribution.map((_, i) => (
                <Cell key={i} fill={PALETTE[i % PALETTE.length]} />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip formatter={v => `${formatNumber(v)} tracks`} />} />
            <Legend
              layout="vertical"
              align="right"
              verticalAlign="middle"
              iconType="circle"
              iconSize={8}
              formatter={v => <span style={{ color: '#94a3b8', fontSize: 11 }}>{v}</span>}
            />
          </PieChart>
        </ResponsiveContainer>
      </ChartCard>
    </div>
  );
}

/* ══════════════════════════════════════════════════ */
/*  AUDIO TAB                                         */
/* ══════════════════════════════════════════════════ */
function AudioTab({ data }) {
  return (
    <div className={styles.tabContent}>
      {/* Scatter: Energy vs Valence */}
      <ChartCard title="Energy × Valence Correlation" subtitle="1,000 sampled tracks — how energetic vs emotional" fullWidth>
        <ResponsiveContainer width="100%" height={380}>
          <ScatterChart>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
            <XAxis dataKey="x" name="Energy" type="number" domain={[0, 1]} tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} tickLine={false} label={{ value: 'Energy →', position: 'insideBottomRight', fill: '#475569', fontSize: 11, offset: -10 }} />
            <YAxis dataKey="y" name="Valence" type="number" domain={[0, 1]} tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} tickLine={false} label={{ value: '← Valence', position: 'insideTopLeft', fill: '#475569', fontSize: 11, angle: -90, offset: 20 }} />
            <Tooltip
              cursor={{ strokeDasharray: '3 3', stroke: 'rgba(255,255,255,0.1)' }}
              content={({ active, payload }) => {
                if (!active || !payload?.length) return null;
                const d = payload[0]?.payload;
                return (
                  <div className={styles.tooltip}>
                    <p className={styles.tooltipLabel}>{d?.name}</p>
                    <p className={styles.tooltipItem}><span>Energy</span><strong>{d?.x}</strong></p>
                    <p className={styles.tooltipItem}><span>Valence</span><strong>{d?.y}</strong></p>
                    <p className={styles.tooltipItem} style={{ color: '#94a3b8' }}><span>Genre</span><strong>{d?.genre}</strong></p>
                  </div>
                );
              }}
            />
            <Scatter data={data.scatter} name="Tracks">
              {data.scatter.map((entry, i) => (
                <Cell key={i} fill={PALETTE[Math.floor(Math.random() * 6)]} fillOpacity={0.6} />
              ))}
            </Scatter>
          </ScatterChart>
        </ResponsiveContainer>
      </ChartCard>

      {/* Feature bars */}
      <ChartCard title="Average Audio Features" subtitle="Normalized values across all tracks (0–1 scale)" fullWidth>
        <div className={styles.featureBarList}>
          {data.globalFeatures.map(f => (
            <div key={f.key} className={styles.featureBarRow}>
              <span className={styles.featureBarName}>{f.label}</span>
              <div className={styles.featureBarTrack}>
                <div
                  className={styles.featureBarFillAnim}
                  style={{ width: `${f.value * 100}%`, background: `linear-gradient(90deg, ${f.color}aa, ${f.color})` }}
                />
              </div>
              <span className={styles.featureBarValue} style={{ color: f.color }}>{f.value}</span>
            </div>
          ))}
        </div>
      </ChartCard>

      <div className={styles.chartsGrid2}>
        <ChartCard title="Musical Mode Split" subtitle="Major vs Minor key preference">
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie
                data={[
                  { name: 'Major', value: data.major },
                  { name: 'Minor', value: data.minor },
                ]}
                dataKey="value"
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={100}
                paddingAngle={4}
                startAngle={90}
                endAngle={-270}
              >
                <Cell fill="#1DB954" />
                <Cell fill="#8b5cf6" />
              </Pie>
              <Tooltip content={<CustomTooltip formatter={v => formatNumber(v)} />} />
              <Legend iconType="circle" iconSize={8} formatter={v => <span style={{ color: '#94a3b8', fontSize: 12 }}>{v}</span>} />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Musical Key Frequency" subtitle="Which keys are most commonly used">
          <ResponsiveContainer width="100%" height={280}>
            <RadarChart data={data.keyDistribution}>
              <PolarGrid stroke="rgba(255,255,255,0.06)" />
              <PolarAngleAxis dataKey="key" tick={{ fill: '#94a3b8', fontSize: 11 }} />
              <PolarRadiusAxis angle={30} tick={{ fill: '#475569', fontSize: 9 }} tickFormatter={v => formatNumber(v)} />
              <Radar name="Tracks" dataKey="count" stroke="#06b6d4" fill="#06b6d4" fillOpacity={0.15} strokeWidth={2} />
              <Tooltip content={<CustomTooltip formatter={v => formatNumber(v)} />} />
            </RadarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════ */
/*  TRACKS TAB                                        */
/* ══════════════════════════════════════════════════ */
function TracksTab({ data }) {
  return (
    <div className={styles.tabContent}>
      <ChartCard title="Top 50 Tracks" subtitle="Ranked by Spotify popularity score" fullWidth>
        <TopTracksTable tracks={data.topTracks} />
      </ChartCard>

      <ChartCard title="Popularity Heatmap" subtitle="Danceability vs Energy for top 50 tracks" fullWidth>
        <ResponsiveContainer width="100%" height={320}>
          <ScatterChart>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
            <XAxis dataKey="danceability" name="Danceability" type="number" domain={[0, 1]} tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} tickLine={false} label={{ value: 'Danceability →', position: 'insideBottomRight', fill: '#475569', fontSize: 11, offset: -10 }} />
            <YAxis dataKey="energy" name="Energy" type="number" domain={[0, 1]} tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} tickLine={false} />
            <Tooltip
              cursor={{ strokeDasharray: '3 3' }}
              content={({ active, payload }) => {
                if (!active || !payload?.length) return null;
                const d = payload[0]?.payload;
                return (
                  <div className={styles.tooltip}>
                    <p className={styles.tooltipLabel}>{d?.name}</p>
                    <p className={styles.tooltipItem}><span>Popularity</span><strong>{d?.popularity}</strong></p>
                    <p className={styles.tooltipItem}><span>Energy</span><strong>{d?.energy?.toFixed(3)}</strong></p>
                    <p className={styles.tooltipItem}><span>Danceability</span><strong>{d?.danceability?.toFixed(3)}</strong></p>
                  </div>
                );
              }}
            />
            <Scatter data={data.topTracks} fill="#1DB954" fillOpacity={0.7}>
              {data.topTracks.map((t, i) => (
                <Cell key={i} fill={`hsl(${141 + (t.popularity - 50) * 4}, 65%, 50%)`} r={6} />
              ))}
            </Scatter>
          </ScatterChart>
        </ResponsiveContainer>
      </ChartCard>
    </div>
  );
}
