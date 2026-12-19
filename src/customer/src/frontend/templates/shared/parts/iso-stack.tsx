"use client";

import { useState } from "react";
import type { StackLayer } from "@/frontend/content/types";

// The 3D layer stack (Clean and Volt heroes). Hover pulls it apart on desktop; a tap does it on phones.
export function IsoStack({ layers, layerLabel, hint }: { layers: StackLayer[]; layerLabel: string; hint: string }) {
  const [open, setOpen] = useState(false);
  const topFirst = [...layers].reverse();

  return (
    <div
      className={open ? "iso open" : "iso"}
      role="img"
      aria-label={`Four stacked layers: ${layers.map((layer) => layer.name).join(", ")}`}
      onClick={() => setOpen(!open)}
    >
      <div className="scene">
        {layers.map((layer, index) => (
          <div key={layer.id} className="plate" data-l={index} style={{ "--i": index } as React.CSSProperties}>
            <span className="grid" />
            <span className="name">
              <small>
                {layerLabel} {index + 1}
              </small>
              {layer.name}
            </span>
          </div>
        ))}
      </div>
      <ul className="legend" aria-hidden="true">
        {topFirst.map((layer) => (
          <li key={layer.id}>
            <i />
            {layer.tools}
          </li>
        ))}
      </ul>
      <p className="hint">{hint}</p>
    </div>
  );
}
