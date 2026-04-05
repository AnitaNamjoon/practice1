"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import axios from "axios";

interface SentimentSegment {
  speaker: string;
  text: string;
  sentiment: "positive" | "neutral" | "negative";
}

interface SentimentAnalysis {
  segments: SentimentSegment[];
  summaryMetrics: {
    customerSatisfaction: number;
    issueResolution: "resolved" | "unresolved" | "partial";
    keyThemes: string[];
    summary: string;
  };
}

interface TranscriptionData {
  text: string;
  language?: string;
  fileName?: string;
}

export default function AIPage() {
  const [transcription, setTranscription] = useState<string>("");
  const [transcriptionMeta, setTranscriptionMeta] = useState<TranscriptionData | null>(null);
  const [analysis, setAnalysis] = useState<SentimentAnalysis | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string>("");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const raw = sessionStorage.getItem("transcription");
    if (raw) {
      try {
        const parsed = JSON.parse(raw) as TranscriptionData;
        setTranscription(parsed.text || "");
        setTranscriptionMeta(parsed);
      } catch {
        // ignore
      }
    }
    setReady(true);
  }, []);

  const handleAnalyze = async () => {
    if (!transcription) return;
    setIsAnalyzing(true);
    setError("");
    setAnalysis(null);

    try {
      const response = await axios.post<SentimentAnalysis>("/api/ai", {
        text: transcription,
      });
      setAnalysis(response.data);
    } catch (err) {
      const message = axios.isAxiosError(err)
        ? err.response?.data?.error || "Analysis failed"
        : "An unexpected error occurred";
      setError(message);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const getSentimentColor = (sentiment: string) => {
    switch (sentiment) {
      case "positive":
        return "bg-green-100 text-green-800 border-green-200";
      case "negative":
        return "bg-red-100 text-red-800 border-red-200";
      default:
        return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 70) return "text-green-600";
    if (score >= 40) return "text-yellow-600";
    return "text-red-600";
  };

  if (!ready) return null;

  return (
    <main className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-4xl mx-auto">
        <Link
          href="/transcription"
          className="inline-flex items-center text-sm text-blue-600 hover:text-blue-800 mb-6 gap-1"
        >
          ← Back to Transcription
        </Link>

        <h1 className="text-3xl font-bold text-gray-900 mb-8">AI Conversation Analysis</h1>

        {!transcription ? (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 text-center">
            <p className="text-gray-600 mb-4">No transcription found. Please transcribe an audio file first.</p>
            <Link
              href="/transcription"
              className="inline-flex items-center px-4 py-2 text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
            >
              Go to Transcription
            </Link>
          </div>
        ) : (
          <>
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="text-lg font-semibold text-gray-800">Transcription Text</h2>
                  {transcriptionMeta?.fileName && (
                    <p className="text-sm text-gray-500">{transcriptionMeta.fileName}</p>
                  )}
                </div>
                <button
                  onClick={handleAnalyze}
                  disabled={isAnalyzing}
                  className="bg-blue-600 text-white py-2 px-6 rounded-md font-medium hover:bg-blue-700 disabled:bg-blue-400 disabled:cursor-not-allowed transition-colors"
                >
                  {isAnalyzing ? "Analyzing..." : "Analyze Conversation"}
                </button>
              </div>
              <div className="bg-gray-50 rounded-lg p-4 max-h-60 overflow-y-auto">
                <p className="text-sm text-gray-700 whitespace-pre-wrap">{transcription}</p>
              </div>
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-lg mb-6">
                <p className="font-medium">Error</p>
                <p className="text-sm">{error}</p>
              </div>
            )}

            {analysis && analysis.summaryMetrics && (
              <div className="space-y-6">
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                  <h2 className="text-lg font-semibold text-gray-800 mb-4">Overview</h2>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                    <div className="bg-gray-50 rounded-lg p-4">
                      <p className="text-sm text-gray-500 mb-1">Customer Satisfaction</p>
                      <p className={`text-2xl font-bold ${getScoreColor(analysis.summaryMetrics.customerSatisfaction)}`}>
                        {analysis.summaryMetrics.customerSatisfaction}%
                      </p>
                    </div>
                    <div className="bg-gray-50 rounded-lg p-4">
                      <p className="text-sm text-gray-500 mb-1">Issue Resolution</p>
                      <p className="text-lg font-semibold text-gray-800 capitalize">
                        {analysis.summaryMetrics.issueResolution}
                      </p>
                    </div>
                  </div>

                  <div className="mb-6">
                    <h2 className="text-md font-semibold text-gray-800 mb-2">Summary</h2>
                    <p className="text-gray-700">{analysis.summaryMetrics.summary}</p>
                  </div>

                  {analysis.summaryMetrics.keyThemes && analysis.summaryMetrics.keyThemes.length > 0 && (
                    <div>
                      <h2 className="text-md font-semibold text-gray-800 mb-2">Key Themes</h2>
                      <div className="flex flex-wrap gap-2">
                        {analysis.summaryMetrics.keyThemes.map((theme, i) => (
                          <span
                            key={i}
                            className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-blue-100 text-blue-800"
                          >
                            {theme}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                  <h2 className="text-lg font-semibold text-gray-800 mb-4">Conversation Segments</h2>
                  <div className="space-y-4">
                    {analysis.segments && analysis.segments.map((segment, index) => (
                      <div key={index} className={`p-4 rounded-lg border ${getSentimentColor(segment.sentiment)}`}>
                        <div className="flex justify-between items-center mb-2">
                          <span className="font-semibold text-sm">{segment.speaker}</span>
                          <span className="text-xs uppercase tracking-wider font-medium opacity-80">
                            {segment.sentiment}
                          </span>
                        </div>
                        <p className="text-gray-800 bg-white/50 p-3 rounded-md">{segment.text}</p>
                      </div>
                    ))}
                  </div>
                </div>

              </div>
            )}
          </>
        )}
      </div>
    </main>
  );
}