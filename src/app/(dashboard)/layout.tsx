import { redirect } from "next/navigation";
import { createDashboardClient } from "@/lib/supabase/server";
import { DashboardSidebar } from "@/components/dashboard/dashboard-sidebar";
import { ConsumerSidebar } from "@/components/dashboard/consumer-sidebar";
import { RealtimeMessengerProvider } from "@/components/messaging/realtime-messenger-provider";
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

  // Fetch unread notification count
  const { count: unreadCount } = await supabase
    .from("notifications")
    .select("*", { count: "exact", head: true })
    .eq("user_id", user.id)
    .eq("is_read", false);

  let sidebarContent: React.ReactNode;
  let unreadMessageCount = 0;

  if (profile.role === "business") {
    // Fetch business (simple query — no nested joins with .single())
    const { data: business } = await supabase
      .from("businesses")
      .select("id, company_name, description, city, postal_code, avg_rating, total_reviews, availability, slug, is_verified, org_number, verification_status")
      .eq("profile_id", user.id)
      .maybeSingle();

    if (!business) {
      redirect("/registrer-bedrift");
    }

    // Fetch unread message count for business
    unreadMessageCount = 0;
    const { data: bizConvs } = await supabase
      .from("conversations")
      .select("id")
      .eq("business_id", business.id);

    if (bizConvs && bizConvs.length > 0) {
      const convIds = bizConvs.map((c) => c.id);
      const { count: msgCount } = await supabase
        .from("messages")
        .select("*", { count: "exact", head: true })
        .in("conversation_id", convIds)
        .eq("is_read", false)
        .neq("sender_id", user.id);
      unreadMessageCount = msgCount ?? 0;
    }

    // Fetch categories separately
    const { data: bizCatRows } = await supabase
      .from("business_categories")
      .select("categories(name)")
      .eq("business_id", business.id);

    const categories = (bizCatRows ?? [])
      .map((row) => (row.categories as unknown as { name: string }))
      .filter(Boolean);

    // Fetch business stats via RPC
    const { data: statsData } = await supabase
      .rpc("get_business_stats", { p_business_id: business.id });
    const stats = (statsData as { jobs_completed: number; avg_response_hours: number }[] | null)?.[0] ?? {
      jobs_completed: 0,
      avg_response_hours: 0,
    };

    // Compute profile completeness
    const { computeProfileCompleteness } = await import("@/lib/utils/profile-completeness");
    const completeness = computeProfileCompleteness({
      company_name: business.company_name,
      description: business.description ?? null,
      org_number: business.org_number ?? null,
      city: business.city ?? null,
      postal_code: business.postal_code ?? null,
      avatar_url: profile.avatar_url ?? null,
      category_count: categories.length,
    });

    const businessProfile = {
      company_name: business.company_name,
      avatar_url: profile.avatar_url ?? null,
      avg_rating: business.avg_rating,
      total_reviews: business.total_reviews,
      categories,
      availability: (business.availability as string) ?? "available",
      slug: business.slug ?? null,
      verification_status: (business.verification_status as string) ?? "none",
      jobs_completed: stats.jobs_completed,
      avg_response_hours: stats.avg_response_hours,
      completeness,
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
        unreadCount={unreadCount ?? 0}
        unreadMessageCount={unreadMessageCount}
      />
    );
  } else {
    // Consumer flow — fetch job count
    const { count: jobCount } = await supabase
      .from("jobs")
      .select("*", { count: "exact", head: true })
      .eq("consumer_id", user.id);

    // Fetch unread message count for consumer
    unreadMessageCount = 0;
    const { data: consumerConvs } = await supabase
      .from("conversations")
      .select("id")
      .eq("consumer_id", user.id);

    if (consumerConvs && consumerConvs.length > 0) {
      const convIds = consumerConvs.map((c) => c.id);
      const { count: msgCount } = await supabase
        .from("messages")
        .select("*", { count: "exact", head: true })
        .in("conversation_id", convIds)
        .eq("is_read", false)
        .neq("sender_id", user.id);
      unreadMessageCount = msgCount ?? 0;
    }

    sidebarContent = (
      <ConsumerSidebar
        profile={{
          full_name: profile.full_name,
          avatar_url: profile.avatar_url ?? null,
          job_count: jobCount ?? 0,
        }}
        unreadCount={unreadCount ?? 0}
        unreadMessageCount={unreadMessageCount}
      />
    );
  }

  return (
    <RealtimeMessengerProvider
      userId={user.id}
      userName={profile.full_name ?? "Bruker"}
      initialUnreadTotal={unreadMessageCount}
    >
      <div className="mx-auto px-4 py-6 sm:px-6 lg:px-8" style={{ maxWidth: "80%" }}>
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
    </RealtimeMessengerProvider>
  );
}
