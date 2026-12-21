import type { Service } from "@/frontend/content/types";

// One service in Work with me
export function ServiceCard({ service }: { service: Service }) {
  return (
    <div className="card reveal">
      <span className="ic" aria-hidden="true">
        {service.emoji}
      </span>
      <h3>{service.title}</h3>
      <p>{service.text}</p>
      <ul>
        {service.points.map((point) => (
          <li key={point} className="chip">
            {point}
          </li>
        ))}
      </ul>
    </div>
  );
}
