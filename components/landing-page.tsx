import {
  imageUrl,
  markdownHtml,
  plainText,
  safeUrl,
  type ArenaContent,
  type LandingChannel,
} from "@/lib/arena";

function RichText({ value, className }: { value: string; className?: string }) {
  const text = value.trim();
  if (!text) {
    return null;
  }
  if (/<\/?[a-z][\s\S]*>/i.test(text)) {
    return (
      <div
        className={className ? `rich-text ${className}` : "rich-text"}
        dangerouslySetInnerHTML={{ __html: text }}
      />
    );
  }
  return <p className={className}>{text}</p>;
}

function BlockFigure({
  block,
  showCaption,
}: {
  block: ArenaContent;
  showCaption: boolean;
}) {
  const src = imageUrl(block);
  if (!src) {
    return null;
  }
  const caption = showCaption ? plainText(block.description?.plain || "") : "";
  return (
    <figure>
      <img src={src} alt={block.image?.alt_text || block.title || ""} />
      {caption ? <figcaption>{caption}</figcaption> : null}
    </figure>
  );
}

function BlockView({ block }: { block: ArenaContent }) {
  if (block.type === "Channel" && block.slug) {
    return (
      <section className="block">
        <h2>
          <a href={`https://www.are.na/${block.slug}`}>{block.title || block.slug}</a>
        </h2>
        <RichText value={markdownHtml(block.description)} />
      </section>
    );
  }

  const href = safeUrl(block.source?.url);
  const title = block.title?.trim() || "";
  const showTitle =
    title.length > 0 &&
    !/\.(jpe?g|png|gif|webp|svg)$/i.test(title) &&
    !/^<a\s/i.test(title);
  const text =
    block.type === "Image"
      ? markdownHtml(block.content)
      : markdownHtml(block.content) || markdownHtml(block.description);

  return (
    <section className="block">
      {showTitle ? (
        <h2>{href ? <a href={href}>{title}</a> : title}</h2>
      ) : null}
      <RichText value={text} />
      <BlockFigure block={block} showCaption={block.type === "Image"} />
    </section>
  );
}

export function LandingPageView({ page }: { page: LandingChannel }) {
  return (
    <article className="landing" aria-label={page.name}>
      {page.descriptionHtml ? (
        <div className="lede">
          <RichText value={page.descriptionHtml} />
        </div>
      ) : null}
      {page.blocks.map((block) => (
        <BlockView key={`${block.type}-${block.id}`} block={block} />
      ))}
    </article>
  );
}
