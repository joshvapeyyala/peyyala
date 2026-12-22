// What a plan's app is told when it starts, group by group. Secrets' values are never kept here.
import { Trail } from "../../../../components/frame/trail";
import { ActionLine } from "../../../../components/ui/action-line";
import { Counts } from "../../../../components/ui/counts";
import { PageTitle } from "../../../../components/ui/page-title";
import { Pill } from "../../../../components/ui/pill";
import { Row, Rows } from "../../../../components/ui/rows";
import { Empty, Section } from "../../../../components/ui/section";
import { plural } from "../../../../lib/format";
import { OpenSettings } from "../components/opened";
import { AddSetting } from "../components/setting-forms";
import { itemOf } from "../features";
import { planHref } from "../links";
import type { Plan } from "../plan";
import { setLookOf, type SettingGroup } from "../settings";
import styles from "./settings-screen.module.css";

/** How far Settings has got */
export type SettingCounts = { all: number; secrets: number; setLive: number; toFinish: number };

type Named = { id: string; name: string };
type SettingsScreenProps = { plan: Plan; groups: SettingGroup[]; counts: SettingCounts; dependencies: Named[]; checks: Record<string, string[]> };

export function SettingsScreen({ plan, groups, counts, dependencies, checks }: SettingsScreenProps) {
  const { id, slug, name } = plan;
  const place = { id, slug };
  const numbers = [
    { name: "Settings", count: counts.all, of: "it's told when it starts" },
    { name: "Secrets", count: counts.secrets, of: "values never kept here" },
    { name: "Set live", count: counts.setLive, of: `of ${counts.all}, on the server` },
    { name: "To finish", count: counts.toFinish, of: counts.toFinish ? "missing something" : "nothing missing" },
  ];
  return (
    <>
      <Trail steps={[{ name, href: planHref(slug) }, { name: "Settings" }]} />
      <PageTitle title="Settings">
        The values {name} is told when it starts, instead of having them in the code. Name each the way the code reads it, like DATABASE_URL. For a secret, write only where its value comes from: keep the value in .env.local on your computer and in .env on the server.
      </PageTitle>
      <Counts counts={numbers} />
      <ActionLine actions={<AddSetting plan={place} dependencies={dependencies} group={groups[0]?.name ?? null} />}>{plural(counts.all, "setting")}</ActionLine>
      {groups.length ? (
        groups.map((group) => (
          <Section key={group.id} id={group.id} title={group.name} aside={`${group.settings.filter(({ setLive }) => setLive).length} of ${group.settings.length} set live`}>
            <OpenSettings plan={place} settings={group.settings} dependencies={dependencies} checks={checks}>
              <Rows>
                {group.settings.map((setting) => {
                  const set = setLookOf(setting.setLive);
                  return (
                    <Row key={setting.id} item={itemOf(id, setting.id)} anchor={setting.id} opens={setting.id} title={setting.name} note={setting.does ?? "What it's for isn't written yet"}>
                      {setting.liveValue && <small className={styles.values}>{setting.liveValue}</small>}
                      {setting.secret && <Pill tone="plain">Secret</Pill>}
                      {setting.toFinish.length > 0 && (
                        <span title={`To finish: ${setting.toFinish.join(", ")}`}>
                          <Pill tone="warn">To finish</Pill>
                        </span>
                      )}
                      <Pill tone={set.tone}>{set.name}</Pill>
                    </Row>
                  );
                })}
              </Rows>
            </OpenSettings>
          </Section>
        ))
      ) : (
        <Empty>No settings yet. Add what it needs to be told when it starts, like where the database is.</Empty>
      )}
    </>
  );
}
