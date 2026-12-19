// A row of small labels (tools, skills, bullet points)
export function Chips({ items, className, isNew }: { items: string[]; className: string; isNew?: boolean }) {
  return (
    <div className={className}>
      {items.map((item) => (
        <span key={item} className={isNew ? "chip new" : "chip"}>
          {item}
        </span>
      ))}
    </div>
  );
}
