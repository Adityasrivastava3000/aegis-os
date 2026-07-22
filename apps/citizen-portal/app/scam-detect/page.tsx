"use client";

import { useDropzone } from "react-dropzone";
import { useState } from "react";
import {
  Shield,
  FileAudio,
  FileText,
  CheckCircle2,
  AlertTriangle,
  ArrowLeft,
} from "lucide-react";
import Link from "next/link";
import axios from "axios";

interface AnalysisResult {
  prediction: string;
  confidence: number;
  explanation: string;
  processing_time: number;
  model_version: string;
  warnings?: string;
}

export default function ScamDetectPage() {
  const [fileType, setFileType] = useState<"voice" | "document" | "currency">(
    "voice",
  );
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [errorMsg, setErrorMsg] = useState("");

  const onDrop = async (acceptedFiles: File[]) => {
    if (acceptedFiles.length === 0) return;
    const file = acceptedFiles[0];
    console.log("Analyzing file target:", file.name);

    setUploading(true);
    setProgress(20);
    setErrorMsg("");
    setResult(null);

    // Simulate progress updates for uploading chunks
    const progressInterval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 90) {
          clearInterval(progressInterval);
          return 90;
        }
        return prev + 15;
      });
    }, 400);

    try {
      // Connect to the real FastAPI AI-Analysis microservice on port 8084
      const endpoint =
        fileType === "voice"
          ? "http://localhost:8084/api/v1/ai/deepfake"
          : "http://localhost:8084/api/v1/ai/ocr";

      const formData = new FormData();
      formData.append("file", file);

      const res = await axios.post(endpoint, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      clearInterval(progressInterval);
      setProgress(100);
      setUploading(false);

      setResult({
        prediction: res.data.prediction,
        confidence: res.data.confidence,
        explanation: res.data.explanation,
        processing_time: res.data.processing_time,
        model_version: res.data.model_version,
        warnings:
          res.data.prediction === "DEEPFAKE" || res.data.prediction === "FAKE"
            ? "High probability of AI-assisted scam execution."
            : "",
      });
    } catch {
      clearInterval(progressInterval);
      setUploading(false);
      setErrorMsg("Failed to complete AI model inference check.");
    }
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    maxFiles: 1,
  });

  return (
    <div className="min-h-screen bg-[hsl(224,71%,4%)] p-6 md:p-10 flex flex-col justify-between">
      <div className="max-w-3xl mx-auto w-full space-y-8">
        {/* Navigation back */}
        <div className="flex items-center justify-between">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 text-xs text-gray-400 hover:text-white transition"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Dashboard
          </Link>
          <div className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-brand-primary" />
            <span className="font-mono text-xs uppercase font-bold text-gray-400">
              Aegis AI Core
            </span>
          </div>
        </div>

        {/* Header Title */}
        <div className="space-y-2">
          <h1 className="text-3xl font-extrabold tracking-tight">
            AI Multi-Modal Verification Suite
          </h1>
          <p className="text-xs text-gray-400">
            Submit audio files, screenshot images, or document templates to run
            instant neural network threat classifiers.
          </p>
        </div>

        {/* Type Selector tabs */}
        <div className="flex rounded-lg bg-white/5 border border-white/5 p-1">
          <button
            onClick={() => {
              setFileType("voice");
              setResult(null);
            }}
            className={`flex-1 py-2.5 px-4 rounded text-xs font-semibold uppercase tracking-wider transition ${
              fileType === "voice"
                ? "bg-brand-primary text-white"
                : "text-gray-400 hover:text-white"
            }`}
          >
            Voice Clone check
          </button>
          <button
            onClick={() => {
              setFileType("document");
              setResult(null);
            }}
            className={`flex-1 py-2.5 px-4 rounded text-xs font-semibold uppercase tracking-wider transition ${
              fileType === "document"
                ? "bg-brand-primary text-white"
                : "text-gray-400 hover:text-white"
            }`}
          >
            Document Scanner
          </button>
        </div>

        {/* Dropzone Panel */}
        <div
          {...getRootProps()}
          className={`glass-panel p-10 rounded-xl border-dashed border-2 text-center transition cursor-pointer ${
            isDragActive
              ? "border-brand-primary bg-brand-primary/5"
              : "border-white/10 hover:border-white/20"
          }`}
        >
          <input {...getInputProps()} />
          <div className="flex flex-col items-center gap-4">
            {fileType === "voice" ? (
              <FileAudio className="w-12 h-12 text-brand-accent animate-pulse" />
            ) : (
              <FileText className="w-12 h-12 text-brand-accent" />
            )}
            <div className="space-y-1">
              <p className="text-sm font-semibold text-white">
                {isDragActive
                  ? "Drop the file here..."
                  : "Drag & drop file to analyze"}
              </p>
              <p className="text-xs text-gray-400">
                Supports WAV, MP3, PNG, JPG, PDF up to 20MB
              </p>
            </div>
            <span className="text-xs py-2 px-4 rounded bg-white/5 border border-white/5 hover:bg-white/10 font-semibold text-white">
              Browse Local Media
            </span>
          </div>
        </div>

        {/* Loading Progress Bar */}
        {uploading && (
          <div className="space-y-2">
            <div className="flex justify-between text-xs text-gray-400 uppercase tracking-wider">
              <span>Running model inferences...</span>
              <span>{progress}%</span>
            </div>
            <div className="w-full h-2 rounded-full bg-white/5 overflow-hidden">
              <div
                className="h-full bg-brand-primary transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        )}

        {/* Error message */}
        {errorMsg && (
          <div className="p-4 rounded bg-state-danger/10 border border-state-danger/30 text-xs text-white">
            [!] {errorMsg}
          </div>
        )}

        {/* Result Report Card */}
        {result && (
          <div className="glass-panel p-6 rounded-xl border-white/15 space-y-6">
            <div className="flex items-center justify-between border-b border-white/5 pb-4">
              <div className="flex items-center gap-2">
                {result.prediction.includes("DEEPFAKE") ? (
                  <AlertTriangle className="w-5 h-5 text-state-danger" />
                ) : (
                  <CheckCircle2 className="w-5 h-5 text-state-success" />
                )}
                <span className="font-bold tracking-tight text-lg">
                  Analysis Result
                </span>
              </div>
              <span
                className={`text-xs uppercase font-bold tracking-wider px-3 py-1 rounded-full ${
                  result.prediction.includes("DEEPFAKE")
                    ? "bg-state-danger/15 border border-state-danger/30 text-state-danger"
                    : "bg-state-success/15 border border-state-success/30 text-state-success"
                }`}
              >
                {result.prediction}
              </span>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs">
              <div className="space-y-1">
                <div className="text-gray-400">Confidence Score</div>
                <div className="font-bold text-white">
                  {(result.confidence * 100).toFixed(1)}%
                </div>
              </div>
              <div className="space-y-1">
                <div className="text-gray-400">Processing Latency</div>
                <div className="font-bold text-white">
                  {result.processing_time}s
                </div>
              </div>
              <div className="space-y-1">
                <div className="text-gray-400">Model Version</div>
                <div className="font-bold text-mono text-white">
                  {result.model_version}
                </div>
              </div>
            </div>

            <div className="p-4 rounded bg-white/5 border border-white/5 space-y-2">
              <div className="text-xs uppercase font-semibold text-gray-300">
                Explanation
              </div>
              <p className="text-xs text-gray-400 leading-relaxed">
                {result.explanation}
              </p>
            </div>

            {result.warnings && (
              <div className="p-3.5 rounded bg-state-warning/10 border border-state-warning/30 text-xs text-state-warning leading-normal">
                [!] {result.warnings}
              </div>
            )}
          </div>
        )}
      </div>

      <footer className="text-center text-[10px] text-gray-500 uppercase tracking-widest mt-10">
        Aegis Neural Inference Subsystem
      </footer>
    </div>
  );
}
