import OpenAI from "openai";

let _openai: OpenAI | null = null;
function getOpenAI(): OpenAI {
  if (!_openai) {
    _openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY! });
  }
  return _openai;
}

export function buildJobEmbeddingText(job: {
  title: string;
  description: string;
  category_name?: string;
  city?: string | null;
  postal_code?: string | null;
  budget_min?: number | null;
  budget_max?: number | null;
  deadline?: string | null;
}): string {
  const parts = [
    `Oppdrag: ${job.title}`,
    job.description,
  ];

  if (job.category_name) parts.push(`Kategori: ${job.category_name}`);
  if (job.city) parts.push(`Sted: ${job.city}`);
  if (job.postal_code) parts.push(`Postnummer: ${job.postal_code}`);

  if (job.budget_min && job.budget_max) {
    parts.push(`Budsjett: ${job.budget_min}–${job.budget_max} kr`);
  } else if (job.budget_max) {
    parts.push(`Budsjett: inntil ${job.budget_max} kr`);
  } else if (job.budget_min) {
    parts.push(`Budsjett: fra ${job.budget_min} kr`);
  }

  if (job.deadline) parts.push(`Frist: ${job.deadline}`);

  return parts.join("\n");
}

export function buildBusinessEmbeddingText(business: {
  company_name: string;
  description?: string | null;
  city?: string | null;
  postal_code?: string | null;
  avg_rating?: number;
  total_reviews?: number;
  category_names?: string[];
}): string {
  const parts = [
    `Bedrift: ${business.company_name}`,
  ];

  if (business.description) parts.push(business.description);
  if (business.category_names?.length) {
    parts.push(`Tjenester: ${business.category_names.join(", ")}`);
  }
  if (business.city) parts.push(`Sted: ${business.city}`);
  if (business.postal_code) parts.push(`Postnummer: ${business.postal_code}`);
  if (business.avg_rating && business.total_reviews) {
    parts.push(`Vurdering: ${business.avg_rating}/5 (${business.total_reviews} anmeldelser)`);
  }

  return parts.join("\n");
}

export async function generateEmbedding(text: string): Promise<number[]> {
  const response = await getOpenAI().embeddings.create({
    model: "text-embedding-3-small",
    input: text,
    dimensions: 1536,
  });

  return response.data[0].embedding;
}
