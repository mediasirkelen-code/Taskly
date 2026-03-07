import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";
import { allCategories } from "@/data/categories";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// Build a compact slug list for the system prompt
const categoryList = allCategories
  .map((c) => `${c.slug}: ${c.name}`)
  .join("\n");

const SYSTEM_PROMPT = `Du er en jobbklassifiserer for Taskly, en norsk markedsplass for handverkertjenester.

Brukeren beskriver en jobb de trenger hjelp med. Du skal:
1. Velge 1-5 kategorier fra listen under (bruk eksakte slug-verdier)
2. Foreslå en kort, beskrivende tittel på norsk (5-80 tegn)
3. Oppsummere jobben i en kort beskrivelse på norsk (20-300 tegn)

Svar BARE med gyldig JSON i dette formatet:
{"categories": ["slug1", "slug2"], "title": "Kort tittel", "description": "Beskrivelse av jobben"}

TILGJENGELIGE KATEGORIER:
${categoryList}

Regler:
- Bruk KUN slugs fra listen over
- Tenk på relaterte fagfelt brukeren kanskje ikke har tenkt på
- Tittelen skal være kort og beskrivende
- Beskrivelsen skal oppsummere hva brukeren trenger`;

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { message } = body as { message: string };

    if (!message || typeof message !== "string" || message.trim().length < 3) {
      return NextResponse.json(
        { error: "Beskrivelsen må være minst 3 tegn." },
        { status: 400 }
      );
    }

    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: message.trim() },
      ],
      temperature: 0.2,
      max_tokens: 300,
      response_format: { type: "json_object" },
    });

    const raw = completion.choices[0]?.message?.content ?? "{}";
    let parsed: { categories?: string[]; title?: string; description?: string };

    try {
      parsed = JSON.parse(raw);
    } catch {
      return NextResponse.json(
        { error: "Kunne ikke tolke beskrivelsen. Prøv igjen." },
        { status: 500 }
      );
    }

    // Validate that returned slugs actually exist
    const validSlugs = new Set(allCategories.map((c) => c.slug));
    const categories = (parsed.categories ?? []).filter((s) => validSlugs.has(s));

    return NextResponse.json({
      categories,
      title: parsed.title ?? "",
      description: parsed.description ?? "",
    });
  } catch (error) {
    console.error("chat-hero error:", error);
    return NextResponse.json(
      { error: "Noe gikk galt. Prøv igjen." },
      { status: 500 }
    );
  }
}
