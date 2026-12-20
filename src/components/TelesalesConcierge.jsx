"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Headphones,
  Mic,
  MicOff,
  Send,
  ShieldCheck,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { formatNaira } from "@/lib/currency";

const QUICK_PROMPTS = [
  "My inverter keeps tripping in Lekki Phase 1",
  "Split AC leaking water in Victoria Island",
  "Kitchen sink pipe is leaking urgently in Yaba",
];

export default function TelesalesConcierge() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [listening, setListening] = useState(false);
  const [voiceReplies, setVoiceReplies] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      text: "Hi! I'm the Fixure AI Telesales Concierge. Speak or type what needs fixing, and I'll diagnose the trade, give you a fair Lagos price range, and match you with verified pros.",
    },
  ]);

  const recognitionRef = useRef(null);
  const scrollRef = useRef(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
      setSpeechSupported(Boolean(SR));
    }
  }, []);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, open]);

  function stopSpeaking() {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore
      }
    }
  }

  useEffect(() => {
    return () => {
      stopSpeaking();
    };
  }, []);

  function toggleVoiceReplies() {
    setVoiceReplies((prev) => {
      const next = !prev;
      if (!next) {
        stopSpeaking();
      }
      return next;
    });
  }

  function handleClose() {
    stopSpeaking();
    if (listening && recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore
      }
      setListening(false);
    }
    setOpen(false);
  }

  function speakText(text) {
    if (!voiceReplies || typeof window === "undefined" || !("speechSynthesis" in window)) return;
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.rate = 1.02;
      window.speechSynthesis.speak(utter);
    } catch {
      // ignore speech synthesis failures
    }
  }

  async function sendPrompt(rawText, channel = "web_chat") {
    const text = String(rawText || "").trim();
    if (!text || busy) return;

    setMessages((prev) => [...prev, { role: "user", text }]);
    setInput("");
    setBusy(true);

    try {
      const res = await fetch("/api/telesales", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ message: text, channel }),
      });
      const payload = await res.json().catch(() => null);
      if (!res.ok || payload?.success === false) {
        throw new Error(payload?.message || "Could not reach Fixure Concierge.");
      }

      const data = payload.data;
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: data.reply,
          analysis: data.analysis,
          matchedArtisans: data.matchedArtisans || [],
          originalPrompt: text,
        },
      ]);
      speakText(data.reply);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: err instanceof Error ? err.message : "Something went wrong. Please try again.",
          isError: true,
        },
      ]);
    } finally {
      setBusy(false);
    }
  }

  function toggleMic() {
    if (typeof window === "undefined") return;
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) return;

    if (listening && recognitionRef.current) {
      recognitionRef.current.stop();
      setListening(false);
      return;
    }

    const recognition = new SR();
    recognition.lang = "en-NG";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => setListening(true);
    recognition.onend = () => setListening(false);
    recognition.onerror = () => setListening(false);
    recognition.onresult = (event) => {
      const spoken = event.results?.[0]?.[0]?.transcript;
      if (spoken) {
        sendPrompt(spoken, "web_voice");
      }
    };

    recognitionRef.current = recognition;
    recognition.start();
  }

  return (
    <div className="fixed bottom-4 right-4 z-50 sm:bottom-6 sm:right-6">
      {!open ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open Fixure AI Telesales Concierge"
          className="flex items-center gap-2.5 rounded-full border-2 border-navy bg-navy px-4 py-3 text-sm font-extrabold text-ivory shadow-brutal transition-transform hover:-translate-y-0.5"
        >
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-teal text-white">
            <Headphones size={15} aria-hidden="true" />
          </span>
          <span className="hidden sm:inline">AI Booking Concierge</span>
          <span className="sm:hidden">AI Help</span>
        </button>
      ) : (
        <div className="flex h-[540px] max-h-[82vh] w-[calc(100vw-2rem)] max-w-[400px] flex-col overflow-hidden rounded-[28px] border-2 border-navy bg-ivory shadow-brutal">
          {/* Header */}
          <div className="flex items-center justify-between gap-2 border-b-2 border-navy bg-navy px-4 py-3.5 text-ivory">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal text-white">
                <Sparkles size={17} aria-hidden="true" />
              </span>
              <div>
                <p className="text-sm font-extrabold leading-tight">Fixure AI Telesales</p>
                <p className="text-[11px] text-ivory/70">24/7 Voice &amp; Chat Dispatch</p>
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={toggleVoiceReplies}
                aria-label={voiceReplies ? "Mute spoken replies" : "Enable spoken replies"}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-white/20 text-ivory/80 hover:bg-white/10"
                title={voiceReplies ? "Spoken replies ON (click to mute & stop)" : "Spoken replies OFF"}
              >
                {voiceReplies ? <Volume2 size={15} /> : <VolumeX size={15} />}
              </button>
              <button
                type="button"
                onClick={handleClose}
                aria-label="Close concierge"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-white/20 text-ivory/80 hover:bg-white/10"
              >
                <X size={16} />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto p-4">
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`flex flex-col ${m.role === "user" ? "items-end" : "items-start"}`}
              >
                <div
                  className={`max-w-[90%] rounded-2xl px-3.5 py-2.5 text-[13px] leading-relaxed ${
                    m.role === "user"
                      ? "border-2 border-navy bg-navy text-ivory"
                      : m.isError
                        ? "border-2 border-danger/30 bg-danger-soft text-danger"
                        : "border-2 border-navy/15 bg-white text-navy"
                  }`}
                >
                  {m.text}
                </div>

                {m.analysis && (
                  <div className="mt-2 w-full rounded-2xl border-2 border-teal bg-teal-soft/80 p-3 text-xs text-navy">
                    <div className="flex flex-wrap items-center justify-between gap-1 font-extrabold">
                      <span>{m.analysis.categoryLabel} · {m.analysis.location}</span>
                      <span className="rounded-full bg-white px-2 py-0.5 text-[10px] uppercase">
                        {m.analysis.urgency}
                      </span>
                    </div>
                    <p className="mt-1 font-bold text-teal-dark">
                      Fair benchmark: {formatNaira(m.analysis.estimatedMinNgn)} – {formatNaira(m.analysis.estimatedMaxNgn)}
                    </p>
                  </div>
                )}

                {Array.isArray(m.matchedArtisans) && m.matchedArtisans.length > 0 && (
                  <div className="mt-2 w-full space-y-2">
                    {m.matchedArtisans.map((art) => {
                      const artName = art.businessName || `${art.firstName} ${art.lastName}`.trim();
                      const bookHref = `/book/${art.id}?desc=${encodeURIComponent(m.originalPrompt || "")}&location=${encodeURIComponent(m.analysis?.location || art.serviceLocation || "")}`;
                      return (
                        <div
                          key={art.id}
                          className="flex items-center justify-between gap-2 rounded-2xl border-2 border-navy bg-white p-3"
                        >
                          <div className="min-w-0">
                            <p className="flex items-center gap-1 truncate text-xs font-extrabold text-navy">
                              {artName}
                              <ShieldCheck size={13} className="shrink-0 text-teal-dark" />
                            </p>
                            <p className="truncate text-[11px] text-muted">
                              {art.serviceLocation} · {art.startingPrice}
                            </p>
                          </div>
                          <Link
                            href={bookHref}
                            onClick={() => setOpen(false)}
                            className="btn btn-primary !min-h-[34px] shrink-0 !px-3 !py-1 text-[11px]"
                          >
                            Book
                            <ArrowRight size={12} aria-hidden="true" />
                          </Link>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            ))}

            {messages.length === 1 && (
              <div className="space-y-1.5 pt-1">
                <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-muted">
                  Try saying or tapping:
                </p>
                {QUICK_PROMPTS.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => sendPrompt(q, "web_chat")}
                    className="block w-full rounded-xl border border-navy/20 bg-white px-3 py-2 text-left text-xs font-semibold text-navy transition-colors hover:bg-teal-soft"
                  >
                    &ldquo;{q}&rdquo;
                  </button>
                ))}
              </div>
            )}

            {busy && (
              <p className="text-xs font-semibold text-muted">Diagnosing and matching verified pros…</p>
            )}
          </div>

          {/* Input bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendPrompt(input, "web_chat");
            }}
            className="flex items-center gap-2 border-t-2 border-navy/15 bg-white p-3"
          >
            {speechSupported && (
              <button
                type="button"
                onClick={toggleMic}
                aria-label={listening ? "Stop voice capture" : "Speak to Fixure"}
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 border-navy ${
                  listening ? "bg-orange text-navy animate-pulse" : "bg-ivory text-navy"
                }`}
                title="Speak your home repair request"
              >
                {listening ? <MicOff size={16} /> : <Mic size={16} />}
              </button>
            )}
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={listening ? "Listening…" : "Describe what needs fixing…"}
              className="field !min-h-[40px] flex-1 !py-1.5 text-xs"
            />
            <button
              type="submit"
              disabled={busy || !input.trim()}
              aria-label="Send message"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 border-navy bg-teal text-white disabled:opacity-40"
            >
              <Send size={15} />
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
