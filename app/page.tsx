import Link from "next/link";
import { Sparkles, Zap } from "lucide-react";

export default function Home() {
  return (
    <main className="flex min-h-[80vh] flex-col items-center justify-center p-8 text-center">
      <div className="z-10 max-w-3xl w-full items-center justify-between">
        <h1 className="text-5xl md:text-7xl font-extrabold mb-6 bg-clip-text text-transparent bg-gradient-to-r from-blue-400 via-indigo-500 to-purple-600">
          AI Image Studio
        </h1>
        <p className="text-lg md:text-xl text-slate-400 mb-12 max-w-2xl mx-auto">
          Create stunning, high-quality images using state-of-the-art AI models. Choose your generation backend to get started.
        </p>

        <div className="flex flex-col md:flex-row items-center justify-center gap-6">
          <Link 
            href="/pro" 
            className="w-full md:w-auto group relative flex items-center justify-center gap-3 bg-slate-800 hover:bg-slate-700 border border-slate-700 hover:border-blue-500/50 text-white font-semibold py-4 px-8 rounded-2xl transition-all overflow-hidden"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-blue-500/20 to-purple-600/20 opacity-0 group-hover:opacity-100 transition-opacity" />
            <Zap className="text-yellow-400" size={24} />
            <div className="text-left">
              <div className="text-lg">Vertex AI (Pro)</div>
              <div className="text-xs text-slate-400 font-normal">Requires Google Cloud Billing</div>
            </div>
          </Link>

          <Link 
            href="/free" 
            className="w-full md:w-auto group relative flex items-center justify-center gap-3 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white font-semibold py-4 px-8 rounded-2xl transition-all shadow-lg shadow-purple-500/25"
          >
            <Sparkles size={24} />
            <div className="text-left">
              <div className="text-lg">Free Tier</div>
              <div className="text-xs text-white/70 font-normal">No API keys required</div>
            </div>
          </Link>
        </div>
      </div>
    </main>
  );
}
