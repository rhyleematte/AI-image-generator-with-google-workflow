import ImageGenerator from "@/components/ImageGenerator";
import { Sparkles } from "lucide-react";

export default function FreePage() {
  return (
    <main className="flex min-h-screen flex-col items-center p-8 md:p-12 lg:p-24">
      <div className="z-10 max-w-5xl w-full items-center justify-between text-sm">
        <div className="mb-8 text-center">
          <h1 className="text-4xl font-bold flex items-center justify-center gap-3 mb-2 bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-purple-600">
            <Sparkles size={36} className="text-blue-400" />
            Free Tier Studio
          </h1>
          <p className="text-slate-500">Powered by Pollinations.ai</p>
        </div>
        <ImageGenerator provider="free" />
      </div>
    </main>
  );
}
