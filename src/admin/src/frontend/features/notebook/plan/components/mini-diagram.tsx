// The drawing, small, to show what the design looks like before you open it
import { arrowPath, BOX, KINDS, type Arrow, type Part } from "../design";
import styles from "./mini-diagram.module.css";

const PAD = 20;
const cut = (name: string) => (name.length > 16 ? `${name.slice(0, 15)}…` : name);

export function MiniDiagram({ parts, arrows }: { parts: Part[]; arrows: Arrow[] }) {
  const left = Math.min(...parts.map(({ x }) => x)) - PAD;
  const top = Math.min(...parts.map(({ y }) => y)) - PAD;
  const width = Math.max(...parts.map(({ x }) => x + BOX.width)) + PAD - left;
  const height = Math.max(...parts.map(({ y }) => y + BOX.height)) + PAD - top;
  return (
    <svg className={styles.mini} viewBox={`${left} ${top} ${width} ${height}`} aria-hidden="true">
      {arrows.map((arrow) => {
        const path = arrowPath(parts, arrows, arrow);
        return path && <path key={arrow.id} d={path.d} />;
      })}
      {parts.map(({ id, x, y, name, kind }) => (
        <g key={id}>
          <rect x={x} y={y} width={BOX.width} height={BOX.height} rx="10" style={{ stroke: KINDS[kind].colour }} />
          <text x={x + BOX.width / 2} y={y + BOX.height / 2 + 7}>
            {cut(name)}
          </text>
        </g>
      ))}
    </svg>
  );
}
