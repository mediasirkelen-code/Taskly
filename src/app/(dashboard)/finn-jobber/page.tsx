import { Suspense } from "react";
import Link from "next/link";
import { createDashboardClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { JobGrid } from "@/components/jobs/job-grid";
import { JobGridSkeleton } from "@/components/jobs/job-card-skeleton";
import { Button } from "@/components/ui/button";
import { Bookmark } from "lucide-react";
import type { JobCardData } from "@/components/jobs/job-card";
import { FinnJobberClient } from "./client";

export const metadata = {
  title: "Finn jobber — Taskly",
};

const ITEMS_PER_PAGE = 12;

export default async function FinnJobberPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;

  const kategori = (params.kategori as string) || "alle";
  const sok = (params.sok as string) || "";
  const by = (params.by as string) || "";
  const budsjettMin = params.budsjettMin ? Number(params.budsjettMin) : null;
  const budsjettMaks = params.budsjettMaks ? Number(params.budsjettMaks) : null;
  const sorter = (params.sorter as string) || "newest";
  const side = params.side ? Number(params.side) : 1;

  const supabase = await createDashboardClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/logg-inn");

  // Get business for bookmark status
  const { data: business } = await supabase
    .from("businesses")
    .select("id")
    .eq("profile_id", user.id)
    .single();

  if (!business) redirect("/registrer-bedrift");

  // Fetch categories from database
  const { data: dbCategories } = await supabase
    .from("categories")
    .select("slug, name")
    .order("name");

  const categories = (dbCategories ?? []).map((c) => ({
    slug: c.slug,
    name: c.name,
  }));

  // Build query
  let query = supabase
    .from("jobs")
    .select(
      `id, title, description, city, postal_code, budget_min, budget_max,
       deadline, created_at, status, category_id,
       categories!inner(id, name, slug),
       profiles!inner(full_name, avatar_url),
       bids(count)`,
      { count: "exact" }
    )
    .eq("status", "open");

  // Text search
  if (sok) {
    query = query.textSearch("fts", sok, {
      type: "websearch",
      config: "norwegian",
    });
  }

  // Category filter
  if (kategori && kategori !== "alle") {
    query = query.eq("categories.slug", kategori);
  }

  // City filter
  if (by) {
    query = query.ilike("city", `%${by}%`);
  }

  // Budget range
  if (budsjettMin) {
    query = query.gte("budget_max", budsjettMin);
  }
  if (budsjettMaks) {
    query = query.lte("budget_min", budsjettMaks);
  }

  // Sorting
  switch (sorter) {
    case "budget_desc":
      query = query.order("budget_max", { ascending: false, nullsFirst: false });
      break;
    case "budget_asc":
      query = query.order("budget_min", { ascending: true, nullsFirst: false });
      break;
    case "deadline":
      query = query.order("deadline", { ascending: true, nullsFirst: false });
      break;
    default:
      query = query.order("created_at", { ascending: false });
  }

  // Pagination
  const from = (side - 1) * ITEMS_PER_PAGE;
  const to = from + ITEMS_PER_PAGE - 1;
  query = query.range(from, to);

  const { data: rawJobs, count } = await query;

  // Fetch bookmarks for this business
  const jobIds = (rawJobs as Array<{ id: string }> | null)?.map((j) => j.id) ?? [];
  const { data: bookmarks } = jobIds.length
    ? await supabase
        .from("job_bookmarks")
        .select("job_id")
        .eq("business_id", business.id)
        .in("job_id", jobIds)
    : { data: [] };

  const bookmarkedIds = new Set(
    (bookmarks as { job_id: string }[] | null)?.map((b) => b.job_id) ?? []
  );

  const jobs: JobCardData[] = ((rawJobs ?? []) as Array<{
    id: string;
    title: string;
    description: string;
    city: string | null;
    postal_code: string | null;
    budget_min: number | null;
    budget_max: number | null;
    deadline: string | null;
    created_at: string;
    status: string;
    category_id: string;
    categories: unknown;
    profiles: unknown;
    bids: unknown;
  }>).map((row) => {
    const categories = row.categories as unknown as { name: string; slug: string };
    const profiles = row.profiles as unknown as {
      full_name: string | null;
      avatar_url: string | null;
    };
    const bids = row.bids as unknown as { count: number }[];

    return {
      id: row.id,
      title: row.title,
      description: row.description,
      city: row.city,
      postal_code: row.postal_code,
      budget_min: row.budget_min,
      budget_max: row.budget_max,
      deadline: row.deadline,
      created_at: row.created_at,
      category_name: categories?.name ?? "Ukjent",
      category_slug: categories?.slug ?? "",
      consumer_name: profiles?.full_name ?? null,
      consumer_avatar: profiles?.avatar_url ?? null,
      bid_count: bids?.[0]?.count ?? 0,
      is_bookmarked: bookmarkedIds.has(row.id),
    };
  });

  const totalPages = Math.ceil((count ?? 0) / ITEMS_PER_PAGE);
  const hasFilters = sok || by || budsjettMin || budsjettMaks || (kategori && kategori !== "alle");
  const showFeatured = !hasFilters && sorter === "newest" && side === 1;

  // Featured = top 3 by budget on first page with no filters
  const featured = showFeatured
    ? [...jobs]
        .sort((a, b) => (b.budget_max ?? 0) - (a.budget_max ?? 0))
        .slice(0, 3)
    : [];

  const featuredIds = new Set(featured.map((j) => j.id));
  const regularJobs = showFeatured
    ? jobs.filter((j) => !featuredIds.has(j.id))
    : jobs;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Finn jobber</h1>
          <p className="text-sm text-muted-foreground">
            {count ?? 0} oppdrag funnet
          </p>
        </div>
        <Button variant="outline" size="sm" asChild>
          <Link href="/finn-jobber/lagrede">
            <Bookmark className="mr-2 h-4 w-4" />
            Lagrede
          </Link>
        </Button>
      </div>

      <Suspense fallback={<JobGridSkeleton count={8} />}>
        <FinnJobberClient
          jobs={jobs}
          featured={featured}
          regularJobs={regularJobs}
          showFeatured={showFeatured}
          totalPages={totalPages}
          currentPage={side}
          totalCount={count ?? 0}
          activeCategory={kategori}
          categories={categories}
          search={sok}
          sort={sorter}
          city={by}
          budgetMin={budsjettMin}
          budgetMax={budsjettMaks}
        />
      </Suspense>
    </div>
  );
}
