"use client";

import { Fragment, useState, type ReactNode } from "react";
import type { ProjectSubcategory } from "@/lib/projects";

export function ProjectBlocks({
  rows,
  subcategories,
}: {
  rows: { id: number; content: ReactNode }[];
  subcategories: ProjectSubcategory[];
}) {
  const [selected, setSelected] = useState("");
  const category = subcategories.find(({ slug }) => slug === selected);
  const ids = category && new Set(category.blockIds);

  return (
    <>
      {subcategories.length > 0 && (
        <div className="category-bar">
          <label>
            Subcategory
            <select value={selected} onChange={(event) => setSelected(event.target.value)}>
              <option value="">All blocks</option>
              {subcategories.map(({ slug, name }) => (
                <option key={slug} value={slug}>{name}</option>
              ))}
            </select>
          </label>
        </div>
      )}
      <ul className="project-blocks" aria-label={category ? `${category.name} blocks` : "Channel contents"}>
        {rows.map(({ id, content }, index) =>
          (!ids || ids.has(id)) && <Fragment key={`${id}-${index}`}>{content}</Fragment>,
        )}
      </ul>
    </>
  );
}
