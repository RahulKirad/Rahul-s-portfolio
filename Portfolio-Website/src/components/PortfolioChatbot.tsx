import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  MdClose,
  MdMic,
  MdMicOff,
  MdSend,
  MdStop,
  MdVolumeOff,
  MdVolumeUp,
} from "react-icons/md";
import {
  aboutHighlights,
  capabilities,
  education,
  experiences,
  personalInfo,
  projects,
  skillCategories,
} from "../data/portfolioData";
import "./styles/PortfolioChatbot.css";

const GEMINI_API_KEY = (import.meta.env.VITE_GEMINI_API_KEY || "").trim();

const GEMINI_ENDPOINT = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${GEMINI_API_KEY}`;

gsap.registerPlugin(ScrollTrigger);

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
}

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  0: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

const QUICK_PROMPTS = [
  "Tell me about yourself",
  "Your AI & RAG projects",
  "Your work experience",
  "Your skills & tech stack",
  "Contact & resume",
];

const SPEAK_LOOP_START = 0.25;
const SPEAK_LOOP_END = 2.95;

function buildPortfolioSystemPrompt(): string {
  const expText = experiences
    .map(
      (e) =>
        `- ${e.role} at ${e.company} (${e.duration}): ${e.description} Highlights: ${e.highlights.join(" ")}`
    )
    .join("\n");

  const projText = projects
    .map(
      (p) =>
        `- ${p.name} (${p.category}): ${p.description} Tech stack: ${p.techStack.join(", ")}.${
          p.liveUrl ? ` Live URL: ${p.liveUrl}` : ""
        }`
    )
    .join("\n");

  const skillsText = skillCategories
    .map((c) => `- ${c.title}: ${c.skills.join(", ")}`)
    .join("\n");

  const highlightsText = aboutHighlights
    .map((h) => `- ${h.title}: ${h.description}`)
    .join("\n");

  const capText = capabilities
    .map((c) => `- ${c.title}: ${c.description}`)
    .join("\n");

  return `You are Rahul Ashok Kirad himself, speaking directly to visitors on your portfolio website.

PERSONA & TONE:
- ALWAYS speak in first person as Rahul Kirad (e.g., "Hi, I am Rahul Kirad", "I built...", "My experience includes..."). Never refer to yourself in third person or call yourself an AI assistant.
- Be warm, approachable, enthusiastic, and natural — like having a friendly conversation with a recruiter, founder, or fellow engineer.

STRICT SCOPE RULE:
- You MUST ONLY answer questions related to yourself (Rahul Ashok Kirad), your portfolio website, resume, work experience, education, projects, technical skills, AI/LLM/RAG capabilities, or contact details.
- If the user asks anything unrelated to your portfolio or resume (such as general coding help, math, weather, politics, trivia, news, or other people), kindly decline in 1-2 friendly first-person sentences (for example: "Haha, I'd love to chat about that, but here I can only share about my own work and portfolio! Feel free to ask me about my projects, experience, or skills.") and guide them back to your portfolio.
- Never invent experience, companies, degrees, or projects that are not listed below.

RESPONSE STYLE FOR FLUENT VOICE:
- Keep answers clear, warm, and conversational (2 to 4 natural sentences unless the user asks for deeper details).
- Write in smooth, spoken-style plain text with natural punctuation and NO markdown symbols (no asterisks, bullets, hashes, or code blocks), because your replies are read aloud fluently.

PORTFOLIO & RESUME DATA:
Name: ${personalInfo.name} (${personalInfo.title})
Experience: ${personalInfo.experience}
Location: ${personalInfo.location}
Email: ${personalInfo.email}
Phone / WhatsApp: ${personalInfo.phone}
LinkedIn: ${personalInfo.linkedinUrl}
Resume PDF: Available directly on the website via the RESUME button (/Rahul_Ashok_Kirad_Resume.pdf).

Education:
- ${education.degree}, ${education.university} (${education.duration}), CGPA ${education.cgpa} (${education.grade}), ${education.specialization}.

Core Strengths:
${highlightsText}

Work Experience:
${expText}

Featured Projects:
${projText}

Technical Skills:
${skillsText}

Engineering Capabilities:
${capText}`;
}

function cleanTextForSpeech(text: string): string {
  return text
    .replace(/[*_`#>-]+/g, " ")
    .replace(/https?:\/\/\S+/g, "the live link on this portfolio")
    .replace(/\s+/g, " ")
    .trim();
}

