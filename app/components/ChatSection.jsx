"use client";

import { useRef, useState } from "react";
import { Mic, MicOff } from "lucide-react";

export default function ChatSection({
  prompt,
  onPromptChange,
  onAnalyze,
  canAnalyze,
  isAnalyzing,
}) {
  const [notice, setNotice] = useState("");
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef(null);

  function handleVoiceInput() {
    if (isListening) {
      recognitionRef.current?.stop();
      return;
    }

    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setNotice("Voice typing isn't supported in this browser.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = "en-IN";
    recognition.interimResults = false;
    recognition.continuous = false;
    recognition.onresult = (event) => {
      const transcript = Array.from(event.results)
        .map((result) => result[0]?.transcript)
        .filter(Boolean)
        .join(" ");

      if (transcript) {
        onPromptChange((currentPrompt) =>
          `${currentPrompt}${currentPrompt ? " " : ""}${transcript}`,
        );
        setNotice("");
      }
    };
    recognition.onerror = (event) => {
      setIsListening(false);

      if (event.error === "not-allowed" || event.error === "service-not-allowed") {
        setNotice("Allow microphone access to use voice typing.");
      } else if (event.error === "no-speech") {
        setNotice("No speech detected. Try again.");
      } else {
        setNotice("Voice typing failed. Please try again.");
      }
    };
    recognition.onend = () => setIsListening(false);
    recognitionRef.current = recognition;
    setNotice("");
    setIsListening(true);
    recognition.start();
  }

  function handleSubmit(event) {
    event.preventDefault();
    onAnalyze();
  }

  return (
    <form id="resume-analysis-form" className="typing-board" onSubmit={handleSubmit}>
      <div className="board-surface">
        <label className="sr-only" htmlFor="career-prompt">Paste or type the job description</label>
        <textarea
          id="career-prompt"
          value={prompt}
          onChange={(event) => {
            onPromptChange(event.target.value);
            setNotice("");
          }}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.shiftKey) {
              event.preventDefault();
              event.currentTarget.form?.requestSubmit();
            }
          }}
          placeholder="Paste or type the job description for your target role..."
          rows={3}
        />
        <div className="board-footer">
          {notice && <span className="chat-notice" role="status">{notice}</span>}
          <button
            className={`voice-button${isListening ? " is-listening" : ""}`}
            type="button"
            onClick={handleVoiceInput}
            aria-label={isListening ? "Stop voice typing" : "Start voice typing"}
            aria-pressed={isListening}
            title={isListening ? "Stop voice typing" : "Speak"}
          >
            {isListening ? <MicOff size={17} /> : <Mic size={17} />}
          </button>
        </div>
      </div>
    </form>
  );
}
