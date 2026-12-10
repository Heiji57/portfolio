/** Renders `**…**` in a string as a bold, bright phrase. */
export function Emphasis({ text }: { text: string }) {
  return text.split(/\*\*(.+?)\*\*/).map((part, i) =>
    i % 2 ? (
      <strong key={i} className="font-bold text-fg">
        {part}
      </strong>
    ) : (
      part
    ),
  );
}
