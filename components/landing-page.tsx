import type { ButterPage, PageComponent } from "@/lib/buttercms";

function safeUrl(value: unknown) {
  if (typeof value !== "string" || value.length === 0) {
    return null;
  }
  try {
    const url = new URL(value);
    if (url.protocol === "https:" || url.protocol === "http:") {
      return url.toString();
    }
  } catch {
    return null;
  }
  return null;
}

function asText(value: unknown) {
  return typeof value === "string" ? value : "";
}

function RichText({ value, className }: { value: unknown; className?: string }) {
  const text = asText(value).trim();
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

function HeroBlock({ fields }: { fields: Record<string, unknown> }) {
  const image = safeUrl(fields.image);
  const button = safeUrl(fields.button_url);
  const headline = asText(fields.headline);
  return (
    <section className="block hero" id={asText(fields.scroll_anchor_id) || undefined}>
      <div className="hero-copy">
        {headline ? <h1>{headline}</h1> : null}
        <RichText value={fields.subheadline} className="lede" />
        {button && asText(fields.button_label) ? (
          <a className="button" href={button}>
            {asText(fields.button_label)}
          </a>
        ) : null}
      </div>
      {image ? (
        <img src={image} alt={headline || ""} />
      ) : null}
    </section>
  );
}

function TwoColumnBlock({ fields }: { fields: Record<string, unknown> }) {
  const image = safeUrl(fields.image);
  const button = safeUrl(fields.button_url);
  const imageRight = asText(fields.image_position) === "right";
  const headline = asText(fields.headline);
  return (
    <section
      className={imageRight ? "block split split-reverse" : "block split"}
      id={asText(fields.scroll_anchor_id) || undefined}
    >
      <div>
        {headline ? <h2>{headline}</h2> : null}
        <RichText value={fields.subheadline} />
        {button && asText(fields.button_label) ? (
          <a className="button button-secondary" href={button}>
            {asText(fields.button_label)}
          </a>
        ) : null}
      </div>
      {image ? <img src={image} alt={headline || ""} /> : null}
    </section>
  );
}

function FeaturesBlock({ fields }: { fields: Record<string, unknown> }) {
  const features = Array.isArray(fields.features) ? fields.features : [];
  return (
    <section className="block features" id={asText(fields.scroll_anchor_id) || undefined}>
      {asText(fields.headline) ? <h2>{asText(fields.headline)}</h2> : null}
      <RichText value={fields.subheadline} />
      <ul>
        {features.map((item, index) => {
          const feature = (item ?? {}) as Record<string, unknown>;
          const icon = safeUrl(feature.icon);
          const headline = asText(feature.headline);
          return (
            <li key={`${headline}-${index}`}>
              {icon ? <img src={icon} alt="" /> : null}
              {headline ? <h3>{headline}</h3> : null}
              <RichText value={feature.description} />
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function TestimonialsBlock({ fields }: { fields: Record<string, unknown> }) {
  const quotes = Array.isArray(fields.testimonial) ? fields.testimonial : [];
  return (
    <section className="block quotes" id={asText(fields.scroll_anchor_id) || undefined}>
      {asText(fields.headline) ? <h2>{asText(fields.headline)}</h2> : null}
      <ul>
        {quotes.map((item, index) => {
          const quote = (item ?? {}) as Record<string, unknown>;
          return (
            <li key={`${asText(quote.name)}-${index}`}>
              <blockquote>{asText(quote.quote)}</blockquote>
              <p>
                <strong>{asText(quote.name)}</strong>
                {asText(quote.title) ? <span>{asText(quote.title)}</span> : null}
              </p>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function ComponentBlock({ component }: { component: PageComponent }) {
  switch (component.type) {
    case "hero":
      return <HeroBlock fields={component.fields} />;
    case "two_column_with_image":
      return <TwoColumnBlock fields={component.fields} />;
    case "features":
      return <FeaturesBlock fields={component.fields} />;
    case "testimonials":
      return <TestimonialsBlock fields={component.fields} />;
    default:
      return (
        <section className="block">
          <h2>{component.type}</h2>
        </section>
      );
  }
}

export function LandingPageView({ page }: { page: ButterPage }) {
  const { fields } = page;
  const components = Array.isArray(fields.body) ? fields.body : null;
  const heroImage = safeUrl(fields.hero_image);

  return (
    <article className="landing" aria-label={page.name}>
      {components ? (
        components.map((component, index) => (
          <ComponentBlock key={`${component.type}-${index}`} component={component} />
        ))
      ) : (
        <section className="block hero">
          <div className="hero-copy">
            <h1>{fields.headline || page.name}</h1>
            <RichText value={fields.subheadline} className="lede" />
            {typeof fields.body === "string" ? (
              <RichText value={fields.body} />
            ) : null}
          </div>
          {heroImage ? (
            <img src={heroImage} alt={fields.headline || page.name} />
          ) : null}
        </section>
      )}
    </article>
  );
}
