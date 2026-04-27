type PreviewCardProps = {
  title: string;
  description: string;
  meta: string;
};

export function PreviewCard({ title, description, meta }: PreviewCardProps) {
  return (
    <article className="preview-card">
      <p className="preview-meta">{meta}</p>
      <h3>{title}</h3>
      <p>{description}</p>
    </article>
  );
}
