import { NextResponse } from "next/server";

export const maxDuration = 60;

const FLOW_CHAT_URL =
  "https://aisandbox-pa.googleapis.com/v1/flowCreationAgent:streamChat?alt=sse";
const FLOW_SESSIONS_URL =
  "https://aisandbox-pa.googleapis.com/v1/sessions";

const COMMON_HEADERS = (token: string) => ({
  Authorization: `Bearer ${token}`,
  "Content-Type": "application/json",
  Accept: "text/event-stream, text/event-stream",
  "User-Agent":
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/148.0.0.0 Safari/537.36",
  Origin: "https://labs.google",
  Referer: "https://labs.google/",
  // Chrome browser validation headers — required by Google Flow API
  "x-browser-channel": "stable",
  "x-browser-year": "2026",
  "x-browser-copyright": "Copyright 2026 Google LLC. All Rights Reserved.",
  "x-browser-validation": process.env.GOOGLE_BROWSER_VALIDATION || "+f/6R40gd6znZQYfwfSnAdnLwLk=",
  "x-client-data": "CKmdygEIlqHLAQiFoM0BGOnKlDA=",
  "sec-ch-ua": '"Chromium";v="148", "Google Chrome";v="148", "Not/A)Brand";v="99"',
  "sec-ch-ua-mobile": "?0",
  "sec-ch-ua-platform": '"Windows"',
  "sec-fetch-dest": "empty",
  "sec-fetch-mode": "cors",
  "sec-fetch-site": "cross-site",
});


// Step 1: Get existing session ID for the project (or create one)
async function getOrCreateSession(token: string, projectId: string): Promise<string> {
  // Try GET first - list existing sessions
  const listUrl = `${FLOW_SESSIONS_URL}?projectId=${projectId}`;
  const listRes = await fetch(listUrl, {
    headers: COMMON_HEADERS(token),
  });

  if (listRes.ok) {
    const data = await listRes.json();
    const sessions = data?.sessions || [];
    if (sessions.length > 0) {
      const sessionId = sessions[0]?.agentSessionId;
      if (sessionId) {
        console.log("Reusing existing session:", sessionId);
        return sessionId;
      }
    }
  } else {
    console.log("List sessions status:", listRes.status);
  }

  // Try POST to create a new session
  const createRes = await fetch(FLOW_SESSIONS_URL, {
    method: "POST",
    headers: COMMON_HEADERS(token),
    body: JSON.stringify({
      projectId: `projects/${projectId}`,
      agentMode: "AGENT_MODE_PLANNING",
    }),
  });

  if (createRes.ok) {
    const data = await createRes.json();
    const sessionId = data?.agentSessionId || data?.sessionId;
    if (sessionId) {
      console.log("Created new session:", sessionId);
      return sessionId;
    }
  }

  // Last resort: generate a UUID and hope the API accepts it inline
  const uuid = crypto.randomUUID();
  console.log("Using generated session ID:", uuid);
  return uuid;
}


