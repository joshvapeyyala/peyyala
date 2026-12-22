"use client";

// What opens when a line on Dependencies, Jobs, Settings, a table's columns or
// Key decisions is clicked: read first, with Edit in its footer.
import Link from "next/link";
import type { ReactNode } from "react";
import { detailsStyles as shared } from "../../../../components/ui/details";
import { Opens } from "../../../../components/ui/opens";
import { costOrSize, DEPENDENCY_KINDS, isSized, type Dependency } from "../dependencies";
import type { Decision } from "../design";
import { TRIGGERS, type Job } from "../jobs";
import { dependenciesHref, diagramHref, settingsHref, tableHref } from "../links";
import { linkOf, statusOf } from "../plan";
import { setLookOf, type Setting } from "../settings";
import { ON_DELETE, RULES, tableOf, type Table } from "../tables";
import { useDependencyForm } from "./dependency-forms";
import { useDecisionForm } from "./design-forms";
import type { Place } from "./feature-forms";
import { useJobForm } from "./job-forms";
import { useSettingForm } from "./setting-forms";
import { useColumnForm } from "./table-forms";

type Named = { id: string; name: string };
type OpensProps<T> = T & { plan: Place; children: ReactNode };

const none = (said: string) => <span className={shared.none}>{said}</span>;
const said = (value: string | null, empty = "Not said") => value ?? none(empty);
const chip = (name: string, href?: string) =>
  href ? (
    <Link key={name} className={`${shared.chip} ${shared.link}`} href={href}>
      {name}
    </Link>
  ) : (
    <span key={name} className={shared.chip}>
      {name}
    </span>
  );
/** Names as chips, each linked. Nothing when there are none. */
const chips = (names: string[], hrefOf: (name: string) => string) => (names.length ? <span className={shared.chips}>{names.map((name) => chip(name, hrefOf(name)))}</span> : null);

export function OpenDependencies({ plan, dependencies, children }: OpensProps<{ dependencies: Dependency[] }>) {
  const formOf = useDependencyForm(plan);
  const items = dependencies.map((dependency) => {
    const { id, kind, name, does, live, version, url, ifDown, note, usedBy, settings, toFinish } = dependency;
    return {
      id,
      name,
      kicker: `${DEPENDENCY_KINDS[kind].short} · Dependency`,
      status: statusOf(live),
      lead: does,
      toFinish,
      cells: [
        { name: "Version or plan", icon: "box" as const, value: said(version) },
        { name: isSized(kind) ? "Runs in" : "Cost", icon: isSized(kind) ? ("laptop" as const) : ("lines" as const), value: said(costOrSize(dependency)) },
        {
          name: "Website",
          icon: "globe" as const,
          value: url ? (
            <a className={shared.link} href={linkOf(url)} target="_blank" rel="noreferrer">
              {url.replace(/^https?:\/\//, "")}
            </a>
          ) : (
            none("Not said")
          ),
        },
      ],
      parts: [
        { title: "If it goes down", body: ifDown, none: isSized(kind) ? undefined : "Not said yet. Use Edit to say what breaks, and what you'd do." },
        { title: "Settings it needs", body: chips(settings, () => settingsHref(plan.slug)), none: "None linked. Settings are linked to it from Settings." },
        { title: "In the design", body: chips(usedBy, () => diagramHref(plan.slug)), none: "No part of the design is built with it." },
        { title: "Notes", body: note },
      ],
      edit: formOf(dependency),
    };
  });
  return <Opens items={items}>{children}</Opens>;
}

export function OpenJobs({ plan, jobs, children }: OpensProps<{ jobs: Job[] }>) {
  const formOf = useJobForm(plan);
  const tables = (names: string[]) => chips(names, (table) => tableHref(plan.slug, table)) ?? none("Nothing");
  const items = jobs.map((job) => ({
    id: job.id,
    name: job.name,
    kicker: `Job · ${TRIGGERS[job.trigger].name}`,
    status: statusOf(job.live),
    lead: job.does,
    toFinish: job.toFinish,
    cells: [
      { name: "When it runs", icon: "clock" as const, value: said(job.when) },
      { name: "Reads", icon: "lines" as const, value: tables(job.reads) },
      { name: "Writes", icon: "edit" as const, value: tables(job.writes) },
    ],
    parts: [
      { title: "If it fails", body: job.ifFails, none: "Not said yet. Use Edit to say what happens, and who finds out." },
      { title: "Notes", body: job.note },
    ],
    edit: formOf(job),
  }));
  return <Opens items={items}>{children}</Opens>;
}

export function OpenSettings({ plan, settings, dependencies, checks, children }: OpensProps<{ settings: Setting[]; dependencies: Named[]; /** Webhooks checked with each */ checks: Record<string, string[]> }>) {
  const formOf = useSettingForm(plan, dependencies);
  const items = settings.map((setting) => {
    const { id, name, group, secret, setLive, local, liveValue, how, note, does, toFinish } = setting;
    const dependency = dependencies.find((other) => other.id === setting.dep);
    return {
      id,
      name,
      kicker: `${group ?? "Other"} · ${secret ? "Secret" : "Setting"}`,
      status: setLookOf(setLive),
      lead: does,
      toFinish,
      cells: [
        { name: "On your computer", icon: "laptop" as const, value: said(local) },
        { name: "On the live server", icon: "globe" as const, value: secret ? none("Secret: never kept here") : said(liveValue) },
        { name: "For", icon: "box" as const, value: dependency ? chip(dependency.name, dependenciesHref(plan.slug)) : none("Nothing in particular") },
      ],
      parts: [
        { title: "Where its value comes from", body: how, none: "Not said yet. Use Edit to say where to get it." },
        { title: "Checks these webhooks", body: checks[id]?.join(", ") },
        { title: "Notes", body: note },
      ],
      edit: formOf(setting),
    };
  });
  return <Opens items={items}>{children}</Opens>;
}

export function OpenColumns({ plan, table, targets, children }: OpensProps<{ table: Table; targets: string[] }>) {
  const formOf = useColumnForm({ plan, table, targets });
  const items = table.columns.map((column) => {
    const { id, name, type, live, note, values, pointsTo, onDelete } = column;
    const rules = RULES.filter((rule) => column[rule.id]);
    return {
      id,
      name,
      kicker: `Column in ${table.name}`,
      status: statusOf(live),
      lead: note,
      cells: [
        { name: "Type", icon: "lines" as const, value: type },
        { name: "Starts as", icon: "play" as const, value: said(column.default, "Nothing") },
        { name: "Points to", icon: "open" as const, value: pointsTo ? chip(pointsTo, tableHref(plan.slug, tableOf(pointsTo))) : none("Nothing") },
        { name: "Values", icon: "grid" as const, value: said(values, "Any") },
      ],
      parts: [
        { title: "Rules", body: rules.map((rule) => rule.name).join("\n"), none: "No rules: any value can go in, and it can't be left empty." },
        { title: "When that row is deleted", body: pointsTo && onDelete && ON_DELETE[onDelete] },
      ],
      edit: formOf(column),
    };
  });
  return <Opens items={items}>{children}</Opens>;
}

export function OpenDecisions({ plan, decisions, children }: OpensProps<{ decisions: Decision[] }>) {
  const formOf = useDecisionForm(plan);
  const items = decisions.map((decision) => ({
    id: decision.id,
    name: decision.chose,
    kicker: "Decision",
    parts: [
      { title: "Because", body: decision.why, none: "Not said yet." },
      { title: "Instead of", body: decision.insteadOf, none: "Not said yet." },
    ],
    edit: formOf(decision),
  }));
  return <Opens items={items}>{children}</Opens>;
}
