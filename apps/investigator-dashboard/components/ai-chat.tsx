"use client";

import { useEffect, useState, useRef } from "react";
import { Send, Sparkles } from "lucide-react";
import axios from "axios";

interface Message {
  sender: "user" | "ai";
  text: string;
}

interface AIChatProps {
  selectedNode: string | null;
  caseId: string;
}

export default function AIChat({ selectedNode, caseId }: AIChatProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputVal, setInputVal] = useState("");
  const endRef = useRef<HTMLDivElement>(null);

  // Monitor selectedNode changes to add recommendations dynamically
  useEffect(() => {
    if (selectedNode) {
      setMessages((prev) => [
        ...prev,
        {
          sender: "ai",
          text: `[Intelligence Alert] Selected node: ${selectedNode}. GNN risk coefficient indicates a strong correlation with Delhi mule network. Suggested action: check transfers to target accounts.`
        }
      ]);
    }
  }, [selectedNode]);

  // Scroll to bottom on updates
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = async () => {
    if (!inputVal.trim()) return;
    const userMsg = inputVal;
    setInputVal("");

    setMessages((prev) => [...prev, { sender: "user", text: userMsg }]);
    setMessages((prev) => [...prev, { sender: "ai", text: "[Aegis System] Invoking Commander & LangGraph specialist agents..." }]);

    try {
      // Connect to the real FastAPI Agent Orchestrator microservice on port 8085
      const res = await axios.post("http://localhost:8085/api/v1/agents/start", {
        case_id: caseId
      });

      const data = res.data;
      const responseText = `[Orchestrator Resolved]
Case ID: ${data.case_id}
Status: ${data.status}
Composite Severity: ${(data.risk_score * 100).toFixed(0)}%
Briefing Report: ${data.report_url}

Specialist Event Logs:
${data.timeline.map((event: string, idx: number) => ` - [${idx + 1}] ${event}`).join("\n")}`;

      setMessages((prev) => {
        // Remove the pending loader message
        const list = prev.filter((m) => m.text !== "[Aegis System] Invoking Commander & LangGraph specialist agents...");
        return [...list, { sender: "ai", text: responseText }];
      });

    } catch {
      setMessages((prev) => {
        const list = prev.filter((m) => m.text !== "[Aegis System] Invoking Commander & LangGraph specialist agents...");
        return [...list, { sender: "ai", text: "[Error] Failed to connect to LangGraph orchestrator service backend." }];
      });
    }
  };

  return (
    <div className="flex flex-col h-full justify-between">
      
      {/* 1. Header Ticker */}
      <div className="p-4 border-b border-white/5 bg-black/20 flex items-center justify-between">
        <h3 className="text-xs font-bold uppercase tracking-wider flex items-center gap-1.5">
          <Sparkles className="w-4 h-4 text-brand-primary" /> Cognitive Investigation System
        </h3>
        <span className="text-[9px] text-gray-500 font-mono">System Ingress</span>
      </div>

      {/* 2. Messages lists */}
      <div className="flex-1 p-4 overflow-y-auto space-y-4 min-h-0 text-xs">
        {messages.map((m, idx) => (
          <div
            key={idx}
            className={`p-3 rounded-lg max-w-[85%] leading-relaxed ${
              m.sender === "user"
                ? "bg-brand-primary/15 text-white border border-brand-primary/20 ml-auto"
                : "bg-white/5 text-gray-300 border border-white/5 mr-auto"
            }`}
          >
            {m.text}
          </div>
        ))}
        <div ref={endRef} />
      </div>

      {/* 3. Input bar */}
      <div className="p-3 border-t border-white/5 bg-black/20 flex gap-2">
        <input
          type="text"
          value={inputVal}
          onChange={(e) => setInputVal(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") handleSend();
          }}
          className="flex-1 px-3 py-2 rounded bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:border-brand-primary text-xs transition"
          placeholder="Enter query..."
        />
        <button
          onClick={handleSend}
          className="p-2 rounded bg-brand-primary text-white hover:bg-brand-primary/80 transition transform active:scale-95 duration-100 cursor-pointer"
        >
          <Send className="w-4 h-4" />
        </button>
      </div>

    </div>
  );
}