// Step 2: Send message via SSE stream and extract image URLs
async function sendMessage(
  token: string,
  projectId: string,
  sessionId: string,
  prompt: string
): Promise<string[]> {
  const body = {
    agentSessionId: sessionId,
    agentClientContext: {
      projectId: `projects/${projectId}`,
      clientSessionId: `;${Date.now()}`,
      // reCAPTCHA context is required in the body — use env var if provided
      ...(process.env.GOOGLE_RECAPTCHA_TOKEN ? {
        recaptchaContext: {
          token: process.env.GOOGLE_RECAPTCHA_TOKEN,
          applicationType: "RECAPTCHA_APPLICATION_TYPE_WEB",
        },
      } : {}),
      turnNumber: 1,
    },
    userMessage: {
      userPrompt: {
        parts: [{ text: `Generate an image of: ${prompt}` }],
      },
    },
  };

  const res = await fetch(FLOW_CHAT_URL, {
    method: "POST",
    headers: COMMON_HEADERS(token),
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(55000),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(
      `streamChat failed ${res.status}: ${res.status === 401
        ? "Token expired — refresh GOOGLE_FLOW_TOKEN from DevTools."
        : res.status === 403
          ? "Permission denied — make sure you are copying the token from an active Google Flow session."
          : err.slice(0, 300)
      }`
    );
  }

  // Parse the SSE stream to extract image URLs
  const text = await res.text();
  console.log("SSE stream received, length:", text.length);
  console.log("SSE preview:", text.slice(0, 500));

  const imageUrls = extractImageUrls(text);
  return imageUrls;
}

// Extract all flow-content.google image URLs from SSE stream
function extractImageUrls(sseText: string): string[] {
  const urls: string[] = [];

  // Pattern 1: Direct flow-content.google URLs (signed CDN)
  const cdnMatches = sseText.match(
    /https:\/\/flow-content\.google\/image\/[a-f0-9\-]+\?[^"'\s\\]*/g
  );
  if (cdnMatches) {
    urls.push(...cdnMatches.map((u) => u.replace(/\\+/g, "")));
  }

  // Pattern 2: mediaUrl or imageUrl fields in JSON
  const lines = sseText.split("\n");
  for (const line of lines) {
    if (!line.startsWith("data:")) continue;
    try {
      const json = JSON.parse(line.slice(5).trim());
      const nested = findImageUrls(json);
      urls.push(...nested);
    } catch {
      // skip non-JSON lines
    }
  }

  return Array.from(new Set(urls)); // deduplicate
}

// Recursively find image-related URLs in any JSON object
function findImageUrls(obj: any, depth = 0): string[] {
  if (depth > 10 || !obj) return [];
  const urls: string[] = [];

  if (typeof obj === "string") {
    if (
      obj.includes("flow-content.google") ||
      obj.includes("ggpht.com") ||
      (obj.startsWith("https://") && obj.includes("/image/"))
    ) {
      urls.push(obj);
    }
    return urls;
  }

  if (Array.isArray(obj)) {
    for (const item of obj) urls.push(...findImageUrls(item, depth + 1));
    return urls;
  }

  if (typeof obj === "object") {
    for (const val of Object.values(obj)) {
      urls.push(...findImageUrls(val, depth + 1));
    }
  }

  return urls;
}

export async function POST(req: Request) {
  const token =
    process.env.GOOGLE_FLOW_TOKEN || process.env.GOOGLE_COOKIE;
  const projectId = process.env.GOOGLE_FLOW_PROJECT_ID;

  if (!token || token === "your_bearer_token_here" || token === "your_google_cookie_here") {
    return NextResponse.json(
      {
        error:
          "GOOGLE_FLOW_TOKEN not configured.\n\n1. Open labs.google/fx/tools/flow\n2. F12 → Network → filter 'streamChat'\n3. Generate an image on the site\n4. Click the request → Headers → copy authorization: Bearer ya29...\n5. Paste into .env.local as GOOGLE_FLOW_TOKEN=ya29...",
      },
      { status: 400 }
    );
  }

  if (!projectId) {
    return NextResponse.json(
      {
        error:
          "GOOGLE_FLOW_PROJECT_ID not set. Get it from your Google Flow URL: labs.google/fx/tools/flow/project/YOUR-ID",
      },
      { status: 400 }
    );
  }

  try {
    const { prompt } = await req.json();
    if (!prompt?.trim()) {
      return NextResponse.json({ error: "Prompt is required" }, { status: 400 });
    }

    console.log("Step 1: Getting Google Flow session...");
    const sessionId = await getOrCreateSession(token, projectId);
    console.log("Session created:", sessionId);

    console.log("Step 2: Sending generation prompt via streamChat...");
    const imageUrls = await sendMessage(token, projectId, sessionId, prompt);
    console.log("Image URLs found:", imageUrls.length);

    if (imageUrls.length === 0) {
      return NextResponse.json(
        {
          error:
            "Google Flow responded but no images were found in the stream. The SSE response format may have changed, or the agent needs more turns to generate. Check server logs for the SSE preview.",
        },
        { status: 500 }
      );
    }

    // Return the signed CDN URLs directly (no need to re-encode as base64)
    return NextResponse.json({ images: imageUrls, type: "url" });
  } catch (error: any) {
    console.error("Google Flow generation error:", error.message);
    return NextResponse.json(
      { error: error.message || "Failed to generate image via Google Flow" },
      { status: 500 }
    );
  }
}
