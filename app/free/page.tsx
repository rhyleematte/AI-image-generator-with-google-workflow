import ImageGenerator from "@/components/ImageGenerator";
import { Sparkles, Info } from "lucide-react";

export default function FreePage() {
  return (
    <main className="flex min-h-screen flex-col items-center p-8 md:p-12 lg:p-24">
      <div className="z-10 max-w-5xl w-full space-y-6">
        <div className="text-center">
          <h1 className="text-4xl font-bold flex items-center justify-center gap-3 mb-2 bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-purple-600">
            <Sparkles size={36} className="text-blue-400" />
            Google ImageFX Studio
          </h1>
          <p className="text-slate-500">Powered by <a href="https://labs.google/fx/tools/image-fx" target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:underline">labs.google/fx/tools/image-fx</a> (Imagen 3.5)</p>
        </div>

        {/* Setup Instructions */}
        <div className="bg-slate-800/50 border border-slate-700 rounded-2xl p-5 flex gap-4">
          <Info className="text-blue-400 shrink-0 mt-0.5" size={20} />
          <div className="text-sm text-slate-300 space-y-2">
            <p className="font-semibold text-white">One-time Setup: Get your Google Cookie</p>
            <ol className="list-decimal list-inside space-y-1 text-slate-400">
              <li>Open <a href="https://labs.google/fx/tools/image-fx" target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:underline">labs.google/fx/tools/image-fx</a> and log in with your Google account.</li>
              <li>Press <kbd className="bg-slate-700 text-white px-1.5 py-0.5 rounded text-xs">F12</kbd> → Network tab → type <code className="bg-slate-700 px-1 rounded text-xs">account</code> in the filter.</li>
              <li>Click on any request, go to <strong>Request Headers</strong>, copy the full <code className="bg-slate-700 px-1 rounded text-xs">cookie:</code> value.</li>
              <li>Paste it into <code className="bg-slate-700 px-1 rounded text-xs">.env.local</code> as <code className="bg-slate-700 px-1 rounded text-xs">GOOGLE_COOKIE=...</code></li>
              <li>Restart <code className="bg-slate-700 px-1 rounded text-xs">npm run dev</code> to load the new cookie.</li>
            </ol>
          </div>
        </div>

        <ImageGenerator provider="free" />
      </div>
    </main>
  );
}
