"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { jobSchema } from "@/lib/validations";

const ITEMS_PER_PAGE = 12;

export async function getFilteredJobs({
  search,
  category,
  city,
  budgetMin,
  budgetMax,
  sort = "newest",
  page = 1,
}: {
  search?: string;
  category?: string;
  city?: string;
  budgetMin?: number;
  budgetMax?: number;
  sort?: string;
  page?: number;
}) {
  const supabase = await createClient();
  if (!supabase) return { jobs: [], count: 0 };

  let query = supabase
    .from("jobs")
    .select(
      `
      id, title, description, city, postal_code, budget_min, budget_max,
      status, deadline, created_at, consumer_id,
      category_id,
      categories!inner(id, name, slug),
      profiles!consumer_id(id, full_name, avatar_url),
      bids(count)
    `,
      { count: "exact" }
    )
    .eq("status", "open");

  // Text search using Norwegian FTS
  if (search) {
    query = query.textSearch("fts", search, {
      type: "websearch",
      config: "norwegian",
    });
  }

  // Category filter by slug
  if (category && category !== "alle") {
    query = query.eq("categories.slug", category);
  }

  // City filter
  if (city) {
    query = query.ilike("city", `%${city}%`);
  }

  // Budget range
  if (budgetMin) {
    query = query.gte("budget_max", budgetMin);
  }
  if (budgetMax) {
    query = query.lte("budget_min", budgetMax);
  }

  // Sorting
  switch (sort) {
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
  const from = (page - 1) * ITEMS_PER_PAGE;
  const to = from + ITEMS_PER_PAGE - 1;
  query = query.range(from, to);

  const { data, count, error } = await query;

  if (error) {
    console.error("getFilteredJobs error:", error);
    return { jobs: [], count: 0 };
  }

  return {
    jobs: data ?? [],
    count: count ?? 0,
    totalPages: Math.ceil((count ?? 0) / ITEMS_PER_PAGE),
  };
}

export async function createJob(formData: FormData) {
  const supabase = await createClient();
  if (!supabase) return { error: "Ikke autentisert" };

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Ikke autentisert" };

  // Validate input
  const categoryIdsRaw = formData.get("category_ids");
  let categoryIds: string[] = [];
  try {
    categoryIds = JSON.parse(categoryIdsRaw as string);
  } catch {
    return { error: "Ugyldig kategori-data" };
  }

  const raw = {
    title: formData.get("title"),
    description: formData.get("description"),
    category_ids: categoryIds,
    city: formData.get("city"),
    postal_code: formData.get("postal_code"),
    address: formData.get("address") || undefined,
    budget_min: formData.get("budget_min") || undefined,
    budget_max: formData.get("budget_max") || undefined,
    deadline: formData.get("deadline") || undefined,
  };

  const result = jobSchema.safeParse(raw);
  if (!result.success) {
    return { error: result.error.issues[0].message };
  }

  // Insert job (primary category = first selected)
  const { data: job, error: jobError } = await supabase
    .from("jobs")
    .insert({
      consumer_id: user.id,
      category_id: result.data.category_ids[0],
      title: result.data.title,
      description: result.data.description,
      city: result.data.city,
      postal_code: result.data.postal_code,
      address: result.data.address ?? null,
      budget_min: result.data.budget_min ?? null,
      budget_max: result.data.budget_max ?? null,
      deadline: result.data.deadline ?? null,
      status: "open",
    })
    .select("id")
    .single();

  if (jobError || !job) {
    console.error("createJob error:", jobError);
    return { error: "Kunne ikke opprette oppdraget. Prøv igjen." };
  }

  // Insert all categories into junction table
  const catRows = result.data.category_ids.map((catId) => ({
    job_id: job.id,
    category_id: catId,
  }));

  const { error: catError } = await supabase
    .from("job_categories")
    .insert(catRows);

  if (catError) {
    console.error("createJob category insert error:", catError);
  }

  // Insert images if any
  const imagePaths = formData.getAll("image_paths") as string[];
  if (imagePaths.length > 0) {
    const imageRows = imagePaths.map((path, index) => ({
      job_id: job.id,
      storage_path: path,
      sort_order: index,
    }));

    const { error: imgError } = await supabase
      .from("job_images")
      .insert(imageRows);

    if (imgError) {
      console.error("createJob image insert error:", imgError);
    }
  }

  revalidatePath("/finn-jobber");
  revalidatePath("/dashboard");
  return { success: true, jobId: job.id };
}

export async function getJobForRepost(jobId: string) {
  const supabase = await createClient();
  if (!supabase) return null;

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: job } = await supabase
    .from("jobs")
    .select("id, title, description, city, postal_code, address, budget_min, budget_max, deadline, status, consumer_id")
    .eq("id", jobId)
    .single();

  if (!job || job.consumer_id !== user.id || job.status !== "cancelled") return null;

  // Fetch categories
  const { data: jobCategories } = await supabase
    .from("job_categories")
    .select("category_id")
    .eq("job_id", jobId);

  // Fetch images
  const { data: jobImages } = await supabase
    .from("job_images")
    .select("storage_path, sort_order")
    .eq("job_id", jobId)
    .order("sort_order");

  return {
    title: job.title,
    description: job.description,
    city: job.city,
    postal_code: job.postal_code,
    address: job.address,
    budget_min: job.budget_min,
    budget_max: job.budget_max,
    deadline: job.deadline,
    category_ids: jobCategories?.map((c) => c.category_id) ?? [],
    image_paths: jobImages?.map((i) => i.storage_path) ?? [],
  };
}

