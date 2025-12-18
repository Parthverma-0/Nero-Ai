import React, { useState, useEffect, useRef } from "react";
import { Send, Loader2, Mic, MicOff, Volume2, VolumeX } from "lucide-react"; // Imported Volume Icons

const styles = {
  inputContainer: {
    padding: "24px",
    background: "rgba(10, 10, 20, 0.7)",
    backdropFilter: "blur(20px)",
    borderTop: "1px solid rgba(255, 255, 255, 0.1)",
    position: "relative",
    zIndex: 10,
  },
  inputWrapper: {
    maxWidth: "900px",
    margin: "0 auto",
    position: "relative",
    display: "flex",
    alignItems: "flex-end",
    gap: "12px",
  },
  textarea: {
    flex: 1,
    background: "rgba(255, 255, 255, 0.08)",
    border: "2px solid rgba(255, 255, 255, 0.15)",
    borderRadius: "16px",
    padding: "16px 20px",
    color: "white",
    fontSize: "15px",
    fontFamily: "inherit",
    resize: "none",
    outline: "none",
    minHeight: "56px",
    maxHeight: "200px",
    lineHeight: "1.5",
    transition: "all 0.3s ease",
  },
  // Unified Button Style
  iconButton: {
    width: "56px",
    height: "56px",
    borderRadius: "16px",
    background: "rgba(255, 255, 255, 0.05)",
    border: "1px solid rgba(255, 255, 255, 0.1)",
    color: "rgba(255, 255, 255, 0.6)",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
    transition: "all 0.3s ease",
  },
  // Red for Mic
  micButtonActive: {
    background: "rgba(239, 68, 68, 0.2)",
    borderColor: "#ef4444",
    color: "#ef4444",
    boxShadow: "0 0 20px rgba(239, 68, 68, 0.5)",
    transform: "scale(1.05)",
  },
  // Green for Sound
  soundButtonActive: {
    background: "rgba(16, 185, 129, 0.2)",
    borderColor: "#10b981",
    color: "#10b981",
    boxShadow: "0 0 20px rgba(16, 185, 129, 0.4)",
    transform: "scale(1.05)",
  },
  sendButton: {
    width: "56px",
    height: "56px",
    borderRadius: "16px",
    background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
    border: "none",
    color: "white",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
    transition: "all 0.3s ease",
    boxShadow: "0 4px 15px rgba(102, 126, 234, 0.4)",
  },
  sendButtonDisabled: {
    opacity: 0.5,
    cursor: "not-allowed",
  },
};

export default function ChatInput({ onSend, isLoading, isSoundOn, toggleSound }) {
  const [message, setMessage] = useState("");
  const [isListening, setIsListening] = useState(false);
  const [micError, setMicError] = useState("");
  const recognitionRef = useRef(null);
  const fullTranscriptRef = useRef("");

  useEffect(() => {
    if ("webkitSpeechRecognition" in window || "SpeechRecognition" in window) {
      const SpeechRecognition =
        window.SpeechRecognition || window.webkitSpeechRecognition;
      const recognition = new SpeechRecognition();

      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = "en-US";

      recognition.onresult = (event) => {
        let interimTranscript = "";
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const result = event.results[i];
          if (result.isFinal) {
            fullTranscriptRef.current += result[0].transcript;
          } else {
            interimTranscript += result[0].transcript;
          }
        }
        setMessage(fullTranscriptRef.current + interimTranscript);
      };

      recognition.onend = () => {
        setIsListening(false);
        setMicError("");
      };
      recognition.onerror = (event) => {
        console.error("Speech recognition error:", event.error);
        setIsListening(false);
        let errorMsg = `Microphone error: ${event.error}`;
        if (event.error === "network") {
          errorMsg = "Check your internet connection.";
        }
        setMicError(errorMsg);
      };
      recognition.onstart = () => {
        setMicError("");
      };
      recognitionRef.current = recognition;
    } else {
      setMicError("Speech recognition not supported.");
    }
    return () => {
      if (recognitionRef.current) recognitionRef.current.abort();
    };
  }, []);

  const toggleMic = () => {
    if (!recognitionRef.current) {
      setMicError("Speech recognition not available.");
      return;
    }
    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    } else {
      try {
        setMessage("");
        fullTranscriptRef.current = "";
        setMicError("");
        recognitionRef.current.start();
        setIsListening(true);
      } catch (err) {
        setMicError("Failed to start mic.");
      }
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (message.trim() && !isLoading) {
      onSend(message);
      setMessage("");
      if (isListening && recognitionRef.current) {
        recognitionRef.current.stop();
        setIsListening(false);
      }
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  return (
    <div style={styles.inputContainer}>
      <form onSubmit={handleSubmit} style={styles.inputWrapper}>
        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={isListening ? "Listening..." : "Type a message..."}
          style={{
            ...styles.textarea,
            border: isListening
              ? "2px solid #ef4444"
              : "2px solid rgba(255, 255, 255, 0.15)",
            background: isListening
              ? "rgba(239, 68, 68, 0.05)"
              : "rgba(255, 255, 255, 0.08)",
          }}
          disabled={isLoading}
          rows={1}
        />

        {/* 1. MIC BUTTON (INPUT) */}
        <button
          type="button"
          onClick={toggleMic}
          style={{
            ...styles.iconButton,
            ...(isListening ? styles.micButtonActive : {}),
          }}
          title={isListening ? "Stop Listening" : "Start Listening"}
        >
          {isListening ? <Mic size={24} /> : <MicOff size={24} />}
        </button>

        {/* 2. SPEAKER BUTTON (OUTPUT) */}
        {/* New button to toggle AI Voice */}
        <button
          type="button"
          onClick={toggleSound}
          style={{
            ...styles.iconButton,
            ...(isSoundOn ? styles.soundButtonActive : {}), // Green when active
          }}
          title={isSoundOn ? "Mute AI" : "Unmute AI"}
        >
          {isSoundOn ? <Volume2 size={24} /> : <VolumeX size={24} />}
        </button>

        <button
          type="submit"
          style={{
            ...styles.sendButton,
            ...(!message.trim() || isLoading ? styles.sendButtonDisabled : {}),
          }}
          disabled={!message.trim() || isLoading}
        >
          {isLoading ? (
            <Loader2 size={24} className="spinner" />
          ) : (
            <Send size={24} />
          )}
        </button>
      </form>
      {micError && (
        <div style={{ color: "#ef4444", fontSize: "14px", marginTop: "8px", textAlign: "center" }}>
          {micError}
        </div>
      )}
      <style>{`
        .spinner { animation: spin 1s linear infinite; }
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        textarea::placeholder { color: rgba(255, 255, 255, 0.4); }
      `}</style>
    </div>
  );
}
