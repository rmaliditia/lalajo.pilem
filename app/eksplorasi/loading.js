export default function LoadingEksplorasi() {
  return (
    <div className="space-y-4">
      <div className="h-5 w-56 animate-pulse rounded-lg bg-[#3a2d22]" />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
        {[1, 2, 3, 4, 5, 6].map((n) => (
          <div
            key={n}
            className="aspect-[3/4] animate-pulse rounded-2xl border border-[#d6bfa6]/10 bg-[#33271e]/80"
          />
        ))}
      </div>
    </div>
  );
}
