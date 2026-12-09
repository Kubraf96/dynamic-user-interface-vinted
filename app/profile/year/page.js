import StartStoryLink from "@/components/year/StartStoryLink";
import styles from "./page.module.css";

export const metadata = {
  title: "Året der gik",
};

const milestones = [
  {
    year: 2026,
    title: "Se allerede nu",
    cta: "Start nu",
    href: "/profile/year/2026",
    theme: styles.dark,
    image: (
      <div className={styles.jeans}>
        <img src="/year/start/jeans-outline.svg" alt="" />
        <img src="/year/start/jeans.png" alt="" width="48.687" height="112.844" />
      </div>
    ),
  },
  {
    year: 2025,
    title: "Sammenlign med sidste år",
    cta: "Se igen",
    theme: styles.mint,
    image: (
      <div className={styles.boots}>
        <div>
          <img src="/year/start/boots.png" alt="" />
        </div>
      </div>
    ),
  },
  {
    year: 2024,
    title: "Havde du glemt 2024?",
    cta: "Kig tilbage på",
    theme: styles.lavender,
    image: (
      <img className={styles.cardigan} src="/year/start/cardigan.png" alt="" width="153" height="98" />
    ),
  },
];

export default function YearOverviewPage() {
  return (
    <main className={styles.page}>
      <div className={styles.content}>
        <p className={styles.intro}>Et tilbageblik på din rejse på Vinted</p>

        <ul className={styles.milestones}>
          {milestones.map((milestone) => (
            <li key={milestone.year} className={`${styles.milestone} ${milestone.theme}`}>
              <div className={styles.text}>
                <div className={styles.titles}>
                  <h2>{milestone.title}</h2>
                  <p>Året der gik {milestone.year}</p>
                </div>
                {milestone.href ? (
                  <StartStoryLink href={milestone.href} className={styles.cta}>
                    {milestone.cta}
                  </StartStoryLink>
                ) : (
                  <span className={styles.cta} aria-disabled="true" title="Kommer snart">
                    {milestone.cta}
                  </span>
                )}
              </div>
              {milestone.image}
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}
