import { NextResponse } from "next/server";

export const maxDuration = 60;

// The real Google ImageFX API endpoint (reverse-engineered from labs.google)
const IMAGEFX_API = "https://aisandbox-pa.googleapis.com/v1:runImageFx";

// Step 1: Exchange browser cookie for a short-lived Bearer token
async function getAuthToken(cookie: string): Promise<string> {
  const response = await fetch(
    "https://labs.google/fx/api/account",
    {
      headers: {
        "Cookie": cookie,
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36",
        "Referer": "https://labs.google/fx/tools/image-fx",
      },
    }
  );

  if (!response.ok) {
    throw new Error(`Auth failed: ${response.status} ${response.statusText}. Your Google cookie may be expired.`);
  }

  const data = await response.json();
  
  // The token is nested in the session data
  const token = data?.session?.access_token || data?.access_token || data?.token;
  if (!token) {
    throw new Error("Could not extract auth token from Google session. Cookie may be invalid.");
  }
  return token;
}

export async function POST(req: Request) {
  const cookie = process.env.GOOGLE_COOKIE;

  if (!cookie || cookie === "your_google_cookie_here") {
    return NextResponse.json(
      { 
        error: "GOOGLE_COOKIE is not set in .env.local. Please follow the setup instructions to get your cookie from labs.google." 
      },
      { status: 400 }
    );
  }

  try {
    const { prompt } = await req.json();

    if (!prompt?.trim()) {
      return NextResponse.json({ error: "Prompt is required" }, { status: 400 });
    }

    // Step 1: Get fresh auth token using browser cookie
    const token = await getAuthToken(cookie);

    // Step 2: Call the real Google ImageFX API
    const body = {
      "userInput": {
        "candidatesCount": 4,
        "prompts": [prompt],
        "seed": Math.floor(Math.random() * 2147483647),
      },
      "clientContext": {
        "tool": "IMAGE_FX",
        "sessionId": `session_${Date.now()}`,
      },
      "modelInput": {
        "modelNameType": "IMAGEN_3_5"
      },
      "aspectRatio": "IMAGE_ASPECT_RATIO_SQUARE",
    };

    const generateResponse = await fetch(IMAGEFX_API, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${token}`,
        "Content-Type": "application/json",
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
        "Origin": "https://labs.google",
        "Referer": "https://labs.google/fx/tools/image-fx",
      },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(55000),
    });

    if (!generateResponse.ok) {
      const errText = await generateResponse.text();
      throw new Error(`ImageFX API error ${generateResponse.status}: ${errText}`);
    }

    const result = await generateResponse.json();

    // Extract base64 images from the response
    const panels = result?.imagePanels || result?.panels || [];
    const images: string[] = [];

    for (const panel of panels) {
      const candidates = panel?.generatedImages || panel?.images || [];
      for (const candidate of candidates) {
        const imageData = candidate?.encodedImage || candidate?.image || candidate?.base64;
        if (imageData) {
          images.push(`data:image/jpeg;base64,${imageData}`);
        }
      }
    }

    if (images.length === 0) {
      throw new Error("No images returned from Google ImageFX. The API response format may have changed.");
    }

    return NextResponse.json({ images });

  } catch (error: any) {
    console.error("Google ImageFX error:", error.message);
    return NextResponse.json(
      { error: error.message || "Failed to generate image with Google ImageFX" },
      { status: 500 }
    );
  }
}