export async function deleteJobImage(imageId: string) {
  const supabase = await createClient();
  if (!supabase) return { error: "Ikke autentisert" };

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Ikke autentisert" };

  // Fetch image and verify ownership via the job's consumer_id
  const { data: image } = await supabase
    .from("job_images")
    .select("id, storage_path, jobs!inner(consumer_id)")
    .eq("id", imageId)
    .single();

  if (!image) return { error: "Bilde ikke funnet" };

  const job = image.jobs as unknown as { consumer_id: string };
  if (job.consumer_id !== user.id) {
    return { error: "Ingen tilgang" };
  }

  // Delete DB record first (authoritative), then storage (best-effort)
  const { error: dbError } = await supabase
    .from("job_images")
    .delete()
    .eq("id", imageId);

  if (dbError) {
    console.error("deleteJobImage db error:", dbError);
    return { error: "Kunne ikke slette bildeoppføringen" };
  }

  // Best-effort storage cleanup — DB record is already gone
  const { error: storageError } = await supabase.storage
    .from("job-images")
    .remove([image.storage_path]);

  if (storageError) {
    console.error("deleteJobImage storage cleanup error:", storageError);
  }

  return { success: true };
}

export async function getJobForEdit(jobId: string) {
  const supabase = await createClient();
  if (!supabase) return null;

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: job } = await supabase
    .from("jobs")
    .select(
      "id, title, description, city, postal_code, address, budget_min, budget_max, deadline, status, consumer_id"
    )
    .eq("id", jobId)
    .single();

  if (!job || job.consumer_id !== user.id || job.status !== "open") return null;

  const { data: jobCategories } = await supabase
    .from("job_categories")
    .select("category_id")
    .eq("job_id", jobId);

  const { data: jobImages } = await supabase
    .from("job_images")
    .select("id, storage_path, sort_order")
    .eq("job_id", jobId)
    .order("sort_order");

  const { count: bidCount } = await supabase
    .from("bids")
    .select("id", { count: "exact", head: true })
    .eq("job_id", jobId);

  return {
    ...job,
    category_ids: jobCategories?.map((c) => c.category_id) ?? [],
    images: jobImages ?? [],
    hasBids: (bidCount ?? 0) > 0,
  };
}

