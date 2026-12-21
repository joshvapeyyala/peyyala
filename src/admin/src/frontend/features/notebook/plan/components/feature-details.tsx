"use client";

// One feature, read first: its note, who can do it, its area, and the APIs
// that build it. An API that says what it does shows it on hover or focus.
import { Cells, Details, detailsStyles as shared, Part } from "../../../../components/ui/details";
import { Pill } from "../../../../components/ui/pill";
import { builtBy, featureLook, WHO, type Feature, type FeatureApiGroup } from "../features";
import { ApiChip } from "./api-chip";
import styles from "./feature-list.module.css";

type Named = { id: string; name: string };

type DetailsProps = {
  feature: Feature;
  areas: Named[];
  apis: FeatureApiGroup[];
  edit: () => void;
  close: () => void;
};

export function FeatureDetails({ feature, areas, apis, edit, close }: DetailsProps) {
  const status = featureLook(feature);
  const area = areas.find(({ id }) => id === feature.areaId)?.name ?? "";
  const built = builtBy(feature, apis);

  return (
    <Details
      label={feature.name}
      kicker={area}
      title={
        <>
          <span>{feature.name}</span>
          <Pill tone={status.tone}>{status.name}</Pill>
        </>
      }
      edit={edit}
      close={close}
    >
      {feature.note && <p className={shared.lead}>{feature.note}</p>}
      <Cells
        cells={[
          { name: "Who can do it", icon: "lines", value: WHO[feature.who] },
          { name: "Area", icon: "grid", value: area },
        ]}
      />
      <Part title="Built by">
        {built.length ? (
          <ul className={styles.built}>
            {built.map((api) => (
              <li key={api.id} tabIndex={api.does ? 0 : undefined} aria-describedby={api.does ? `does-${api.id}` : undefined}>
                <ApiChip method={api.method} path={api.path} />
                {api.does && (
                  <>
                    <span className={styles.info} aria-hidden="true">
                      i
                    </span>
                    <span className={styles.tip} role="tooltip" id={`does-${api.id}`}>
                      {api.does}
                    </span>
                  </>
                )}
              </li>
            ))}
          </ul>
        ) : (
          <p className={shared.none}>
            Nothing builds this yet. Use <b>Edit</b> to link the APIs that make it work.
          </p>
        )}
      </Part>
    </Details>
  );
}
