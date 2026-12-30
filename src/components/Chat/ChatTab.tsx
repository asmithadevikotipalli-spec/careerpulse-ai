import React, { useState, useRef, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import { useCareerData } from "../../context/CareerDataContext";
import { MarkdownView } from "../Common/MarkdownView";
import { CAREER_PROMPT_SUGGESTIONS } from "../../data/mockData";
import {
  Send,
  Sparkles,
  RotateCcw,
  Copy,
  Check,
  Download,
  Trash2,
  Bot,
  User as UserIcon,
  HelpCircle,
  Lightbulb,
} from "lucide-react";

export const ChatTab: React.FC = () => {
  const { user } = useAuth();
  const { chatMessages, addChatMessage, clearChatMessages } = useCareerData();

  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages, isLoading]);

  const handleSendMessage = async (customPrompt?: string) => {
    const textToSend = customPrompt || input.trim();
    if (!textToSend || isLoading) return;

    setError(null);
    setInput("");

    const userMsg = {
      id: `user-${Date.now()}`,
      role: "user" as const,
      content: textToSend,
      timestamp: new Date().toISOString(),
    };

    addChatMessage(userMsg);
    setIsLoading(true);

    try {
      // Prepare conversation history (up to last 10 messages for context)
      const recentHistory = [...chatMessages, userMsg].slice(-10);

      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: recentHistory,
          userProfile: user,
        }),
      });

      const data = await response.json();

      if (!response.ok || data.error) {
        throw new Error(data.error || "Failed to reach AI career advisor.");
      }

      const assistantMsg = {
        id: `ai-${Date.now()}`,
        role: "assistant" as const,
        content: data.reply || "I am here to guide your career. What is your next challenge?",
        timestamp: new Date().toISOString(),
      };

      addChatMessage(assistantMsg);
    } catch (err: any) {
      console.error("Chat error:", err);
      setError(err.message || "An error occurred while generating career advice.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleExport = () => {
    const text = chatMessages
      .map((m) => `[${m.role.toUpperCase()} - ${m.timestamp}]\n${m.content}\n\n`)
      .join("----------------------------------------\n\n");
    const blob = new Blob([text], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `CareerPulse-Chat-${new Date().toISOString().split("T")[0]}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex flex-col h-[calc(100vh-6.5rem)] bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs animate-fadeIn">
      {/* Chat Top Bar */}
      <div className="px-5 py-3.5 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white">
            <Sparkles className="w-4 h-4 text-indigo-200" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h3 className="font-semibold text-sm leading-tight text-white">
                CareerPulse AI Advisor
              </h3>
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-indigo-500/30 text-indigo-200 font-medium">
                Gemini AI
              </span>
            </div>
            <p className="text-[11px] text-slate-400">
              Personalized to:{" "}
              <span className="text-indigo-300 font-medium">{user?.targetRole}</span> ({user?.name})
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-1.5">
          <button
            id="btn-chat-export"
            onClick={handleExport}
            title="Export conversation as Markdown"
            className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
          >
            <Download className="w-4 h-4" />
          </button>
          <button
            id="btn-chat-clear"
            onClick={clearChatMessages}
            title="Clear chat history"
            className="p-1.5 text-slate-400 hover:text-rose-400 hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Messages Scrollable Area */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 bg-slate-50/60">
        {chatMessages.map((msg) => {
          const isUser = msg.role === "user";
          return (
            <div
              key={msg.id}
              className={`flex items-start space-x-3 max-w-4xl mx-auto ${
                isUser ? "flex-row-reverse space-x-reverse" : ""
              }`}
            >
              {/* Avatar */}
              <div
                className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 font-bold text-xs shadow-2xs ${
                  isUser
                    ? "bg-indigo-600 text-white"
                    : "bg-slate-900 text-indigo-300 border border-slate-800"
                }`}
              >
                {isUser ? <UserIcon className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
              </div>

              {/* Message Bubble */}
              <div
                className={`relative group rounded-2xl p-4 text-sm max-w-[85%] sm:max-w-[78%] ${
                  isUser
                    ? "bg-indigo-600 text-white rounded-tr-xs shadow-xs"
                    : "bg-white text-slate-800 border border-slate-200/80 rounded-tl-xs shadow-xs"
                }`}
              >
                {isUser ? (
                  <div className="whitespace-pre-wrap leading-relaxed">{msg.content}</div>
                ) : (
                  <MarkdownView content={msg.content} />
                )}

                {/* Quick Copy */}
                {!isUser && (
                  <button
                    onClick={() => handleCopy(msg.content, msg.id)}
                    className="absolute top-2 right-2 p-1.5 rounded-md bg-slate-100/80 hover:bg-slate-200 text-slate-500 opacity-0 group-hover:opacity-100 transition-opacity"
                    title="Copy response"
                  >
                    {copiedId === msg.id ? (
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                  </button>
                )}

                <div
                  className={`text-[10px] mt-2 font-medium ${
                    isUser ? "text-indigo-200 text-right" : "text-slate-400"
                  }`}
                >
                  {new Date(msg.timestamp).toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </div>
              </div>
            </div>
          );
        })}

        {isLoading && (
          <div className="flex items-start space-x-3 max-w-4xl mx-auto">
            <div className="w-8 h-8 rounded-xl bg-slate-900 text-indigo-300 flex items-center justify-center shrink-0">
              <Bot className="w-4 h-4" />
            </div>
            <div className="bg-white border border-slate-200 rounded-2xl rounded-tl-xs p-4 shadow-xs">
              <div className="flex items-center space-x-2 text-indigo-600 text-xs font-medium">
                <span className="w-2 h-2 rounded-full bg-indigo-600 animate-bounce" />
                <span
                  className="w-2 h-2 rounded-full bg-indigo-600 animate-bounce"
                  style={{ animationDelay: "0.2s" }}
                />
                <span
                  className="w-2 h-2 rounded-full bg-indigo-600 animate-bounce"
                  style={{ animationDelay: "0.4s" }}
                />
                <span className="text-slate-500 ml-1">Analyzing career context...</span>
              </div>
            </div>
          </div>
        )}

        {error && (
          <div className="max-w-4xl mx-auto p-3.5 bg-rose-50 border border-rose-200 rounded-xl text-rose-800 text-xs flex items-center justify-between">
            <span>{error}</span>
            <button
              onClick={() => handleSendMessage()}
              className="text-rose-700 font-semibold hover:underline flex items-center space-x-1"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Retry</span>
            </button>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Suggested Prompt Chips */}
      <div className="px-4 py-2 bg-slate-100/70 border-t border-slate-200 overflow-x-auto flex items-center space-x-2 scrollbar-none">
        <span className="text-[11px] font-semibold text-slate-500 flex items-center space-x-1 shrink-0">
          <Lightbulb className="w-3.5 h-3.5 text-amber-500" />
          <span>Quick Prompts:</span>
        </span>
        {CAREER_PROMPT_SUGGESTIONS.map((item, idx) => (
          <button
            key={idx}
            onClick={() => handleSendMessage(item.prompt)}
            className="shrink-0 px-2.5 py-1 bg-white hover:bg-indigo-50 hover:text-indigo-700 hover:border-indigo-300 border border-slate-200 text-slate-700 rounded-full text-xs transition-colors cursor-pointer"
          >
            {item.title}
          </button>
        ))}
      </div>

      {/* Input Form */}
      <div className="p-3 sm:p-4 bg-white border-t border-slate-200">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendMessage();
          }}
          className="max-w-4xl mx-auto flex items-end space-x-2"
        >
          <div className="flex-1 relative">
            <textarea
              id="input-chat-message"
              ref={textareaRef}
              rows={2}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask anything (e.g., 'How to answer tell me about yourself for a Senior Lead role?', 'Negotiate higher bonus', 'Audit my resume gaps')..."
              className="w-full p-3 text-sm text-slate-900 bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 resize-none transition-all placeholder:text-slate-400"
            />
          </div>

          <button
            id="btn-chat-send"
            type="submit"
            disabled={isLoading || !input.trim()}
            className="p-3 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-xl shadow-xs transition-all flex items-center justify-center shrink-0 cursor-pointer"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};
