"use client";

import { useState } from "react";
import { submitMedia, pollJob, ConceptFJobResponse } from "../lib/concept-f";

export default function Home() {
  const [url, setUrl] = useState("");
  const [jobId, setJobId] = useState("");
  const [result, setResult] = useState<ConceptFJobResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setResult(null);

    try {
      const { jobId } = await submitMedia(url);
      setJobId(jobId);

      const interval = setInterval(async () => {
        const status = await pollJob(jobId);
        if (status.status === "completed" || status.status === "failed") {
          clearInterval(interval);
          setResult(status);
          setLoading(false);
        } else {
          setResult(status);
        }
      }, 5000);
    } catch (err: any) {
      setError(err.message || "Failed to process");
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-24 bg-slate-900 text-white font-sans">
      <h1 className="text-4xl font-extrabold mb-8 bg-clip-text text-transparent bg-gradient-to-r from-green-400 to-blue-500">
        Podcast Summarizer & Show Notes
      </h1>
      <p className="mb-8 text-slate-400 max-w-xl text-center text-lg">
        Generate instant show notes, action items, and a full transcript from any podcast audio URL using the Concept F API.
      </p>

      <form onSubmit={handleSubmit} className="w-full max-w-lg flex flex-col gap-4">
        <input 
          type="url" 
          value={url} 
          onChange={(e) => setUrl(e.target.value)} 
          placeholder="https://example.com/podcast-episode.mp3" 
          className="p-4 border border-slate-700 bg-slate-800 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-green-400"
          required 
        />
        <button type="submit" disabled={loading} className="bg-gradient-to-r from-green-500 to-blue-600 text-white p-4 rounded-lg font-bold hover:opacity-90 disabled:opacity-50 transition-all">
          {loading ? "Analyzing Audio..." : "Generate Show Notes"}
        </button>
      </form>

      {error && <p className="text-red-400 mt-6 bg-red-900/50 p-4 rounded-lg">{error}</p>}

      {result && result.status !== "completed" && (
        <div className="mt-12 flex flex-col items-center">
          <div className="w-8 h-8 border-4 border-green-500 border-t-transparent rounded-full animate-spin mb-4"></div>
          <p className="text-green-400 font-medium">Job Status: {result.status}</p>
        </div>
      )}

      {result && result.status === "completed" && result.results && (
        <div className="mt-12 w-full max-w-3xl bg-slate-800 border border-slate-700 p-8 rounded-xl shadow-2xl">
          <h2 className="text-2xl font-bold mb-4 text-white">Show Notes / Summary</h2>
          <p className="text-slate-300 leading-relaxed mb-8">{result.results.summary}</p>
          
          <h3 className="text-xl font-bold mb-4 text-green-400">Key Action Items</h3>
          <ul className="list-disc pl-5 mb-8 text-slate-300 space-y-2">
            {result.results.actionItems.map((item, idx) => (
              <li key={idx}>{item}</li>
            ))}
          </ul>

          <h3 className="text-xl font-bold mb-4 text-blue-400">Full Transcript</h3>
          <div className="bg-slate-900 p-4 rounded border border-slate-700 max-h-64 overflow-y-auto text-sm text-slate-400 font-mono">
            {result.results.transcription}
          </div>
        </div>
      )}
    </main>
  );
}
