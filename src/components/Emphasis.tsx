/** Renders `**…**` in a string as a highlighted phrase (accent marker). */
export function Emphasis({ text }: { text: string }) {
  return text.split(/\*\*(.+?)\*\*/).map((part, i) =>
    i % 2 ? (
      <mark
        key={i}
        className="rounded-[3px] bg-accent/25 box-decoration-clone px-1 py-px font-semibold text-fg"
      >
        {part}
      </mark>
    ) : (
      part
    ),
  );
}
