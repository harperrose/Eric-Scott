import { LoadingState } from "@/components/status";

export default function Loading() {
  return (
    <main className="shell">
      <LoadingState label="Loading content from ButterCMS…" />
    </main>
  );
}
