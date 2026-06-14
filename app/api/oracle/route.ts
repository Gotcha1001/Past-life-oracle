import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
// Destructure era instead of color
const { answers, eraName, eraYear } = await req.json();

const prompt = `You are a mystical akashic reader. Based on these 10 personality answers, 
reveal this person's past life story — who they were, where they lived, what they did, 
what soul lesson they carried forward.

Their soul resonates with: ${eraName} (${eraYear})

Their answers:
${answers.map((a: string, i: number) => `Q${i + 1}: ${a}`).join("\n\n")}

Respond ONLY with a JSON object, no markdown, no backticks:
{
  "title": "A short evocative title (e.g. 'The Silk Road Merchant of Tang Dynasty')",
  "era": "Historical period and location",
  "identity": "Who they were — name, role, social position",
  "story": "Their past life story (5-7 paragraphs, richly written, using 'you' — what they lived, loved, lost, and learned)",
  "soulLesson": "The one karmic lesson carried into this lifetime (1-2 sentences)"
}`;

  const response = await fetch(
    "https://openrouter.ai/api/v1/chat/completions",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
      },
      body: JSON.stringify({
        model: "nvidia/nemotron-3-nano-omni-30b-a3b-reasoning:free",
        messages: [{ role: "user", content: prompt }],
      }),
    },
  );

  const data = await response.json();
  console.log("OpenRouter response:", JSON.stringify(data, null, 2));

  const text = data.choices?.[0]?.message?.content || "";
  if (!text) {
    return NextResponse.json(
      { error: "No response", raw: data },
      { status: 500 },
    );
  }

  const clean = text.replace(/```json|```/g, "").trim();
  const parsed = JSON.parse(clean);

  return NextResponse.json(parsed);
}
