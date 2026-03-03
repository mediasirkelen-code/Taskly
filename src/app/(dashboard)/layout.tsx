import { redirect } from "next/navigation";
import { createDashboardClient } from "@/lib/supabase/server";
import { DashboardSidebar } from "@/components/dashboard/dashboard-sidebar";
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

  if (profile.role !== "business") {
    redirect("/");
  }

  // Fetch business with categories
  const { data: business } = await supabase
    .from("businesses")
    .select(
      `
      id, company_name, description, city, postal_code,
      avg_rating, total_reviews,
      profiles(avatar_url),
      business_categories(categories(name))
    `
    )
    .eq("profile_id", user.id)
    .single();

  if (!business) {
    redirect("/registrer-bedrift");
  }

  const profiles = business.profiles as unknown as { avatar_url: string | null } | null;
  const bizCats = business.business_categories as unknown as {
    categories: { name: string };
  }[];

  const businessProfile = {
    company_name: business.company_name,
    avatar_url: profiles?.avatar_url ?? null,
    avg_rating: business.avg_rating,
    total_reviews: business.total_reviews,
    categories: bizCats?.map((bc) => bc.categories) ?? [],
  };

  // Fetch recent activity (last 5 bids with consumer info)
  const { data: recentBids } = await supabase
    .from("bids")
    .select(
      `
      id, created_at, status,
      jobs!inner(consumer_id, title, profiles!inner(full_name, avatar_url))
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

  const sidebarContent = (
    <DashboardSidebar
      business={businessProfile}
      recentActivity={recentActivity}
    />
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      <div className="flex gap-6 flex-col lg:flex-row">
        {/* Mobile sidebar trigger */}
        <div className="lg:hidden">
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="outline" size="sm">
                <Menu className="mr-2 h-4 w-4" />
                Profil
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
