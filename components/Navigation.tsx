import Link from "next/link";
import { Sparkles, Zap } from "lucide-react";

export default function Navigation() {
  return (
    <nav className="w-full border-b border-slate-800 bg-slate-900/80 backdrop-blur-md sticky top-0 z-50">
      <div className="max-w-5xl mx-auto px-4 md:px-8 py-4 flex items-center justify-between">
        <Link href="/" className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-purple-600 hover:opacity-80 transition-opacity flex items-center gap-2">
          <Sparkles size={24} className="text-blue-400" />
          AI Studio
        </Link>
        <div className="flex items-center space-x-6">
          <Link href="/pro" className="flex items-center gap-2 text-sm font-semibold text-slate-300 hover:text-white transition-colors">
            <Zap size={16} className="text-yellow-400" />
            Vertex AI (Pro)
          </Link>
          <Link href="/free" className="flex items-center gap-2 text-sm font-semibold text-slate-300 hover:text-white transition-colors bg-white/5 px-4 py-2 rounded-full hover:bg-white/10">
            Free Tier
          </Link>
        </div>
      </div>
    </nav>
  );
}
