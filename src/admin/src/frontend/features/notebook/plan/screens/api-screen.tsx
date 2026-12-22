// One API: what it does, who can call it, what it touches, and what it's sent and answers
import Link from "next/link";
import type { ReactNode } from "react";
import { Trail } from "../../../../components/frame/trail";
import { ActionLine } from "../../../../components/ui/action-line";
import { PageTitle } from "../../../../components/ui/page-title";
import { Pill } from "../../../../components/ui/pill";
import { PreviousNext } from "../../../../components/ui/previous-next";
import { Empty, Section } from "../../../../components/ui/section";
import { errorsOf, isWebhook, METHODS, WHO, type Api, type ApiLine } from "../apis";
import { EditApi, type ApiChoices } from "../components/api-forms";
import { plural } from "../../../../lib/format";
import { apiGroupHref, apiHref, apisHref, areaHref, dependenciesHref, planHref, settingsHref, tableHref } from "../links";
import { statusOf, type Plan } from "../plan";
import styles from "./api-screen.module.css";

type ApiScreenProps = {
  plan: Plan;
  group: { id: string; name: string };
  api: Api;
  /** The name of the dependency that calls it */
  sentBy: string | null;
  /** The name of the secret setting it's checked with */
  checkedWith: string | null;
  /** The features it builds */
  features: { id: string; areaId: string; name: string; live: boolean }[];
  choices: ApiChoices;
  previous?: ApiLine;
  next?: ApiLine;
  place: { at: number; of: number };
};

/** A strip of facts: a name over each value */
function Facts({ facts }: { facts: { name: string; value: ReactNode }[] }) {
  return (
    <dl className={styles.facts}>
      {facts.map(({ name, value }) => (
        <div key={name}>
          <dt>{name}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}

export function ApiScreen({ plan, group, api, sentBy, checkedWith, features, choices, previous, next, place }: ApiScreenProps) {
  const { id, slug, name } = plan;
  const status = statusOf(api.live);
  const none = (said: string) => <i>{said}</i>;
  const tables = (names: string[]) =>
    names.length
      ? names.map((table) => (
          <Link key={table} href={tableHref(slug, table)} className={styles.chip}>
            {table}
          </Link>
        ))
      : none("Nothing");
  const facts = [
    { name: "Who can call it", value: WHO[api.who] },
    { name: "Group", value: <Link href={apiGroupHref(slug, group.id)}>{group.name}</Link> },
    { name: "Reads", value: tables(api.reads) },
    { name: "Writes", value: tables(api.writes) },
  ];
  const webhook = [
    { name: "Sent by", value: sentBy ? <Link href={dependenciesHref(slug)}>{sentBy}</Link> : none("Not said") },
    {
      name: "Checked with",
      value: checkedWith ? (
        <Link href={settingsHref(slug)} className={styles.chip}>
          {checkedWith}
        </Link>
      ) : (
        <span className={styles.unchecked}>Not checked: anyone who finds the address could call it</span>
      ),
    },
    { name: "When it calls", value: api.event ?? none("Not said") },
    { name: "If it fails", value: api.ifFails ?? none("Not said") },
  ];
  const code = [
    { name: "Request", text: api.request },
    { name: "Response", text: api.response },
  ];
  const errors = errorsOf(api.errors);
  const beside = (other?: ApiLine) => other && { name: `${other.method} ${other.path}`, href: apiHref(slug, other) };
  return (
    <>
      <Trail steps={[{ name, href: planHref(slug) }, { name: "APIs", href: apisHref(slug) }, { name: group.name, href: apiGroupHref(slug, group.id) }, { name: api.path }]} />
      <PageTitle title={api.path}>
        {api.does ?? "What it does isn't written yet. Add it with Edit API."}
      </PageTitle>
      <ActionLine actions={<EditApi plan={{ id, slug }} api={api} choices={choices} />}>
        <Pill tone={METHODS[api.method].tone}>{api.method}</Pill>
        <Pill tone={status.tone}>{status.name}</Pill>
        <span>
          {place.at} of {place.of} in {group.name}
        </span>
      </ActionLine>
      {api.toFinish.length > 0 && <p className={styles.toFinish}>To finish: {api.toFinish.join(", ")}.</p>}
      <Facts facts={facts} />
      {isWebhook(api) && (
        <Section title="From another service">
          <Facts facts={webhook} />
        </Section>
      )}
      <Section title={features.length ? `Builds ${plural(features.length, "feature")}` : "Builds"}>
        {features.length ? (
          <p className={styles.features}>
            {features.map((feature) => (
              <Link key={feature.id} href={`${areaHref(slug, feature.areaId)}#${feature.id}`} className={styles.feature}>
                <i className={feature.live ? styles.live : undefined} title={feature.live ? "Live" : "Planned"} />
                {feature.name}
              </Link>
            ))}
          </p>
        ) : (
          <Empty>No feature is linked to it yet. Link it from Features.</Empty>
        )}
      </Section>
      <Section title="Request and response">
        {code.map(({ name, text }) => (
          <div key={name} className={styles.code}>
            <h3>{name}</h3>
            {text ? <pre>{text}</pre> : <Empty>Not written yet.</Empty>}
          </div>
        ))}
        <div className={styles.code}>
          <h3>Errors</h3>
          {errors.length ? (
            <ul className={styles.errors}>
              {errors.map(({ code, said }) => (
                <li key={`${code} ${said}`}>
                  {code && <b>{code}</b>}
                  <span>{said}</span>
                </li>
              ))}
            </ul>
          ) : (
            <Empty>None written yet.</Empty>
          )}
        </div>
      </Section>
      <PreviousNext previous={beside(previous)} next={beside(next)} />
    </>
  );
}
