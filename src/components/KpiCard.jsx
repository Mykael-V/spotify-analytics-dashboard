import React from 'react';
import styles from './KpiCard.module.css';

export default function KpiCard({ icon: Icon, title, value, subtitle, accent = 'green', delay = 0 }) {
  return (
    <div
      className={`${styles.card} ${styles[accent]}`}
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className={styles.iconWrap}>
        <Icon size={20} strokeWidth={2} />
      </div>
      <div className={styles.body}>
        <span className={styles.title}>{title}</span>
        <span className={styles.value}>{value}</span>
        {subtitle && <span className={styles.subtitle}>{subtitle}</span>}
      </div>
      <div className={styles.glow} />
    </div>
  );
}
