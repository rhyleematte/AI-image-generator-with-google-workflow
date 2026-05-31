import ImageGenerator from "@/components/ImageGenerator";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-between p-8 md:p-24">
      <div className="z-10 max-w-5xl w-full items-center justify-between text-sm">
        <h1 className="text-4xl font-bold mb-8 text-center bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-purple-600">
          AI Image Studio
        </h1>
        <ImageGenerator />
      </div>
    </main>
  );
}
