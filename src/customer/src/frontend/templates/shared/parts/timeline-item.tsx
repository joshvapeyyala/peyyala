import { Fragment } from "react";
import { appPath } from "@/frontend/content/pages";
import type { App, JobEntry, Role, TimelineEntry } from "@/frontend/content/types";
import { TextLink } from "./text-link";

function RoleBlock({ role }: { role: Role }) {
  return (
    <div className="role">
      {role.title && (
        <div className="rh">
          <b>{role.title}</b>
          {role.when && <span>{role.when}</span>}
        </div>
      )}
      <ul>
        {role.points.map((point) => (
          <li key={point}>{point}</li>
        ))}
      </ul>
    </div>
  );
}

function JobCard({ job }: { job: JobEntry }) {
  return (
    <div className="card tcard">
      <p className="when">
        {job.when} {job.current && <span className="nowtag">{job.current}</span>}
      </p>
      <h3>{job.title}</h3>
      <p className="at">{job.place}</p>
      {job.roles.map((role, index) => (
        <Fragment key={role.id}>
          {index > 0 && job.promotion && (
            <p className="promo">
              <span aria-hidden="true">⬆</span> {job.promotion}
            </p>
          )}
          <RoleBlock role={role} />
        </Fragment>
      ))}
      {job.link && <TextLink link={job.link} className="joblink" />}
    </div>
  );
}

// One entry on the Experience timeline: a job, or my own apps
export function TimelineItem({ entry, apps }: { entry: TimelineEntry; apps: App[] }) {
  const className = entry.kind === "apps" ? "tx tx-own" : entry.current ? "tx tx-now" : "tx";

  return (
    <div className={className}>
      <span className="tdot" aria-hidden="true">
        {entry.emoji}
      </span>
      {entry.kind === "job" ? (
        <JobCard job={entry} />
      ) : (
        <div className="card tcard">
          <p className="when">{entry.when}</p>
          <h3>{entry.title}</h3>
          <p className="own">{entry.text}</p>
          <div className="ownapps">
            {apps.map((app) => (
              <a key={app.id} href={appPath(app)}>
                {app.emoji} {app.name}
              </a>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
