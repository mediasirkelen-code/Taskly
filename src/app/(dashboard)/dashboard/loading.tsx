import { JobGridSkeleton } from "@/components/jobs/job-card-skeleton";

function Skeleton({ className }: { className?: string }) {
  return (
    <div className={`animate-pulse rounded-md bg-navy-100 ${className ?? ""}`} />
  );
}

export default function DashboardLoading() {
  return (
    <div className="space-y-8">
      <div>
        <Skeleton className="h-8 w-40" />
        <Skeleton className="mt-2 h-4 w-64" />
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <Skeleton key={i} className="h-20 rounded-[14px]" />
        ))}
      </div>

      <div>
        <Skeleton className="mb-4 h-6 w-48" />
        <JobGridSkeleton count={4} />
      </div>

      <div>
        <Skeleton className="mb-4 h-6 w-32" />
        <JobGridSkeleton count={4} />
      </div>
    </div>
  );
}