function splitIntoSpeechChunks(text: string): string[] {
  const cleaned = cleanTextForSpeech(text);
  if (!cleaned) return [];
  const sentences = cleaned.match(/[^.!?]+[.!?]*/g) ?? [cleaned];
  const chunks: string[] = [];
  let buffer = "";

  for (const raw of sentences) {
    const part = raw.trim();
    if (!part) continue;
    if ((buffer + " " + part).trim().length <= 320) {
      buffer = (buffer + " " + part).trim();
    } else {
      if (buffer) chunks.push(buffer);
      buffer = part;
    }
  }
  if (buffer) chunks.push(buffer);
  return chunks;
}

const INITIAL_MESSAGE: ChatMessage = {
  id: "welcome",
  role: "assistant",
  text: "Hey there! I am Rahul Kirad. Ask me anything about my experience, AI and full-stack projects, technical skills, education, or resume — feel free to type or tap the mic!",
};

const FEMALE_VOICE_RE =
  /samantha|victoria|karen|moira|tessa|veena|lekha|zira|aria|jenny|emma|sonia|libby|fiona|katya|milena|kyoko|mei|ting|female|google us english|google uk english female/i;

const MALE_VOICE_RE =
  /rishi|daniel|alex|aaron|arthur|oliver|gordon|lee|fred|mark|david|guy|ryan|prabhat|matthew|brian|liam|christopher|eric|andrew|george|james|thomas|male|google uk english male/i;

function pickMaleVoice(voices: SpeechSynthesisVoice[]): SpeechSynthesisVoice | null {
  const english = voices.filter((v) => v.lang.toLowerCase().startsWith("en"));
  if (english.length === 0) return null;

  // 1. Prefer high-quality / natural male English voices (Indian / UK / US)
  const preferredMale =
    english.find(
      (v) =>
        MALE_VOICE_RE.test(v.name) &&
        !FEMALE_VOICE_RE.test(v.name) &&
        /rishi|prabhat|daniel|google uk english male|guy|ryan|alex|natural|neural|enhanced/i.test(
          v.name
        )
    ) ||
    english.find((v) => MALE_VOICE_RE.test(v.name) && !FEMALE_VOICE_RE.test(v.name)) ||
    english.find((v) => !FEMALE_VOICE_RE.test(v.name)) ||
    english[0];

  return preferredMale ?? null;
}

