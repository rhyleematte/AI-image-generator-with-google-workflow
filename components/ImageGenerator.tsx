"use client";

import React, { useState, useRef } from "react";
import axios from "axios";
import { ImagePlus, Sparkles, Download, Loader2, X } from "lucide-react";

interface ImageGeneratorProps {
  provider?: "vertex" | "free";
}

export default function ImageGenerator({ provider = "vertex" }: ImageGeneratorProps) {
  const [prompt, setPrompt] = useState("");
  const [images, setImages] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  
  // For file uploads
  const [referenceImages, setReferenceImages] = useState<File[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleGenerate = async () => {
    if (!prompt.trim()) {
      setError("Please enter a prompt first.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      // Conditionally select the endpoint
      const endpoint = provider === "free" ? "/api/generate-free" : "/api/generate";
      
      // Send request to our Next.js backend API
      const response = await axios.post(endpoint, {
        prompt,
        // In a real scenario, you'd convert files to Base64 or use FormData here
        referenceImages: referenceImages.map(file => file.name),
      });

      if (response.data.images) {
        // Prepend new images to the gallery
        setImages(prev => [...response.data.images, ...prev]);
      }
    } catch (err: any) {
      setError(err.response?.data?.error || "An error occurred during generation.");
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const filesArray = Array.from(e.target.files);
      setReferenceImages(prev => [...prev, ...filesArray]);
    }
  };

  const removeReferenceImage = (index: number) => {
    setReferenceImages(prev => prev.filter((_, i) => i !== index));
  };

  const downloadImage = async (url: string, index: number) => {
    try {
      // Handle both data URIs and actual URLs
      const a = document.createElement("a");
      a.href = url;
      a.download = `generated-image-${Date.now()}-${index}.jpg`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    } catch (err) {
      console.error("Download failed", err);
    }
  };

  return (
    <div className="w-full bg-surface rounded-2xl shadow-2xl overflow-hidden border border-slate-700/50 backdrop-blur-xl flex flex-col">
      
      {/* Gallery Section (Moved to Top) */}
      {images.length > 0 && (
        <div className="bg-slate-900/50 p-6 md:p-8 border-b border-slate-800">
          <h3 className="text-xl font-bold mb-6 flex items-center space-x-2">
            <Sparkles className="text-purple-400" size={24} />
            <span>Generated Gallery</span>
          </h3>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
            {images.map((imgUrl, idx) => (
              <div key={idx} className="group relative rounded-xl overflow-hidden border border-slate-700 bg-slate-800 aspect-square">
                <img
                  src={imgUrl}
                  alt={`Generated ${idx}`}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                
                {/* Hover Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-4">
                  <button
                    onClick={() => downloadImage(imgUrl, idx)}
                    className="flex items-center justify-center space-x-2 bg-white/10 hover:bg-white/20 backdrop-blur-md text-white py-2 px-4 rounded-lg transition-colors border border-white/10"
                  >
                    <Download size={16} />
                    <span className="text-sm font-medium">Download</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="p-6 md:p-8 space-y-6">
        
        {/* Error State */}
        {error && (
          <div className="bg-red-500/10 border border-red-500/50 text-red-400 p-4 rounded-xl flex items-center">
            <span className="text-sm font-medium">{error}</span>
            <button onClick={() => setError("")} className="ml-auto opacity-70 hover:opacity-100">
              <X size={18} />
            </button>
          </div>
        )}

        {/* Prompt Input */}
        <div className="space-y-3">
          <label className="text-sm font-semibold text-textMuted uppercase tracking-wider">
            Image Prompt
          </label>
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Describe the image you want to create..."
            className="w-full bg-slate-900/50 border border-slate-700 rounded-xl p-4 text-textMain placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all resize-none min-h-[120px]"
            rows={4}
          />
        </div>

        {/* Reference Image Upload */}
        <div className="space-y-3">
          <label className="text-sm font-semibold text-textMuted uppercase tracking-wider">
            Reference Images (Optional)
          </label>
          
          <div className="flex flex-wrap gap-4 items-center">
            <button
              onClick={() => fileInputRef.current?.click()}
              className="flex flex-col items-center justify-center w-24 h-24 rounded-xl border-2 border-dashed border-slate-600 hover:border-primary/50 hover:bg-primary/5 transition-all group"
            >
              <ImagePlus className="text-slate-400 group-hover:text-primary mb-2" size={24} />
              <span className="text-xs text-slate-400 group-hover:text-primary font-medium">Upload</span>
            </button>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              multiple
              accept="image/*"
              className="hidden"
            />
            
            {/* Display uploaded reference images */}
            {referenceImages.map((file, idx) => (
              <div key={idx} className="relative w-24 h-24 rounded-xl overflow-hidden border border-slate-700 group">
                <img
                  src={URL.createObjectURL(file)}
                  alt="Reference"
                  className="w-full h-full object-cover"
                />
                <button
                  onClick={() => removeReferenceImage(idx)}
                  className="absolute top-1 right-1 bg-black/60 p-1 rounded-full text-white opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-500"
                >
                  <X size={14} />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Action Button */}
        <div className="pt-4 flex justify-end">
          <button
            onClick={handleGenerate}
            disabled={loading || !prompt.trim()}
            className="bg-primary hover:bg-primaryHover disabled:opacity-50 disabled:hover:bg-primary text-white font-semibold py-3 px-8 rounded-xl shadow-lg shadow-primary/25 transition-all flex items-center space-x-2"
          >
            {loading ? (
              <>
                <Loader2 className="animate-spin" size={20} />
                <span>Generating...</span>
              </>
            ) : (
              <>
                <Sparkles size={20} />
                <span>Generate Image</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
