import { NextRequest, NextResponse } from "next/server";

const PRIMARY_GEMINI_URL =
  "https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-lite-latest:generateContent";
const FALLBACK_GEMINI_URL =
  "https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent";

interface ChatTurn {
  role: "user" | "model";
  parts: { text: string }[];
}

function extractGeminiError(raw: string, status: number): string {
  try {
    const parsed = JSON.parse(raw);
    if (parsed?.error?.message) {
      return parsed.error.message;
    }
  } catch {
    // fall back to raw snippet
  }
  return raw ? raw.substring(0, 200) : `HTTP ${status}`;
}

export async function POST(req: NextRequest) {
  const apiKey = process.env.GEMINI_API_KEY;
  const primaryUrl = process.env.GEMINI_URL || PRIMARY_GEMINI_URL;

  if (!apiKey) {
    return NextResponse.json(
      { error: "GEMINI_API_KEY is not configured in frontend/.env.local" },
      { status: 500 }
    );
  }

  let body: { contents?: ChatTurn[] };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  if (!Array.isArray(body.contents) || body.contents.length === 0) {
    return NextResponse.json(
      { error: "Request must include non-empty contents array" },
      { status: 400 }
    );
  }

  const urlsToTry =
    primaryUrl === FALLBACK_GEMINI_URL
      ? [primaryUrl, PRIMARY_GEMINI_URL]
      : [primaryUrl, FALLBACK_GEMINI_URL];

  const callGemini = (url: string) =>
    fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-goog-api-key": apiKey,
      },
      body: JSON.stringify({ contents: body.contents }),
      signal: AbortSignal.timeout(25000),
    });

  let lastStatus = 500;
  let lastError = "Unable to reach Gemini API";

  for (const url of urlsToTry) {
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const resp = await callGemini(url);
        if (resp.ok) {
          const data = await resp.json();
          const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
          if (text) {
            return NextResponse.json({ text });
          }
          lastStatus = 502;
          lastError = "Empty response from Gemini API";
          break;
        }

        lastStatus = resp.status;
        const errText = await resp.text();
        lastError = extractGeminiError(errText, resp.status);

        if (resp.status === 429 || resp.status === 503) {
          if (attempt === 0) {
            const delayMs = 1500 + Math.floor(Math.random() * 700);
            await new Promise((resolve) => setTimeout(resolve, delayMs));
            continue;
          }
          break; // move to fallback URL
        }

        return NextResponse.json(
          { error: `API error ${resp.status}: ${lastError}` },
          { status: resp.status }
        );
      } catch (err) {
        lastStatus = 504;
        lastError = err instanceof Error ? err.message : "Request timed out";
        break;
      }
    }
  }

  if (lastStatus === 429) {
    return NextResponse.json(
      { error: "429 - Rate limit reached. Wait ~30s and try again." },
      { status: 429 }
    );
  }
  if (lastStatus === 503) {
    return NextResponse.json(
      { error: "503 - Gemini servers are temporarily busy. Please try again in a few seconds." },
      { status: 503 }
    );
  }

  return NextResponse.json({ error: lastError }, { status: lastStatus });
}
