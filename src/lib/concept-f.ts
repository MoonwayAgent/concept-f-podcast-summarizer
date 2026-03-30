// src/lib/concept-f.ts

const API_BASE_URL = process.env.NEXT_PUBLIC_CONCEPT_F_API_URL || "https://api.concept-f.example.com/v1";

export interface ConceptFJobResponse {
  jobId: string;
  status: "pending" | "processing" | "completed" | "failed";
  results?: {
    transcription: string;
    summary: string;
    actionItems: string[];
    socialPosts: string[];
  };
}

export async function submitMedia(mediaUrl: string, callbackUrl?: string): Promise<{ jobId: string }> {
  const res = await fetch(`${API_BASE_URL}/jobs`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${process.env.NEXT_PUBLIC_CONCEPT_F_API_KEY}`
    },
    body: JSON.stringify({ mediaUrl, callbackUrl }),
  });

  if (!res.ok) {
    throw new Error(`Failed to submit job: ${res.statusText}`);
  }
  return res.json();
}

export async function pollJob(jobId: string): Promise<ConceptFJobResponse> {
  const res = await fetch(`${API_BASE_URL}/jobs/${jobId}`, {
    headers: {
      "Authorization": `Bearer ${process.env.NEXT_PUBLIC_CONCEPT_F_API_KEY}`
    }
  });

  if (!res.ok) {
    throw new Error(`Failed to poll job: ${res.statusText}`);
  }
  return res.json();
}
