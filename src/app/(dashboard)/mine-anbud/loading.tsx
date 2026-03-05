function Skeleton({ className }: { className?: string }) {
  return (
    <div className={`animate-pulse rounded-md bg-navy-100 ${className ?? ""}`} />
  );
}

export default function MineAnbudLoading() {
  return (
    <div className="space-y-6">
      <div>
        <Skeleton className="h-8 w-40" />
        <Skeleton className="mt-2 h-4 w-52" />
      </div>

      <Skeleton className="h-10 w-full max-w-md rounded-[10px]" />

      <div className="space-y-3">
        {[1, 2, 3, 4, 5].map((i) => (
          <Skeleton key={i} className="h-20 rounded-[14px]" />
        ))}
      </div>
    </div>
  );
}
