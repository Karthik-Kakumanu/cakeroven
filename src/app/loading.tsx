export default function Loading() {
  return (
    <section
      role="status"
      aria-live="polite"
      aria-label="Loading page"
      className="mx-auto min-h-[55vh] max-w-7xl px-4 py-8 sm:px-6 lg:px-8"
    >
      <div className="flex items-center gap-3 text-sm font-medium text-[#783C2D]">
        <span className="relative flex h-3 w-3" aria-hidden="true">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#D54F62]/30" />
          <span className="relative inline-flex h-3 w-3 rounded-full bg-[#D54F62]" />
        </span>
        Loading your page…
      </div>
      <div
        aria-hidden="true"
        className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
      >
        <div className="h-44 rounded-2xl bg-[#FFF3F5]" />
        <div className="hidden h-44 rounded-2xl bg-[#FAF5F1] sm:block" />
        <div className="hidden h-44 rounded-2xl bg-[#FFF8F5] lg:block" />
      </div>
    </section>
  );
}
