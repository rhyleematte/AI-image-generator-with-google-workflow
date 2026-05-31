import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const { prompt } = await req.json();

    if (!prompt) {
      return NextResponse.json({ error: "Prompt is required" }, { status: 400 });
    }

    // Use Pollinations.ai for free generation
    const encodedPrompt = encodeURIComponent(prompt);
    const seed = Math.floor(Math.random() * 1000000000); // Random seed to prevent caching
    
    // Pollinations generates the image directly from the URL.
    // We return the URL back to the frontend.
    const imageUrl = `https://image.pollinations.ai/prompt/${encodedPrompt}?width=1024&height=1024&nologo=true&seed=${seed}`;

    return NextResponse.json({ images: [imageUrl] });

  } catch (error: any) {
    console.error("Free Image generation error:", error.message);
    return NextResponse.json(
      { error: "Failed to generate free image" },
      { status: 500 }
    );
  }
}