export async function updateJob(jobId: string, formData: FormData) {
  const supabase = await createClient();
  if (!supabase) return { error: "Ikke autentisert" };

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Ikke autentisert" };

  // Verify ownership and status
  const { data: job } = await supabase
    .from("jobs")
    .select("id, consumer_id, status")
    .eq("id", jobId)
    .single();

  if (!job) return { error: "Oppdrag ikke funnet" };
  if (job.consumer_id !== user.id) return { error: "Ingen tilgang" };
  if (job.status !== "open") return { error: "Kun åpne oppdrag kan redigeres" };

  // Check bid count
  const { count: bidCount } = await supabase
    .from("bids")
    .select("id", { count: "exact", head: true })
    .eq("job_id", jobId);

  const hasBids = (bidCount ?? 0) > 0;

  if (hasBids) {
    // Bids-locked mode: only description can be updated
    const description = formData.get("description") as string;
    if (
      !description ||
      description.length < 20 ||
      description.length > 2000
    ) {
      return {
        error: "Beskrivelse må være mellom 20 og 2000 tegn",
      };
    }

    const { error: updateError } = await supabase
      .from("jobs")
      .update({ description })
      .eq("id", jobId);

    if (updateError) {
      console.error("updateJob (bids-locked) error:", updateError);
      return { error: "Kunne ikke oppdatere oppdraget. Prøv igjen." };
    }
  } else {
    // No bids: full update allowed
    const categoryIdsRaw = formData.get("category_ids");
    let categoryIds: string[] = [];
    try {
      categoryIds = JSON.parse(categoryIdsRaw as string);
    } catch {
      return { error: "Ugyldig kategori-data" };
    }

    const raw = {
      title: formData.get("title"),
      description: formData.get("description"),
      category_ids: categoryIds,
      city: formData.get("city"),
      postal_code: formData.get("postal_code"),
      address: formData.get("address") || undefined,
      budget_min: formData.get("budget_min") || undefined,
      budget_max: formData.get("budget_max") || undefined,
      deadline: formData.get("deadline") || undefined,
    };

    const result = jobSchema.safeParse(raw);
    if (!result.success) {
      return { error: result.error.issues[0].message };
    }

    const { error: updateError } = await supabase
      .from("jobs")
      .update({
        category_id: result.data.category_ids[0],
        title: result.data.title,
        description: result.data.description,
        city: result.data.city,
        postal_code: result.data.postal_code,
        address: result.data.address ?? null,
        budget_min: result.data.budget_min ?? null,
        budget_max: result.data.budget_max ?? null,
        deadline: result.data.deadline ?? null,
      })
      .eq("id", jobId);

    if (updateError) {
      console.error("updateJob error:", updateError);
      return { error: "Kunne ikke oppdatere oppdraget. Prøv igjen." };
    }

    // Update categories: delete existing + re-insert
    await supabase.from("job_categories").delete().eq("job_id", jobId);

    const catRows = result.data.category_ids.map((catId) => ({
      job_id: jobId,
      category_id: catId,
    }));

    const { error: catError } = await supabase
      .from("job_categories")
      .insert(catRows);

    if (catError) {
      console.error("updateJob category insert error:", catError);
    }
  }

  // Handle new images (both modes)
  const imagePaths = formData.getAll("image_paths") as string[];
  if (imagePaths.length > 0) {
    // Get current max sort_order
    const { data: existingImages } = await supabase
      .from("job_images")
      .select("sort_order")
      .eq("job_id", jobId)
      .order("sort_order", { ascending: false })
      .limit(1);

    const startOrder =
      existingImages && existingImages.length > 0
        ? existingImages[0].sort_order + 1
        : 0;

    const imageRows = imagePaths.map((path, index) => ({
      job_id: jobId,
      storage_path: path,
      sort_order: startOrder + index,
    }));

    const { error: imgError } = await supabase
      .from("job_images")
      .insert(imageRows);

    if (imgError) {
      console.error("updateJob image insert error:", imgError);
    }
  }

  revalidatePath(`/mine-jobber/${jobId}`);
  revalidatePath("/finn-jobber");
  revalidatePath("/dashboard");
  return { success: true };
}
