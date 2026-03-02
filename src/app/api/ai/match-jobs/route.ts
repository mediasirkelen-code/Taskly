import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const supabase = await createClient();
  if (!supabase) {
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Resolve business_id
  const { data: business } = await supabase
    .from("businesses")
    .select("id")
    .eq("profile_id", user.id)
    .single();

  if (!business) {
    return NextResponse.json({ error: "No business profile" }, { status: 404 });
  }

  const { searchParams } = new URL(request.url);
  const categoryId = searchParams.get("category_id") || undefined;
  const city = searchParams.get("city") || undefined;
  const limit = parseInt(searchParams.get("limit") || "20", 10);

  const { data, error } = await supabase.rpc("match_jobs_to_business", {
    p_business_id: business.id,
    p_limit: limit,
    p_category_id: categoryId,
    p_city: city,
  });

  if (error) {
    console.error("match_jobs_to_business error:", error);
    return NextResponse.json({ error: "Matching failed" }, { status: 500 });
  }

  return NextResponse.json({ jobs: data ?? [] });
}
