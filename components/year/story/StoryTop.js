import Link from "next/link";
import styles from "./Story.module.css";

const CHAPTERS = 8;

/** Progress bar, title and close button. The current chapter fills up one step at a time. */
export default function StoryTop({ progress }) {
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
      <Link className={styles.close} href="/profile/year" aria-label="Luk Året der gik">
        <svg width="12" height="12" viewBox="0 0 12 12" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <path d="M0 0L12 12M12 0L0 12" />
        </svg>
      </Link>
    </header>
  );
}
