// What people can do with what a plan builds: what this step is for, how far
// it's got, and each area as a card
import Link from "next/link";
import { Trail } from "../../../../components/frame/trail";
import { AboutStep } from "../../../../components/ui/about-step";
import { Counts } from "../../../../components/ui/counts";
import { PageTitle } from "../../../../components/ui/page-title";
import { Section } from "../../../../components/ui/section";
import { plural } from "../../../../lib/format";
import { AddToFeatures } from "../components/feature-list";
import { itemOf, type Area, type FeatureApiGroup } from "../features";
import { ALL_FEATURES, areaHref, planHref } from "../links";
import type { Plan } from "../plan";
import styles from "./features-screen.module.css";

/** What this page is for, a line each */
const RULES = [
  { name: "Only the intended flows.", says: "Errors and edge cases go in APIs and Essentials." },
  { name: "One line, starting with a verb.", says: "“Add a to-do”, not “To-do management”." },
  { name: "Linked to the APIs that build it,", says: "so you can see what's still to make." },
];

/** An area's first few, then how many more */
const SHOWN = 3;

type FeaturesScreenProps = { plan: Plan; areas: Area[]; apis: FeatureApiGroup[]; counts: { areas: number; all: number; live: number; withApi: number } };

export function FeaturesScreen({ plan, areas, apis, counts }: FeaturesScreenProps) {
  const { id, slug, name } = plan;
  const place = { id, slug, name };
  const choices = areas.map(({ id, name }) => ({ id, name }));
  const numbers = [
    { name: "Areas", count: counts.areas, of: "parts of the app" },
    { name: "Features", count: counts.all, of: "things someone can do" },
    { name: "Live", count: counts.live, of: "on the live site" },
    { name: "Have an API", count: counts.withApi, of: `of ${plural(counts.all, "feature")}` },
  ];
  return (
    <>
      <Trail steps={[{ name, href: planHref(slug) }, { name: "Features" }]} />
      <PageTitle title="Features">What people can do with {name}, area by area.</PageTitle>
      <AboutStep lead={`The things someone can do with ${name}: the flows it's meant to have, one line each, grouped by the part of the app where they happen.`} rules={RULES} />
      <Counts counts={numbers} />
      <Section
        title="Areas"
        action={
          <span className={styles.actions}>
            {counts.all > 0 && (
              <Link className={styles.all} href={areaHref(slug, ALL_FEATURES)}>
                See all features ›
              </Link>
            )}
            <AddToFeatures plan={place} areas={choices} apis={apis} />
          </span>
        }
      >
        {areas.length ? (
          <div className={styles.cards}>
            {areas.map((area) => {
              const more = area.items.length - SHOWN;
              return (
                <Link key={area.id} className={styles.card} href={areaHref(slug, area.id)} data-item={itemOf(id, area.id)}>
                  <span className={styles.name}>
                    {area.name}
                    <i aria-hidden="true">›</i>
                  </span>
                  {area.items.length ? (
                    <>
                      <span className={styles.count}>
                        <b>{area.items.length}</b> {area.items.length === 1 ? "feature" : "features"} · {area.done} live
                      </span>
                      <ul>
                        {area.items.slice(0, SHOWN).map((feature) => (
                          <li key={feature.id}>{feature.name}</li>
                        ))}
                        {more > 0 && <li className={styles.more}>and {more} more</li>}
                      </ul>
                    </>
                  ) : (
                    <span className={styles.none}>No features yet</span>
                  )}
                </Link>
              );
            })}
          </div>
        ) : (
          <div className={styles.nothing}>
            <b>No areas yet</b>
            <p>Add an area for each part of the app, like &ldquo;Home&rdquo; or &ldquo;Work&rdquo;, then a line for each thing someone can do there.</p>
          </div>
        )}
      </Section>
    </>
  );
}
