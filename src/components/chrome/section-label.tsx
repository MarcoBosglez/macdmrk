// Small uppercase mono heading for a group of controls or links (the
// gallery menu's TYPE / MORE, for instance). Text is written lowercase
// in the dictionaries; the casing comes from here.
export function SectionLabel({
  children,
  className = "",
  id,
}: {
  children: React.ReactNode;
  className?: string;
  id?: string;
}) {
  return (
    <h2
      id={id}
      className={`m-0 font-mono text-[11px] font-bold tracking-[0.14em] text-muted uppercase ${className}`}
    >
      {children}
    </h2>
  );
}
