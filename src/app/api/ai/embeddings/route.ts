import { NextRequest, NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/server";
import {
  buildJobEmbeddingText,
  buildBusinessEmbeddingText,
  generateEmbedding,
} from "@/lib/ai/embeddings";

export async function POST(request: NextRequest) {
  // Verify cron secret
  const authHeader = request.headers.get("authorization");
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = await createServiceClient();

  // Fetch pending items (up to 10)
  const { data: queue, error: queueError } = await supabase
    .from("embedding_queue")
    .select("*")
    .eq("status", "pending")
    .lt("attempts", 3)
    .order("created_at", { ascending: true })
    .limit(10);

  if (queueError || !queue?.length) {
    return NextResponse.json({ processed: 0 });
  }

  let processed = 0;
  const jobsToNotify: string[] = [];

  for (const item of queue) {
    try {
      // Mark as processing
      await supabase
        .from("embedding_queue")
        .update({ status: "processing", updated_at: new Date().toISOString() })
        .eq("id", item.id);

      let embeddingText: string;

      if (item.target_type === "job") {
        // Fetch job with category
        const { data: job } = await supabase
          .from("jobs")
          .select("title, description, city, postal_code, budget_min, budget_max, deadline, category_id, categories(name)")
          .eq("id", item.target_id)
          .single();

        if (!job) throw new Error("Job not found");

        const categories = job.categories as unknown as { name: string } | null;
        embeddingText = buildJobEmbeddingText({
          title: job.title,
          description: job.description,
          category_name: categories?.name,
          city: job.city,
          postal_code: job.postal_code,
          budget_min: job.budget_min,
          budget_max: job.budget_max,
          deadline: job.deadline,
        });
      } else {
        // Fetch business with categories
        const { data: business } = await supabase
          .from("businesses")
          .select("company_name, description, city, postal_code, avg_rating, total_reviews")
          .eq("id", item.target_id)
          .single();

        if (!business) throw new Error("Business not found");

        const { data: bizCats } = await supabase
          .from("business_categories")
          .select("categories(name)")
          .eq("business_id", item.target_id);

        const categoryNames = bizCats?.map(
          (bc: { categories: unknown }) => (bc.categories as { name: string })?.name
        ).filter(Boolean) ?? [];

        embeddingText = buildBusinessEmbeddingText({
          ...business,
          category_names: categoryNames,
        });
      }

      // Generate embedding
      const embedding = await generateEmbedding(embeddingText);

      // Store embedding
      const table = item.target_type === "job" ? "jobs" : "businesses";
      const embeddingStr = `[${embedding.join(",")}]`;

      await supabase
        .from(table)
        .update({
          embedding: embeddingStr,
          embedding_updated_at: new Date().toISOString(),
        } as Record<string, unknown>)
        .eq("id", item.target_id);

      // Mark as completed
      await supabase
        .from("embedding_queue")
        .update({ status: "completed", updated_at: new Date().toISOString() })
        .eq("id", item.id);

      if (item.target_type === "job") {
        jobsToNotify.push(item.target_id);
      }

      processed++;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Unknown error";
      await supabase
        .from("embedding_queue")
        .update({
          status: "failed",
          attempts: item.attempts + 1,
          error: errorMessage,
          updated_at: new Date().toISOString(),
        })
        .eq("id", item.id);

      // Reset to pending if retries remain
      if (item.attempts + 1 < 3) {
        await supabase
          .from("embedding_queue")
          .update({ status: "pending" })
          .eq("id", item.id);
      }
    }
  }

  // Notify matching businesses for newly embedded jobs
  for (const jobId of jobsToNotify) {
    try {
      const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
      await fetch(`${baseUrl}/api/ai/notify-matches`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${process.env.CRON_SECRET}`,
        },
        body: JSON.stringify({ job_id: jobId }),
      });
    } catch {
      // Non-critical: notification failure shouldn't block embedding processing
    }
  }

  return NextResponse.json({ processed });
}
