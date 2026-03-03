import { JobCard, type JobCardData } from "./job-card";

export function JobGrid({
  jobs,
  variant = "default",
}: {
  jobs: JobCardData[];
  variant?: "default" | "featured";
}) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {jobs.map((job) => (
        <JobCard key={job.id} job={job} variant={variant} />
      ))}
    </div>
  );
}
