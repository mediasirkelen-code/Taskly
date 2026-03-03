import { notFound } from "next/navigation";
import { createDashboardClient } from "@/lib/supabase/server";
import { getJobForEdit } from "@/lib/actions/jobs";
import { EditJobForm } from "./edit-job-form";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createDashboardClient();
  const { data: job } = await supabase.from("jobs").select("title").eq("id", id).single();
  return { title: job ? `Rediger: ${job.title} — Taskly` : "Rediger jobb — Taskly" };
}

export default async function EditJobPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const job = await getJobForEdit(id);
  if (!job) notFound();

  const supabase = await createDashboardClient();
  const { data: categories } = await supabase
    .from("categories")
    .select("id, name, slug, icon")
    .eq("is_active", true)
    .order("sort_order");

  return <EditJobForm job={job} categories={categories ?? []} />;
}
