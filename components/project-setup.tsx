export function ProjectSetupNotice() {
  return (
    <div className="status status-empty">
      <h2>Portfolio projects are not in ButterCMS yet</h2>
      <p>
        Create a Page Type named Project. Its API slug is <code>project</code>.
        Publish one page for each project with these fields:
      </p>
      <ul className="setup-fields">
        <li>
          <code>title</code> — short text
        </li>
        <li>
          <code>hero_image</code> — media
        </li>
        <li>
          <code>overview</code> — long text
        </li>
        <li>
          <code>body</code> — WYSIWYG
        </li>
        <li>
          <code>gallery</code> — repeater with an <code>image</code> media field
        </li>
        <li>
          <code>related_projects</code> — one-to-many reference to Project pages
        </li>
      </ul>
    </div>
  );
}
