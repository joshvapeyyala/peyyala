// One group of APIs: a line for each, with what it does and who can call it
import { Trail } from "../../../../components/frame/trail";
import { ActionLine } from "../../../../components/ui/action-line";
import { PageTitle } from "../../../../components/ui/page-title";
import { Pill } from "../../../../components/ui/pill";
import { PreviousNext } from "../../../../components/ui/previous-next";
import { Row, Rows } from "../../../../components/ui/rows";
import { Empty, Section } from "../../../../components/ui/section";
import { WHO, type ApiGroup } from "../apis";
import { plural } from "../../../../lib/format";
import { AddApi, EditApiGroup, type ApiChoices } from "../components/api-forms";
import { itemOf } from "../features";
import { apiGroupHref, apiHref, apisHref, planHref } from "../links";
import { statusOf, type Plan } from "../plan";

/** Not a real group: APIs in none */
const OTHER = "other";

type Named = { id: string; name: string };
type GroupScreenProps = { plan: Plan; group: ApiGroup; choices: ApiChoices; previous?: Named; next?: Named };

export function ApiGroupScreen({ plan, group, choices, previous, next }: GroupScreenProps) {
  const { id, slug, name } = plan;
  const place = { id, slug };
  const { apis } = group;
  const live = apis.filter((api) => api.live).length;
  const real = group.id !== OTHER;
  const beside = (other?: Named) => other && { name: other.name, href: apiGroupHref(slug, other.id) };
  const actions = (
    <>
      {real && <EditApiGroup plan={place} group={group} apis={apis.length} />}
      <AddApi plan={place} groups={choices.groups} groupId={real ? group.id : null} />
    </>
  );
  return (
    <>
      <Trail steps={[{ name, href: planHref(slug) }, { name: "APIs", href: apisHref(slug) }, { name: group.name }]} />
      <PageTitle title={group.name}>
        {group.about ?? "What these APIs share isn't written yet. Add it with Edit group."}
      </PageTitle>
      <ActionLine actions={actions}>{plural(apis.length, "API")}</ActionLine>
      <Section title="APIs" aside={apis.length ? `${live} of ${apis.length} live` : undefined}>
        {apis.length ? (
          <Rows>
            {apis.map((api) => {
              const status = statusOf(api.live);
              return (
                <Row key={api.id} item={itemOf(id, api.id)} code={api.method} title={api.path} href={apiHref(slug, api)} note={api.does ?? "What it does isn't written yet"}>
                  <small>{WHO[api.who]}</small>
                  {api.toFinish.length > 0 && (
                    <span title={`To finish: ${api.toFinish.join(", ")}`}>
                      <Pill tone="warn">To finish</Pill>
                    </span>
                  )}
                  <Pill tone={status.tone}>{status.name}</Pill>
                </Row>
              );
            })}
          </Rows>
        ) : (
          <Empty>No APIs in {group.name} yet. Use Add API to put one here.</Empty>
        )}
      </Section>
      <PreviousNext previous={beside(previous)} next={beside(next)} />
    </>
  );
}