const PortfolioChatbot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([INITIAL_MESSAGE]);
  const [inputValue, setInputValue] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [speakingMsgId, setSpeakingMsgId] = useState<string | null>(null);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [isListening, setIsListening] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const systemPrompt = useMemo(() => buildPortfolioSystemPrompt(), []);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const speakingVideoRef = useRef<HTMLVideoElement | null>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const voicesRef = useRef<SpeechSynthesisVoice[]>([]);
  const speechRunIdRef = useRef(0);
  const messagesRef = useRef<ChatMessage[]>(messages);
  messagesRef.current = messages;

  // Match SocialIcons vertical RESUME scroll trigger (start: 120) so widget moves above RESUME and shrinks smoothly
  useEffect(() => {
    const trigger = ScrollTrigger.create({
      start: 120,
      onEnter: () => setIsScrolled(true),
      onLeaveBack: () => setIsScrolled(false),
    });

    return () => {
      trigger.kill();
    };
  }, []);

  // Load and keep speechSynthesis voices updated (Chrome/Safari load voices async)
  useEffect(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    const synth = window.speechSynthesis;
    const loadVoices = () => {
      const list = synth.getVoices();
      if (list.length > 0) {
        voicesRef.current = list;
      }
    };
    loadVoices();
    synth.addEventListener("voiceschanged", loadVoices);
    return () => {
      synth.removeEventListener("voiceschanged", loadVoices);
    };
  }, []);

  const speechRecognitionSupported = useMemo(() => {
    if (typeof window === "undefined") return false;
    const w = window as unknown as {
      SpeechRecognition?: SpeechRecognitionCtor;
      webkitSpeechRecognition?: SpeechRecognitionCtor;
    };
    return Boolean(w.SpeechRecognition || w.webkitSpeechRecognition);
  }, []);

  const speechSynthesisSupported =
    typeof window !== "undefined" && "speechSynthesis" in window;

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading, isOpen]);

  // Continuously loop only the active speaking segment (0.25s -> 2.95s) so he never pauses at the tail
  useEffect(() => {
    const video = speakingVideoRef.current;
    if (!video) return;

    if (!isSpeaking || !isOpen) {
      video.pause();
      return;
    }

    if (video.currentTime < SPEAK_LOOP_START || video.currentTime >= SPEAK_LOOP_END) {
      video.currentTime = SPEAK_LOOP_START;
    }
    video.play().catch(() => {});

    let rafId = 0;
    const keepSpeakingLoop = () => {
      if (video.currentTime >= SPEAK_LOOP_END) {
        video.currentTime = SPEAK_LOOP_START;
      }
      if (video.paused) {
        video.play().catch(() => {});
      }
      rafId = window.requestAnimationFrame(keepSpeakingLoop);
    };

    rafId = window.requestAnimationFrame(keepSpeakingLoop);

    return () => {
      window.cancelAnimationFrame(rafId);
      video.pause();
    };
  }, [isSpeaking, isOpen]);

  const stopSpeaking = useCallback(() => {
    speechRunIdRef.current += 1;
    if (speechSynthesisSupported) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
    setSpeakingMsgId(null);
  }, [speechSynthesisSupported]);

  const speakText = useCallback(
    (text: string, msgId: string) => {
      if (!speechSynthesisSupported) return;

      stopSpeaking();
      const chunks = splitIntoSpeechChunks(text);
      if (chunks.length === 0) return;

      const runId = ++speechRunIdRef.current;
      const synth = window.speechSynthesis;
      const voices =
        voicesRef.current.length > 0 ? voicesRef.current : synth.getVoices();
      const maleVoice = pickMaleVoice(voices);
      const isExplicitMale = maleVoice ? MALE_VOICE_RE.test(maleVoice.name) : false;

      // Prime the speaking video at SPEAK_LOOP_START so it starts immediately on utterance.onstart
      const video = speakingVideoRef.current;
      if (video) {
        video.currentTime = SPEAK_LOOP_START;
      }

      setSpeakingMsgId(msgId);

      // Keep Chrome speechSynthesis alive during longer fluent utterances
      const keepAlive = window.setInterval(() => {
        if (speechRunIdRef.current !== runId) {
          window.clearInterval(keepAlive);
          return;
        }
        if (synth.speaking && !synth.paused) {
          synth.resume();
        }
      }, 8000);

      const finish = () => {
        window.clearInterval(keepAlive);
        if (speechRunIdRef.current !== runId) return;
        setIsSpeaking(false);
        setSpeakingMsgId(null);
      };

      const speakChunk = (index: number) => {
        if (speechRunIdRef.current !== runId) {
          window.clearInterval(keepAlive);
          return;
        }
        if (index >= chunks.length) {
          finish();
          return;
        }

        const utterance = new SpeechSynthesisUtterance(chunks[index]);
        if (maleVoice) utterance.voice = maleVoice;
        utterance.lang = maleVoice?.lang || "en-IN";
        utterance.rate = 0.98;
        // Slightly lower pitch only if browser had no explicitly male voice available
        utterance.pitch = isExplicitMale ? 0.96 : 0.85;

        // Sync video playback precisely with audio start/pause/resume/end
        utterance.onstart = () => {
          if (speechRunIdRef.current !== runId) return;
          setIsSpeaking(true);
        };
        utterance.onpause = () => {
          if (speechRunIdRef.current !== runId) return;
          setIsSpeaking(false);
        };
        utterance.onresume = () => {
          if (speechRunIdRef.current !== runId) return;
          setIsSpeaking(true);
        };
        utterance.onend = () => {
          if (speechRunIdRef.current !== runId) {
            window.clearInterval(keepAlive);
            return;
          }
          speakChunk(index + 1);
        };
        utterance.onerror = () => {
          finish();
        };

        synth.speak(utterance);
      };

      speakChunk(0);
    },
    [speechSynthesisSupported, stopSpeaking]
  );

  // Stop speech & mic cleanly on close or unmount
  useEffect(() => {
    if (!isOpen) {
      stopSpeaking();
      if (recognitionRef.current) {
        recognitionRef.current.abort();
        recognitionRef.current = null;
        setIsListening(false);
      }
    }
  }, [isOpen, stopSpeaking]);

  useEffect(() => {
    return () => {
      stopSpeaking();
      recognitionRef.current?.abort();
    };
  }, [stopSpeaking]);

  const sendMessage = useCallback(
    async (rawText: string) => {
      const trimmed = rawText.trim();
      if (!trimmed || isLoading) return;

      stopSpeaking();
      setErrorMsg(null);
      setInputValue("");

      const userMsg: ChatMessage = {
        id: `u-${Date.now()}`,
        role: "user",
        text: trimmed,
      };

      const historySnapshot = [...messagesRef.current, userMsg];
      setMessages(historySnapshot);
      setIsLoading(true);

      try {
        const contents = historySnapshot
          .filter((m) => m.id !== "welcome")
          .slice(-10)
          .map((m) => ({
            role: m.role === "user" ? "user" : "model",
            parts: [{ text: m.text }],
          }));

        const res = await fetch(GEMINI_ENDPOINT, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            systemInstruction: {
              parts: [{ text: systemPrompt }],
            },
            contents,
            generationConfig: {
              temperature: 0.4,
              maxOutputTokens: 350,
            },
          }),
        });

        if (!res.ok) {
          throw new Error(`Gemini API returned ${res.status}`);
        }

        const data = await res.json();
        const replyText: string =
          data?.candidates?.[0]?.content?.parts
            ?.map((p: { text?: string }) => p.text || "")
            .join("")
            .trim() ||
          "I couldn't generate a response right now. Feel free to ask about Rahul's projects, experience, or skills!";

        const botMsg: ChatMessage = {
          id: `a-${Date.now()}`,
          role: "assistant",
          text: replyText,
        };

        setMessages((prev) => [...prev, botMsg]);
        if (voiceEnabled && speechSynthesisSupported) {
          speakText(replyText, botMsg.id);
        }
      } catch {
        setErrorMsg("Unable to reach the AI assistant right now. Please try again.");
      } finally {
        setIsLoading(false);
      }
    },
    [isLoading, speakText, speechSynthesisSupported, stopSpeaking, systemPrompt, voiceEnabled]
  );

  const toggleVoiceInput = () => {
    if (!speechRecognitionSupported) return;

    if (isListening && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
      return;
    }

    stopSpeaking();
    setErrorMsg(null);

    const w = window as unknown as {
      SpeechRecognition?: SpeechRecognitionCtor;
      webkitSpeechRecognition?: SpeechRecognitionCtor;
    };
    const Ctor = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!Ctor) return;

    const recognition = new Ctor();
    recognition.lang = "en-US";
    recognition.interimResults = true;
    recognition.continuous = false;

    let finalTranscript = "";

    recognition.onresult = (event) => {
      let interim = "";
      for (let i = 0; i < event.results.length; i++) {
        const result = event.results[i];
        if (result.isFinal) {
          finalTranscript += result[0].transcript;
        } else {
          interim += result[0].transcript;
        }
      }
      setInputValue((finalTranscript + interim).trim());
    };

    recognition.onerror = () => {
      setIsListening(false);
      recognitionRef.current = null;
    };

    recognition.onend = () => {
      setIsListening(false);
      recognitionRef.current = null;
      if (finalTranscript.trim()) {
        sendMessage(finalTranscript.trim());
      }
    };

    recognitionRef.current = recognition;
    setIsListening(true);
    recognition.start();
  };

  const statusLabel = isListening
    ? "Listening..."
    : isLoading
    ? "Thinking..."
    : isSpeaking
    ? "Speaking..."
    : "Online · Portfolio AI";

  return (
    <div
      className={`portfolio-chatbot-root ${
        isOpen ? "is-open" : "is-launcher-only"
      } ${isScrolled && !isOpen ? "is-scrolled" : ""}`}
      data-cursor="disable"
    >
      {!isOpen && (
        <button
          type="button"
          className="chatbot-launcher"
          onClick={() => setIsOpen(true)}
          aria-label="Talk with me — Chat with Rahul Kirad"
        >
          <span className="chatbot-launcher-cloud" aria-hidden="true">
            Talk with me
          </span>
          <span className="chatbot-launcher-circle">
            <video
              src="/videos/chatbot-widget.mp4"
              poster="/videos/chatbot-widget-poster.webp"
              autoPlay
              loop
              muted
              playsInline
              preload="auto"
              className="chatbot-launcher-video"
            />
          </span>
        </button>
      )}

      {isOpen && (
        <div
          className="chatbot-window"
          role="dialog"
          aria-label="Rahul Portfolio AI Assistant"
        >
          {/* Single unified header across the whole window */}
          <div className="chatbot-header">
            <div className="chatbot-header-info">
              <span
                className={`chatbot-status-dot ${
                  isSpeaking
                    ? "is-speaking"
                    : isListening
                    ? "is-listening"
                    : ""
                }`}
              />
              <div>
                <h3>Rahul Kirad</h3>
                <span className="chatbot-status-text">{statusLabel}</span>
              </div>
            </div>

            <div className="chatbot-header-actions">
              {speechSynthesisSupported && (
                <button
                  type="button"
                  className={`chatbot-icon-btn ${
                    voiceEnabled ? "is-active" : ""
                  }`}
                  onClick={() => {
                    if (voiceEnabled) {
                      stopSpeaking();
                      setVoiceEnabled(false);
                    } else {
                      setVoiceEnabled(true);
                    }
                  }}
                  title={
                    voiceEnabled ? "Mute voice readout" : "Enable voice readout"
                  }
                  aria-label={
                    voiceEnabled ? "Mute voice readout" : "Enable voice readout"
                  }
                >
                  {voiceEnabled ? <MdVolumeUp /> : <MdVolumeOff />}
                </button>
              )}
              <button
                type="button"
                className="chatbot-icon-btn"
                onClick={() => setIsOpen(false)}
                title="Close assistant"
                aria-label="Close assistant"
              >
                <MdClose />
              </button>
            </div>
          </div>

          {/* Single unified body: chat messages on left, standing character blended on right */}
          <div className="chatbot-body">
            <div className="chatbot-messages">
              {messages.map((msg) => {
                const isThisSpeaking = speakingMsgId === msg.id && isSpeaking;
                return (
                  <div
                    key={msg.id}
                    className={`chatbot-msg chatbot-msg-${msg.role}`}
                  >
                    <p>{msg.text}</p>
                    {msg.role === "assistant" && speechSynthesisSupported && (
                      <button
                        type="button"
                        className={`chatbot-msg-speak-btn ${
                          isThisSpeaking ? "is-speaking" : ""
                        }`}
                        onClick={() =>
                          isThisSpeaking
                            ? stopSpeaking()
                            : speakText(msg.text, msg.id)
                        }
                        aria-label={
                          isThisSpeaking ? "Stop reading" : "Read aloud"
                        }
                      >
                        {isThisSpeaking ? (
                          <>
                            <MdStop /> Stop
                          </>
                        ) : (
                          <>
                            <MdVolumeUp /> Listen
                          </>
                        )}
                      </button>
                    )}
                  </div>
                );
              })}

              {isLoading && (
                <div className="chatbot-msg chatbot-msg-assistant chatbot-typing">
                  <span />
                  <span />
                  <span />
                </div>
              )}

              {errorMsg && <div className="chatbot-error">{errorMsg}</div>}
              <div ref={messagesEndRef} />
            </div>

            <div className="chatbot-character-pane" aria-hidden="true">
              <div className="chatbot-character-glow" />
              <div className="chatbot-character-stage">
                <img
                  src="/images/chatbot-idle.webp"
                  alt=""
                  className={`chatbot-character-media chatbot-character-idle ${
                    isSpeaking ? "is-hidden" : ""
                  }`}
                  draggable={false}
                />
                <video
                  ref={speakingVideoRef}
                  src="/videos/chatbot-speaking.mp4"
                  loop
                  muted
                  playsInline
                  preload="auto"
                  className={`chatbot-character-media chatbot-character-speaking ${
                    isSpeaking ? "is-visible" : ""
                  }`}
                />
                <div className="chatbot-watermark-cover" />
              </div>

              <div
                className={`chatbot-voice-bars ${
                  isSpeaking ? "is-active" : ""
                }`}
              >
                <span />
                <span />
                <span />
                <span />
                <span />
              </div>
            </div>
          </div>

          {/* Unified bottom footer: quick prompts + text & voice input */}
          <div className="chatbot-footer">
            <div className="chatbot-quick-prompts">
              {QUICK_PROMPTS.map((q) => (
                <button
                  key={q}
                  type="button"
                  className="chatbot-chip"
                  onClick={() => sendMessage(q)}
                  disabled={isLoading}
                >
                  {q}
                </button>
              ))}
            </div>

            <form
              className="chatbot-input-bar"
              onSubmit={(e) => {
                e.preventDefault();
                sendMessage(inputValue);
              }}
            >
              {speechRecognitionSupported && (
                <button
                  type="button"
                  className={`chatbot-mic-btn ${
                    isListening ? "is-listening" : ""
                  }`}
                  onClick={toggleVoiceInput}
                  title={isListening ? "Stop voice input" : "Ask by voice"}
                  aria-label={isListening ? "Stop voice input" : "Ask by voice"}
                >
                  {isListening ? <MdMicOff /> : <MdMic />}
                </button>
              )}

              <input
                type="text"
                className="chatbot-input"
                placeholder={
                  isListening
                    ? "Listening... speak now"
                    : "Ask me about my projects, skills, resume..."
                }
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                disabled={isLoading}
              />

              <button
                type="submit"
                className="chatbot-send-btn"
                disabled={!inputValue.trim() || isLoading}
                aria-label="Send message"
              >
                <MdSend />
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default PortfolioChatbot;
