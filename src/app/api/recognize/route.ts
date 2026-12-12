import { NextResponse } from "next/server";

interface RecognizeRequestBody {
  image?: string;
}

interface RecognizedFood {
  name: string;
  calories: number;
  notes?: string;
}

function decodeImage(dataUrl: string): Buffer | null {
  const match = /^data:image\/[a-z+]+;base64,(.*)$/s.exec(dataUrl);
  if (!match) return null;
  try {
    return Buffer.from(match[1], "base64");
  } catch {
    return null;
  }
}

function extractJson(content: string): unknown {
  const match = content.match(/\{[\s\S]*\}/);
  if (!match) throw new Error("Ne mogu pročitati odgovor AI servisa.");
  return JSON.parse(match[0]);
}

async function callOpenAI(imageDataUrl: string, apiKey: string): Promise<RecognizedFood> {
  const baseUrl = process.env.OPENAI_BASE_URL || "https://api.openai.com";
  const model = process.env.OPENAI_VISION_MODEL || "gpt-4o-mini";

  const response = await fetch(`${baseUrl}/v1/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      messages: [
        {
          role: "system",
          content:
            "You are a nutrition assistant. Given a photo of food, identify the food and estimate its calories in kcal. Respond only with JSON: {\"name\": string, \"calories\": number, \"notes\": string}. The estimate depends on the photo, the portion and the preparation method; it is not a medical assessment.",
        },
        {
          role: "user",
          content: [
            { type: "text", text: "Otvori hranu na slijedici i proceti koliko kalorija smrdi." },
            { type: "image_url", image_url: { url: imageDataUrl } },
          ],
        },
      ],
    }),
  });

  if (!response.ok) {
    throw new Error(`OpenAI API failed: ${response.status} ${response.statusText}`);
  }

  const json = await response.json();
  const content: string | undefined = json?.choices?.[0]?.message?.content;
  if (typeof content !== "string" || content.trim() === "") {
    throw new Error("Prazan odgovor AI servisa.");
  }

  const parsed = extractJson(content) as Record<string, unknown>;
  const name =
    typeof parsed.name === "string" && parsed.name.trim() !== ""
      ? parsed.name.trim()
      : "Nepoznata hrana";
  const caloriesValue = Number(parsed.calories);
  const calories =
    Number.isFinite(caloriesValue) && caloriesValue > 0
      ? Math.round(caloriesValue)
      : 0;
  const notes = typeof parsed.notes === "string" ? parsed.notes : undefined;

  return { name, calories, notes };
}

export async function POST(request: Request) {
  let body: RecognizeRequestBody;
  try {
    body = (await request.json()) as RecognizeRequestBody;
  } catch {
    return NextResponse.json(
      { ok: false, configured: true, error: "Neispravan zahtjev." },
      { status: 400 }
    );
  }

  if (typeof body.image !== "string") {
    return NextResponse.json(
      { ok: false, configured: true, error: "Slika nije postavljena." },
      { status: 400 }
    );
  }

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      {
        ok: false,
        configured: false,
        message:
          "Servis prepoznavanja nije konfiguriran (OPENAI_API_KEY).",
      },
      { status: 503 }
    );
  }

  if (!decodeImage(body.image)) {
    return NextResponse.json(
      { ok: false, configured: true, error: "Slika nije ispravna." },
      { status: 400 }
    );
  }

  try {
    const recognized = await callOpenAI(body.image, apiKey);
    return NextResponse.json({ ok: true, data: recognized });
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        configured: true,
        error: error instanceof Error ? error.message : "Greška pri prepoznavanju.",
      },
      { status: 500 }
    );
  }
}
