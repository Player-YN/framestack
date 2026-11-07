export function SectionHeader({ eyebrow, title, desc, id, as: Tag = "h2" }: { eyebrow?: string; title: string; desc?: string; id?: string; as?: "h2" | "h3" }) {
  return (
    <div className="flex flex-col gap-1.5">
      {eyebrow ? <p className="meta text-secondary">{eyebrow}</p> : null}
      <Tag id={id} className={`scroll-mt-24 ${Tag === "h2" ? "h2" : "h3"}`}>
        {title}
      </Tag>
      {desc ? <p className="max-w-2xl text-sm text-muted-foreground">{desc}</p> : null}
    </div>
  );
}
