import { redirect } from "next/navigation";
import { createDashboardClient } from "@/lib/supabase/server";
import { DashboardSidebar } from "@/components/dashboard/dashboard-sidebar";
import { ConsumerSidebar } from "@/components/dashboard/consumer-sidebar";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Menu } from "lucide-react";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createDashboardClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/logg-inn");

  // Fetch profile
  const { data: profile } = await supabase
    .from("profiles")
    .select("role, full_name, avatar_url")
    .eq("id", user.id)
    .single();

  if (!profile) {
    redirect("/logg-inn");
  }

  if (profile.role === "admin") {
    redirect("/admin");
  }

  if (profile.role !== "business" && profile.role !== "consumer") {
    redirect("/");
  }

  let sidebarContent: React.ReactNode;

  if (profile.role === "business") {
    // Fetch business (simple query — no nested joins with .single())
    const { data: business } = await supabase
      .from("businesses")
      .select("id, company_name, description, city, postal_code, avg_rating, total_reviews")
      .eq("profile_id", user.id)
      .maybeSingle();

    if (!business) {
      redirect("/registrer-bedrift");
    }

    // Fetch categories separately
    const { data: bizCatRows } = await supabase
      .from("business_categories")
      .select("categories(name)")
      .eq("business_id", business.id);

    const categories = (bizCatRows ?? [])
      .map((row) => (row.categories as unknown as { name: string }))
      .filter(Boolean);

    const businessProfile = {
      company_name: business.company_name,
      avatar_url: profile.avatar_url ?? null,
      avg_rating: business.avg_rating,
      total_reviews: business.total_reviews,
      categories,
    };

    // Fetch recent activity (last 5 bids with consumer info)
    const { data: recentBids } = await supabase
      .from("bids")
      .select(
        `
        id, created_at, status,
        jobs!inner(consumer_id, title, profiles!consumer_id(full_name, avatar_url))
      `
      )
      .eq("business_id", business.id)
      .order("created_at", { ascending: false })
      .limit(5);

    const recentActivity = ((recentBids ?? []) as Array<{
      id: string;
      created_at: string;
      status: string;
      jobs: unknown;
    }>).map((bid) => {
      const jobs = bid.jobs as {
        consumer_id: string;
        title: string;
        profiles: { full_name: string | null; avatar_url: string | null };
      };
      return {
        id: bid.id,
        consumer_name: jobs.profiles.full_name,
        consumer_avatar: jobs.profiles.avatar_url,
        action:
          bid.status === "accepted"
            ? "Aksepterte anbudet"
            : bid.status === "rejected"
              ? "Avslo anbudet"
              : "Sendte anbud",
      };
    });

    sidebarContent = (
      <DashboardSidebar
        business={businessProfile}
        recentActivity={recentActivity}
      />
    );
  } else {
    // Consumer flow — fetch job count
    const { count: jobCount } = await supabase
      .from("jobs")
      .select("*", { count: "exact", head: true })
      .eq("consumer_id", user.id);

    sidebarContent = (
      <ConsumerSidebar
        profile={{
          full_name: profile.full_name,
          avatar_url: profile.avatar_url ?? null,
          job_count: jobCount ?? 0,
        }}
      />
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      <div className="flex gap-6 flex-col lg:flex-row">
        {/* Mobile sidebar trigger */}
        <div className="lg:hidden">
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="outline" size="sm">
                <Menu className="mr-2 h-4 w-4" />
                Meny
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-80 p-4">
              {sidebarContent}
            </SheetContent>
          </Sheet>
        </div>

        {/* Desktop sidebar */}
        <div className="hidden lg:block">{sidebarContent}</div>

        {/* Main content */}
        <main className="flex-1 min-w-0">{children}</main>
      </div>
    </div>
  );
}
