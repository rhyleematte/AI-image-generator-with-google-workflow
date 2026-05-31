import { NextResponse } from "next/server";

export const maxDuration = 60;

// Google Flow image generation endpoint (ImageFX is now merged into Google Flow)
const FLOW_API_BASE = "https://aisandbox-pa.googleapis.com/v1/projects";

export async function POST(req: Request) {
  const bearerToken = process.env.GOOGLE_FLOW_TOKEN || process.env.GOOGLE_COOKIE;
  const projectId = process.env.GOOGLE_FLOW_PROJECT_ID;

  if (!bearerToken || bearerToken === "your_bearer_token_here" || bearerToken === "your_google_cookie_here") {
    return NextResponse.json(
      {
        error:
          "Not configured. Please set GOOGLE_FLOW_TOKEN in .env.local.\n\nHow:\n1. Open labs.google/fx/tools/flow and log in\n2. F12 → Network tab → filter 'aisandbox'\n3. Generate an image on the site\n4. Copy the 'authorization: Bearer ya29...' header\n5. Paste as GOOGLE_FLOW_TOKEN in .env.local",
      },
      { status: 400 }
    );
  }

  if (!projectId) {
    return NextResponse.json(
      {
        error:
          "GOOGLE_FLOW_PROJECT_ID is not set. Find it in your Google Flow URL: labs.google/fx/tools/flow/project/YOUR-PROJECT-ID and add it to .env.local",
      },
      { status: 400 }
    );
  }

  try {
    const { prompt } = await req.json();

    if (!prompt?.trim()) {
      return NextResponse.json({ error: "Prompt is required" }, { status: 400 });
    }

    const FLOW_API = `${FLOW_API_BASE}/${projectId}/flowMedia:batchGenerateImages`;

    // Google Flow image generation body format
    // Ref: reverse-engineered from aisandbox-pa.googleapis.com network requests
    const body = {
      userInput: {
        candidatesCount: 4,
        prompts: [prompt],
        seed: Math.floor(Math.random() * 2147483647),
        imageStyle: "PHOTOGRAPHY",
      },
      clientContext: {
        tool: "FLOW",
        sessionId: `session_${Date.now()}`,
      },
      aspectRatio: "IMAGE_ASPECT_RATIO_SQUARE",
    };

    console.log("Calling Google Flow image API:", FLOW_API);

    const generateResponse = await fetch(FLOW_API, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${bearerToken}`,
        "Content-Type": "application/json",
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
        Origin: "https://labs.google",
        Referer: "https://labs.google/fx/tools/flow",
      },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(55000),
    });

    if (!generateResponse.ok) {
      const errText = await generateResponse.text();
      console.error("Flow API error body:", errText);
      throw new Error(
        `Google Flow API returned ${generateResponse.status}. ${
          generateResponse.status === 401
            ? "Your token has expired — grab a fresh one from the Network tab on labs.google."
            : generateResponse.status === 403
            ? "Permission denied. Make sure to generate an image on labs.google first, then copy the 'authorization' header from the aisandbox network request."
            : errText.slice(0, 300)
        }`
      );
    }

    const result = await generateResponse.json();
    console.log("Flow API response keys:", Object.keys(result));

    // Extract base64 images — handle multiple possible response shapes
    const images: string[] = [];

    // Shape 1: { generatedImages: [{ encodedImage: "..." }] }
    const directImages = result?.generatedImages || result?.images || [];
    for (const img of directImages) {
      const data = img?.encodedImage || img?.image || img?.base64Image || img?.base64;
      if (data) images.push(`data:image/jpeg;base64,${data}`);
    }

    // Shape 2: { imagePanels: [{ generatedImages: [...] }] }
    if (images.length === 0) {
      const panels = result?.imagePanels || result?.panels || [];
      for (const panel of panels) {
        const candidates = panel?.generatedImages || panel?.images || [];
        for (const c of candidates) {
          const data = c?.encodedImage || c?.image || c?.base64Image || c?.base64;
          if (data) images.push(`data:image/jpeg;base64,${data}`);
        }
      }
    }

    if (images.length === 0) {
      console.error("Unexpected API response shape:", JSON.stringify(result).slice(0, 500));
      throw new Error(
        "No images found in the API response. The API may have returned an unexpected format."
      );
    }

    return NextResponse.json({ images });
  } catch (error: any) {
    console.error("Google Flow error:", error.message);
    return NextResponse.json(
      { error: error.message || "Failed to generate image with Google Flow" },
      { status: 500 }
    );
  }
}
