import Link from "next/link";
import styles from "./Story.module.css";

const CHAPTERS = 8;

/** Progress bar, title and close button. The current chapter fills up one step at a time. */
export default function StoryTop({ progress, muted, onToggleMuted }) {
  return (
    <header className={styles.top}>
      <div
        className={styles.progress}
        role="progressbar"
        aria-label="Året der gik"
        aria-valuemin={0}
        aria-valuemax={CHAPTERS}
        aria-valuenow={progress.chapter}
      >
        {Array.from({ length: CHAPTERS }, (_, i) => {
          const chapter = i + 1;
          if (chapter !== progress.chapter) {
            return <span key={chapter} className={styles.segment}>{chapter < progress.chapter && <span />}</span>;
          }
          return (
            <span key={chapter} className={styles.segment}>
              <span
                key={progress.step}
                className={styles.filling}
                style={{ "--from": (progress.step - 1) / progress.steps, "--to": progress.step / progress.steps }}
              />
            </span>
          );
        })}
      </div>
      <p className={styles.brand}>
        <strong>Vinted</strong> Året der gik
      </p>
      <button
        type="button"
        className={styles.sound}
        onClick={onToggleMuted}
        aria-pressed={!muted}
        aria-label={muted ? "Slå musik til" : "Slå musik fra"}
      >
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M3 7.5h3l4-3.5v12l-4-3.5H3z" fill="currentColor" />
          {muted ? <path d="M13.5 7.5l5 5M18.5 7.5l-5 5" /> : <path d="M13.5 7a4 4 0 010 6M15.8 4.8a7 7 0 010 10.4" />}
        </svg>
      </button>
      <Link className={styles.close} href="/profile/year" aria-label="Luk Året der gik">
        <svg width="12" height="12" viewBox="0 0 12 12" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <path d="M0 0L12 12M12 0L0 12" />
        </svg>
      </Link>
    </header>
  );
}
