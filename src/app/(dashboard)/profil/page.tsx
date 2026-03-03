import { createDashboardClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { ProfileForm } from "./profile-form";

export const metadata = {
  title: "Profil — Taskly",
};

export default async function ProfilPage() {
  const supabase = await createDashboardClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/logg-inn");

  const { data: profile } = await supabase
    .from("profiles")
    .select("id, full_name, phone, avatar_url, role")
    .eq("id", user.id)
    .single();

  if (!profile) redirect("/logg-inn");

  let business = null;
  let businessCategorySlugs: string[] = [];

  if (profile.role === "business") {
    // Fetch business record
    const { data: biz } = await supabase
      .from("businesses")
      .select("id, company_name, org_number, description, city, postal_code, verification_status, rejection_reason")
      .eq("profile_id", profile.id)
      .maybeSingle();

    if (biz) {
      business = biz;

      // Fetch business categories (get slugs via join)
      const { data: bizCatRows } = await supabase
        .from("business_categories")
        .select("categories(slug)")
        .eq("business_id", biz.id);

      businessCategorySlugs = (bizCatRows ?? [])
        .map((row) => (row.categories as unknown as { slug: string })?.slug)
        .filter(Boolean);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Profilinnstillinger</h1>
        <p className="text-sm text-muted-foreground">
          Administrer profilen din og kontoinnstillinger
        </p>
      </div>

      <ProfileForm
        profile={{ ...profile, email: user.email ?? null }}
        business={business}
        businessCategories={businessCategorySlugs}
      />
    </div>
  );
}
