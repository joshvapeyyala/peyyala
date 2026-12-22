"use client";

// The drawing of a plan's system: drag a part to move it, click a part or an
// arrow to change it. A picked flow lights up its arrows, numbered in order.
import { useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import { createPortal } from "react-dom";
import { PopUp } from "../../../../components/ui/form-button";
import { arrowPath, BOX, drawingSize, HOWS, KINDS, type Arrow, type Design, type Flow, type Part } from "../design";
import { itemOf } from "../features";
import styles from "./diagram.module.css";
import { useArrowForm, useMovePart, usePartForm } from "./design-forms";
import type { Place } from "./feature-forms";

/** How far the pointer goes before a click is a drag */
const DRAG = 4;
const GRID = 10;
const snap = (at: number) => Math.max(0, Math.round(at / GRID) * GRID);

type Open = { kind: "part" | "arrow"; id: string } | null;
/** Where the pointer started, where the part started, and where it is now */
type Drag = { id: string; x: number; y: number; fromX: number; fromY: number; to?: { x: number; y: number } };

export function Diagram({ plan, design, flow }: { plan: Place; design: Design; flow?: Flow }) {
  const { arrows } = design;
  /** Where parts are while they're dragged, and until the page has the save */
  const [moved, setMoved] = useState<Record<string, { x: number; y: number; from: Part }>>({});
  const [open, setOpen] = useState<Open>(null);
  const drag = useRef<Drag | null>(null);
  const move = useMovePart(plan);

  // A part's own place wins once the page has caught up with the move
  const parts = design.parts.map((part) => {
    const at = moved[part.id];
    return at && at.from === part ? { ...part, x: at.x, y: at.y } : part;
  });
  const { width, height } = drawingSize(parts);

  // A picked flow: its arrows and parts stand out, numbered; the rest fade
  const steps = new Map<string, number[]>();
  flow?.steps.forEach(({ arrowId }, at) => steps.set(arrowId, [...(steps.get(arrowId) ?? []), at + 1]));
  const inFlow = new Set(arrows.filter(({ id }) => steps.has(id)).flatMap(({ from, to }) => [from, to]));
  const look = {
    arrow: (id: string) => (!flow ? "" : steps.has(id) ? styles.on : styles.dim),
    part: (id: string) => (flow && !inFlow.has(id) ? styles.dim : ""),
  };

  function down(event: PointerEvent<HTMLDivElement>, part: Part) {
    if (event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = { id: part.id, x: event.clientX, y: event.clientY, fromX: part.x, fromY: part.y };
  }

  function dragging(event: PointerEvent<HTMLDivElement>, part: Part) {
    const now = drag.current;
    if (!now || now.id !== part.id) return;
    // The pointer moves in screen pixels; the drawing may be zoomed (tokens.css)
    const zoom = event.currentTarget.currentCSSZoom ?? 1;
    const dx = (event.clientX - now.x) / zoom;
    const dy = (event.clientY - now.y) / zoom;
    if (!now.to && Math.hypot(dx, dy) < DRAG) return;
    const to = { x: snap(now.fromX + dx), y: snap(now.fromY + dy) };
    now.to = to;
    const from = design.parts.find(({ id }) => id === part.id)!;
    setMoved((all) => ({ ...all, [part.id]: { ...to, from } }));
  }

  function up(part: Part) {
    const now = drag.current;
    drag.current = null;
    if (!now || now.id !== part.id) return;
    if (!now.to) return setOpen({ kind: "part", id: part.id });
    const { x, y } = now.to;
    const from = design.parts.find(({ id }) => id === part.id)!;
    if (x === from.x && y === from.y) return;
    // It didn't save: back where it was
    void move(from, x, y).then((answer) => answer.hasError && setMoved((all) => Object.fromEntries(Object.entries(all).filter(([id]) => id !== part.id))));
  }

  function key(event: KeyboardEvent<HTMLDivElement>, part: Part) {
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    setOpen({ kind: "part", id: part.id });
  }

  const openArrow = (id: string) => setOpen({ kind: "arrow", id });
  const close = () => setOpen(null);
  const shown = arrows.map((arrow) => ({ arrow, path: arrowPath(parts, arrows, arrow) })).filter((one): one is { arrow: Arrow; path: NonNullable<ReturnType<typeof arrowPath>> } => Boolean(one.path));
  const openPart = open?.kind === "part" && design.parts.find(({ id }) => id === open.id);
  const openedArrow = open?.kind === "arrow" && arrows.find(({ id }) => id === open.id);

  // One block, so the page spaces what comes after it like any other part
  return (
    <div>
      <div className={styles.drawing}>
        <div className={styles.canvas} style={{ width, height }}>
          <svg className={styles.arrows} width={width} height={height} aria-hidden="true">
            <defs>
              {["head", "lit"].map((id) => (
                <marker key={id} id={`arrow-${id}`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                  <path d="M0 1L9 5L0 9z" className={id === "lit" ? styles.litHead : styles.head} />
                </marker>
              ))}
            </defs>
            {shown.map(({ arrow, path }) => {
              const head = `url(#arrow-${steps.has(arrow.id) ? "lit" : "head"})`;
              return (
                <g key={arrow.id} data-item={itemOf(plan.id, arrow.id)}>
                  <path className={`${styles.line} ${styles[arrow.how]} ${look.arrow(arrow.id)}`} d={path.d} markerEnd={head} markerStart={arrow.how === "read" ? head : undefined} />
                  <path className={styles.hit} d={path.d} onClick={() => openArrow(arrow.id)} />
                </g>
              );
            })}
          </svg>
          {shown.filter(({ arrow }) => arrow.what || steps.has(arrow.id)).map(({ arrow, path }) => (
            <span key={arrow.id} className={styles.label} style={{ left: path.mx, top: path.my }} data-item={itemOf(plan.id, arrow.id)}>
              {steps.has(arrow.id) && <b className={styles.number}>{steps.get(arrow.id)!.join(" · ")}</b>}
              {arrow.what && (
                <button type="button" className={`${styles.what} ${look.arrow(arrow.id)}`} onClick={() => openArrow(arrow.id)}>
                  {arrow.what}
                </button>
              )}
            </span>
          ))}
          {parts.map((part) => {
            const kind = KINDS[part.kind];
            return (
              <div
                key={part.id}
                role="button"
                tabIndex={0}
                aria-label={`${part.name}, ${kind.name}`}
                data-item={itemOf(plan.id, part.id)}
                className={`${styles.part} ${look.part(part.id)}`}
                style={{ left: part.x, top: part.y, width: BOX.width, height: BOX.height, "--kind": kind.colour } as CSSProperties}
                onPointerDown={(event) => down(event, part)}
                onPointerMove={(event) => dragging(event, part)}
                onPointerUp={() => up(part)}
                onPointerCancel={() => (drag.current = null)}
                onKeyDown={(event) => key(event, part)}
              >
                <KindIcon kind={part.kind} />
                <span>
                  <b>{part.name}</b>
                  <small>{part.tech ?? design.dependencies.find(({ id }) => id === part.dep)?.name ?? kind.name}</small>
                </span>
                {part.toFinish.length > 0 && <i className={styles.toFinish} title={`To finish: ${part.toFinish.join(", ")}`} />}
              </div>
            );
          })}
        </div>
      </div>
      <p className={styles.legend}>
        {Object.entries(HOWS).map(([how, { short }]) => (
          <span key={how}>
            <svg width="34" height="10" aria-hidden="true">
              <path className={`${styles.line} ${styles[how]}`} d="M2 5H31" />
            </svg>
            {short}
          </span>
        ))}
        <span className={styles.tip}>Drag a part to move it. Click a part or an arrow to change it.</span>
      </p>
      {openPart && <PartPopUp plan={plan} part={openPart} design={design} close={close} />}
      {openedArrow && <ArrowPopUp plan={plan} arrow={openedArrow} design={design} close={close} />}
    </div>
  );
}

export function KindIcon({ kind, small }: { kind: Part["kind"]; small?: boolean }) {
  const { colour, icon } = KINDS[kind];
  return (
    <i className={`${styles.icon} ${small ? styles.small : ""}`} style={{ "--kind": colour } as CSSProperties} aria-hidden="true">
      <svg viewBox="0 0 16 16">
        <path d={icon} />
      </svg>
    </i>
  );
}

type PopUpProps<T> = { plan: Place; design: Design; close: () => void } & T;

function PartPopUp({ plan, part, design, close }: PopUpProps<{ part: Part }>) {
  return createPortal(<PopUp {...usePartForm(plan, part, design)} close={close} />, document.body);
}

function ArrowPopUp({ plan, arrow, design, close }: PopUpProps<{ arrow: Arrow }>) {
  return createPortal(<PopUp {...useArrowForm(plan, arrow, design)} close={close} />, document.body);
}
