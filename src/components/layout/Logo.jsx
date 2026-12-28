import { Link } from 'react-router-dom';
import styles from './Shell.module.css';

export function LogoMark({ size = 38 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 36 36" aria-hidden="true" focusable="false">
      <rect width="36" height="36" rx="11" fill="#0ea5e9" />
      <circle cx="29" cy="7" r="3" fill="#fde68a" />
      <circle cx="11.5" cy="12" r="3.6" fill="#082f49" />
      <circle cx="24.5" cy="12" r="3.6" fill="#082f49" />
      <circle cx="18" cy="20" r="9.5" fill="#ffffff" />
      <ellipse cx="14.4" cy="19" rx="2.2" ry="2.7" fill="#082f49" transform="rotate(-16 14.4 19)" />
      <ellipse cx="21.6" cy="19" rx="2.2" ry="2.7" fill="#082f49" transform="rotate(16 21.6 19)" />
      <circle cx="14.8" cy="18.5" r="0.8" fill="#ffffff" />
      <circle cx="21.2" cy="18.5" r="0.8" fill="#ffffff" />
      <ellipse cx="18" cy="23.8" rx="1.7" ry="1.1" fill="#082f49" />
    </svg>
  );
}

export default function Logo({ to = '/', compact, tagline }) {
  return (
    <Link to={to} className={styles.logo} aria-label="GoodPanda home">
      <LogoMark size={compact ? 34 : 38} />
      {!compact && (
        <span className={styles.brandText}>
          <span className={styles.wordmark}>
            Good<span>Panda</span>
          </span>
          {tagline && <span className={styles.tagline}>{tagline}</span>}
        </span>
      )}
    </Link>
  );
}
