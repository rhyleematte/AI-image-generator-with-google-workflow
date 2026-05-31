import ImageGenerator from "@/components/ImageGenerator";
import { Zap } from "lucide-react";

export default function ProPage() {
  return (
    <main className="flex min-h-screen flex-col items-center p-8 md:p-12 lg:p-24">
      <div className="z-10 max-w-5xl w-full items-center justify-between text-sm">
        <div className="mb-8 text-center">
          <h1 className="text-4xl font-bold flex items-center justify-center gap-3 mb-2">
            <Zap className="text-yellow-400" size={36} />
            Vertex AI <span className="text-slate-400 font-light">Pro</span>
          </h1>
          <p className="text-slate-500">Powered by Google Cloud Imagen</p>
        </div>
        <ImageGenerator provider="vertex" />
      </div>
    </main>
  );
}
