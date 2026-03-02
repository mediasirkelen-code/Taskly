import { NextRequest, NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/server";

const MATCH_THRESHOLD = 0.4;

export async function POST(request: NextRequest) {
  // Verify cron secret
  const authHeader = request.headers.get("authorization");
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const jobId = body.job_id;
  if (!jobId) {
    return NextResponse.json({ error: "Missing job_id" }, { status: 400 });
  }

  const supabase = await createServiceClient();

  // Fetch job info for notification body
  const { data: job } = await supabase
    .from("jobs")
    .select("title, city, category_id, categories(name)")
    .eq("id", jobId)
    .single();

  if (!job) {
    return NextResponse.json({ error: "Job not found" }, { status: 404 });
  }

  // Find matching businesses
  const { data: matches } = await supabase.rpc("match_businesses_to_job", {
    p_job_id: jobId,
    p_limit: 50,
  });

  if (!matches?.length) {
    return NextResponse.json({ notified: 0 });
  }

  const categories = job.categories as unknown as { name: string } | null;
  const categoryName = categories?.name ?? "";

  let notified = 0;
  for (const match of matches) {
    if (match.total_score < MATCH_THRESHOLD) continue;

    await supabase.from("notifications").insert({
      user_id: match.profile_id,
      type: "job_match",
      title: "Nytt oppdrag som passer deg",
      body: `"${job.title}" i ${job.city || "ukjent sted"} — ${categoryName}`,
      data: { job_id: jobId },
    });
    notified++;
  }

  return NextResponse.json({ notified });
}
