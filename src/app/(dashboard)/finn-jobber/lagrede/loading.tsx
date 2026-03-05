import { JobGridSkeleton } from "@/components/jobs/job-card-skeleton";

function Skeleton({ className }: { className?: string }) {
  return (
    <div className={`animate-pulse rounded-md bg-navy-100 ${className ?? ""}`} />
  );
}

export default function SavedJobsLoading() {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Skeleton className="h-5 w-5" />
        <div>
          <Skeleton className="h-8 w-48" />
          <Skeleton className="mt-2 h-4 w-32" />
        </div>
      </div>
      <JobGridSkeleton count={4} />
    </div>
  );
}
