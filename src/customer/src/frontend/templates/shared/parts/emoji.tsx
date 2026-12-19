// An emoji next to a label. Templates show or hide .emoji in their CSS.
export function Emoji({ emoji }: { emoji?: string }) {
  if (!emoji) return null;
  return (
    <span className="emoji" aria-hidden="true">
      {emoji}
    </span>
  );
}
