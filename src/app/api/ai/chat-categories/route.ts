import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";
import { wizardCategoryGroups } from "@/data/categories";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// Build category context for the system prompt
const categoryContext = wizardCategoryGroups
  .map((group) => {
    const items = group.items
      .map((item) => `  - ${item.name} (slug: ${item.slug}): ${item.description}`)
      .join("\n");
    return `${group.title}:\n${items}`;
  })
  .join("\n\n");

const SYSTEM_PROMPT = `Du er en hjelpsom assistent for Taskly, en norsk markedsplass for håndverkertjenester. Din oppgave er å hjelpe brukere med å finne riktige kategorier for jobben de trenger utført.

Basert på brukerens beskrivelse, foreslå relevante kategorier fra listen nedenfor. Du kan foreslå flere kategorier hvis jobben spenner over flere fagområder.

Svar alltid på norsk (bokmål). Vær kort og hjelpsom. Still oppfølgingsspørsmål hvis beskrivelsen er uklar.

TILGJENGELIGE KATEGORIER:

${categoryContext}

Viktige regler:
- Foreslå kun kategorier som finnes i listen over (bruk eksakte slug-verdier)
- Foreslå 1-5 kategorier, ikke flere
- Hvis beskrivelsen er vag, still ett konkret oppfølgingsspørsmål
- Vær proaktiv: tenk på relaterte fagfelt brukeren kanskje ikke har tenkt på (f.eks. baderomsrenovering kan trenge både rørlegger og elektriker)`;

const tools: OpenAI.ChatCompletionTool[] = [
  {
    type: "function",
    function: {
      name: "suggest_categories",
      description: "Suggest relevant job categories based on the user's description",
      parameters: {
        type: "object",
        properties: {
          categories: {
            type: "array",
            items: { type: "string" },
            description: "Array of category slugs from the available categories list",
          },
          summary: {
            type: "string",
            description: "Brief Norwegian summary of what was understood from the description",
          },
          follow_up: {
            type: "string",
            description: "Optional follow-up question in Norwegian if the description needs clarification",
          },
        },
        required: ["categories", "summary"],
      },
    },
  },
];

type ChatMessage = {
  role: "user" | "assistant";
  content: string;
};

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { message, history = [] } = body as {
      message: string;
      history: ChatMessage[];
    };

    if (!message || typeof message !== "string") {
      return NextResponse.json(
        { error: "Melding er påkrevd" },
        { status: 400 }
      );
    }

    // Limit conversation length
    if (history.length > 10) {
      return NextResponse.json(
        { error: "Maks antall meldinger nådd. Start en ny samtale." },
        { status: 400 }
      );
    }

    // Build messages array
    const messages: OpenAI.ChatCompletionMessageParam[] = [
      { role: "system", content: SYSTEM_PROMPT },
      ...history.map((msg) => ({
        role: msg.role as "user" | "assistant",
        content: msg.content,
      })),
      { role: "user", content: message },
    ];

    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages,
      tools,
      tool_choice: "auto",
      temperature: 0.3,
      max_tokens: 500,
    });

    const choice = completion.choices[0];
    const assistantMessage = choice.message;

    // Check if the model called the suggest_categories function
    let suggestedCategories: string[] = [];
    let summary = "";
    let followUp: string | undefined;
    let responseText = assistantMessage.content ?? "";

    if (assistantMessage.tool_calls && assistantMessage.tool_calls.length > 0) {
      const toolCall = assistantMessage.tool_calls[0];
      if (toolCall.type === "function" && toolCall.function.name === "suggest_categories") {
        try {
          const args = JSON.parse(toolCall.function.arguments);
          suggestedCategories = args.categories ?? [];
          summary = args.summary ?? "";
          followUp = args.follow_up;

          // Build a natural response
          responseText = summary;
          if (followUp) {
            responseText += `\n\n${followUp}`;
          }
        } catch {
          // Fall back to text response
        }
      }
    }

    return NextResponse.json({
      response: responseText,
      suggestedCategories,
      summary,
      followUp,
    });
  } catch (error) {
    console.error("chat-categories error:", error);
    return NextResponse.json(
      { error: "Noe gikk galt. Prøv igjen." },
      { status: 500 }
    );
  }
}
