"use client";

// Features as tables: one area's, or every area's. Rows only read: clicking
// one opens its details, and Edit is in there. Also Add, for the Features page.
import { createPortal } from "react-dom";
import { Button } from "../../../../components/ui/button";
import { FormButton } from "../../../../components/ui/form-button";
import { Icon } from "../../../../components/ui/icon";
import { usePopUps } from "../../../../components/ui/use-pop-ups";
import { plural } from "../../../../lib/format";
import { builtBy, itemOf, WHO, type Area, type Feature, type FeatureApiGroup } from "../features";
import { ApiChip } from "./api-chip";
import { FeatureDetails } from "./feature-details";
import { useFeatureForms, type Place } from "./feature-forms";
import styles from "./feature-list.module.css";

type Named = { id: string; name: string };
type PlanPlace = Place & { name: string };
type ListProps = {
  plan: PlanPlace;
  /** The areas shown: one, or all of them */
  shown: Area[];
  /** One area's page, not every area's */
  one: boolean;
  /** Every area, to pick from */
  areas: Named[];
  apis: FeatureApiGroup[];
};

export function FeatureList({ plan, shown, one, areas, apis }: ListProps) {
  const all = shown.flatMap(({ items }) => items);
  const byId = new Map(all.map((feature) => [feature.id, feature]));
  const { shown: open, showDetails, closeDetails, showForm, markDone, form } = usePopUps((id) => byId.has(id));
  const { addForm, editForm, areaForm } = useFeatureForms(plan, areas, apis);
  const live = all.filter((feature) => feature.live).length;
  const feature = open ? byId.get(open) : undefined;
  const here = one ? shown[0] : undefined;

  return (
    <>
      <div className={styles.bar}>
        <span>
          {!one && `${plural(shown.length, "area")} · `}
          {plural(all.length, "feature")} · {live} live
        </span>
        {here && (
          <Button onClick={() => showForm(areaForm(here))}>
            <Icon name="edit" /> Edit area
          </Button>
        )}
        <Button look="main" onClick={() => showForm(addForm(here?.id))}>
          <Icon name="plus" /> Add
        </Button>
      </div>
      {!shown.length && (
        <div className={styles.nothing}>
          <b>Nothing here yet</b>
          <p>Add an area for each screen or part, like &ldquo;Home&rdquo; or &ldquo;Work&rdquo;, then a line for each thing someone can do there.</p>
          <Button look="main" onClick={() => showForm(addForm())}>
            <Icon name="plus" /> Add
          </Button>
        </div>
      )}
      {shown.map((area) => (
        <section key={area.id} className={styles.group} data-item={one ? undefined : itemOf(plan.id, area.id)}>
          {!one && (
            <h2 className={styles.groupHead}>
              {area.name} <em>{area.items.length}</em>
            </h2>
          )}
          {area.items.length ? (
            <div className={styles.table}>
              <div className={styles.head} aria-hidden="true">
                <span />
                <span>What someone can do</span>
                <span>Who</span>
                <span>Built by</span>
                <span />
              </div>
              {area.items.map((item) => (
                <Row key={item.id} plan={plan.id} feature={item} apis={apis} open={() => showDetails(item.id)} />
              ))}
            </div>
          ) : (
            <p className={styles.empty}>
              No features in {area.name} yet. Use <b>Add</b> to put one here.
            </p>
          )}
        </section>
      ))}
      {feature &&
        createPortal(
          <FeatureDetails
            key={feature.id}
            feature={feature}
            areas={areas}
            apis={apis}
            edit={() => showForm(editForm(feature, markDone), feature.id)}
            close={() => closeDetails(feature.id)}
          />,
          document.body,
        )}
      {form}
    </>
  );
}

function Row({ plan, feature, apis, open }: { plan: string; feature: Feature; apis: FeatureApiGroup[]; open: () => void }) {
  const built = builtBy(feature, apis);
  return (
    <button type="button" id={feature.id} className={styles.row} data-item={itemOf(plan, feature.id)} onClick={open}>
      <span className={feature.live ? styles.live : styles.planned} title={feature.live ? "Live" : "Planned"} />
      <span className={styles.name}>
        <b>{feature.name}</b>
        {feature.note && <small>{feature.note}</small>}
      </span>
      <span className={styles.who}>{WHO[feature.who]}</span>
      <span className={styles.apis}>
        {built.length ? built.map((api) => <ApiChip key={api.id} method={api.method} path={api.path} />) : <span className={styles.none}>—</span>}
      </span>
      <span className={styles.go} aria-hidden="true">
        <Icon name="open" />
      </span>
    </button>
  );
}

/** Add, on the Features page: a feature, or an area */
export function AddToFeatures({ plan, areas, apis }: { plan: PlanPlace; areas: Named[]; apis: FeatureApiGroup[] }) {
  const { addForm } = useFeatureForms(plan, areas, apis);
  return (
    <FormButton look="main" {...addForm()}>
      <Icon name="plus" /> Add
    </FormButton>
  );
}
