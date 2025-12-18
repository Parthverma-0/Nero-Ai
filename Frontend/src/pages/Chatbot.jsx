import React, { useState, useRef, useEffect } from "react";
import CosmicBackground from "../components/CosmicBackground";
import ChatSidebar from "../components/ChatSidebar";
import ChatMessage from "../components/ChatMessage";
import ChatInput from "../components/ChatInput";

const styles = {
  container: {
    display: "flex",
    height: "100vh",
    width: "100vw",
    overflow: "hidden",
    position: "relative",
    fontFamily:
      '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
  },
  mainContent: {
    flex: 1,
    display: "flex",
    flexDirection: "column",
    position: "relative",
    zIndex: 5,
  },
  chatArea: {
    flex: 1,
    overflowY: "auto",
    display: "flex",
    flexDirection: "column",
    padding: "20px 0",
  },
  emptyState: {
    flex: 1,
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    gap: "24px",
    color: "rgba(255, 255, 255, 0.6)",
    padding: "40px",
  },
  title: {
    fontSize: "48px",
    fontWeight: "700",
    background:
      "linear-gradient(135deg, #667eea 0%, #764ba2 50%, #f093fb 100%)",
    WebkitBackgroundClip: "text",
    WebkitTextFillColor: "transparent",
    backgroundClip: "text",
    margin: 0,
  },
  subtitle: {
    fontSize: "18px",
    margin: 0,
    opacity: 0.8,
  },
  suggestionsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
    gap: "16px",
    maxWidth: "900px",
    width: "100%",
    marginTop: "20px",
  },
  suggestionCard: {
    padding: "20px",
    background: "rgba(255, 255, 255, 0.05)",
    border: "1px solid rgba(255, 255, 255, 0.1)",
    borderRadius: "16px",
    cursor: "pointer",
    transition: "all 0.3s ease",
    color: "rgba(255, 255, 255, 0.8)",
    fontSize: "14px",
  },
};

export default function Chatbot() {
  const [conversations, setConversations] = useState([
    { id: 1, title: "New Conversation", messages: [] },
  ]);
  const [activeConversationId, setActiveConversationId] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [streamingMessageId, setStreamingMessageId] = useState(null);

  // 1. New State for Sound Toggle
  const [isSoundOn, setIsSoundOn] = useState(false);

  const chatAreaRef = useRef(null);

  const activeConversation = conversations.find(
    (c) => c.id === activeConversationId
  );

  useEffect(() => {
    if (chatAreaRef.current) {
      chatAreaRef.current.scrollTop = chatAreaRef.current.scrollHeight;
    }
  }, [activeConversation?.messages]);

  // Helper Function to Speak Text (Female Voice Priority)
  const speakText = (text) => {
    if (!isSoundOn || !("speechSynthesis" in window)) return;

    window.speechSynthesis.cancel(); // Stop previous audio

    const utterance = new SpeechSynthesisUtterance(text);

    // Get all available voices
    let voices = window.speechSynthesis.getVoices();

    // Sometimes voices load asynchronously (especially in Chrome)
    if (voices.length === 0) {
      window.speechSynthesis.onvoiceschanged = () => {
        voices = window.speechSynthesis.getVoices();
        setVoice(utterance, voices);
        window.speechSynthesis.speak(utterance);
      };
      return;
    }

    setVoice(utterance, voices);

    // Optional: Make it slightly faster/higher pitched for a clearer "assistant" feel
    utterance.rate = 2.55;
    utterance.pitch = 1.1;

    window.speechSynthesis.speak(utterance);
  };

  // Helper to select the best female voice
  const setVoice = (utterance, voices) => {
    // Priority List of known high-quality female voices
    const preferredVoices = [
      "Google US English", // Chrome (Female)
      "Microsoft Zira", // Windows (Female)
      "Samantha", // Mac (Female)
      "Google UK English Female",
      "Veena", // Common generic female
    ];

    // 1. Try to find a voice from our priority list
    let selectedVoice = voices.find((voice) =>
      preferredVoices.some((name) => voice.name.includes(name))
    );

    // 2. If not found, try to find ANY voice with "Female" in the name
    if (!selectedVoice) {
      selectedVoice = voices.find((voice) =>
        voice.name.toLowerCase().includes("female")
      );
    }

    // 3. Fallback to the first available voice if nothing else matches
    if (selectedVoice) {
      utterance.voice = selectedVoice;
    }
  };

  const handleSendMessage = async (content) => {
    // Stop speaking if user interrupts
    window.speechSynthesis.cancel();

    const userMessage = {
      id: Date.now(),
      role: "user",
      content: content,
    };

    setConversations((prev) =>
      prev.map((conv) =>
        conv.id === activeConversationId
          ? {
              ...conv,
              title:
                conv.messages.length === 0
                  ? content.slice(0, 30) + "..."
                  : conv.title,
              messages: [...conv.messages, userMessage],
            }
          : conv
      )
    );

    setIsLoading(true);

    let aiMessage = null;
    try {
      const threadId = String(activeConversationId);
      const res = await fetch("http://localhost:8080/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ threadId, message: content }),
      });

      if (!res.ok) {
        throw new Error(`Server responded with ${res.status}`);
      }

      const data = await res.json();
      const assistantContent = data?.reply || "Sorry, no reply from server.";

      // 3. TRIGGER VOICE OUTPUT HERE
      speakText(assistantContent);

      aiMessage = {
        id: Date.now() + 1,
        role: "assistant",
        content: assistantContent,
      };

      setStreamingMessageId(aiMessage.id);

      setConversations((prev) =>
        prev.map((conv) =>
          conv.id === activeConversationId
            ? { ...conv, messages: [...conv.messages, aiMessage] }
            : conv
        )
      );
    } catch (err) {
      console.error("Chat request failed", err);
      const errorText = "Error: failed to get reply from server.";

      // Speak error message too
      speakText(errorText);

      aiMessage = {
        id: Date.now() + 1,
        role: "assistant",
        content: errorText,
      };
      setConversations((prev) =>
        prev.map((conv) =>
          conv.id === activeConversationId
            ? { ...conv, messages: [...conv.messages, aiMessage] }
            : conv
        )
      );
    } finally {
      setIsLoading(false);
      if (aiMessage) {
        setTimeout(
          () => setStreamingMessageId(null),
          (aiMessage.content?.length || 50) * 20 + 500
        );
      }
    }
  };

  const handleNewChat = () => {
    const newId = Math.max(...conversations.map((c) => c.id)) + 1;
    setConversations([
      ...conversations,
      { id: newId, title: "New Conversation", messages: [] },
    ]);
    setActiveConversationId(newId);
  };

  const handleDeleteChat = (id) => {
    if (conversations.length === 1) return;
    setConversations((prev) => prev.filter((c) => c.id !== id));
    if (activeConversationId === id) {
      setActiveConversationId(conversations[0].id);
    }
  };

  const handleSuggestionClick = (suggestion) => {
    handleSendMessage(suggestion);
  };

  const suggestions = [
    "Explain quantum computing in simple terms",
    "Write a creative story about space exploration",
    "Help me plan a healthy meal prep for the week",
    "What are the latest trends in AI?",
  ];

  return (
    <div style={styles.container}>
      <CosmicBackground />

      <ChatSidebar
        conversations={conversations}
        activeConversationId={activeConversationId}
        onNewChat={handleNewChat}
        onSelectChat={setActiveConversationId}
        onDeleteChat={handleDeleteChat}
      />

      <div style={styles.mainContent}>
        <div ref={chatAreaRef} style={styles.chatArea}>
          {activeConversation?.messages.length === 0 ? (
            <div style={styles.emptyState}>
              <h1 style={styles.title}>Nero Ai</h1>
              <p style={styles.subtitle}>How can I help you today?</p>
              <div style={styles.suggestionsGrid}>
                {suggestions.map((suggestion, idx) => (
                  <div
                    key={idx}
                    style={styles.suggestionCard}
                    onClick={() => handleSuggestionClick(suggestion)}
                    onMouseEnter={(e) => {
                      e.target.style.background = "rgba(255, 255, 255, 0.1)";
                      e.target.style.borderColor = "rgba(102, 126, 234, 0.4)";
                      e.target.style.transform = "translateY(-4px)";
                    }}
                    onMouseLeave={(e) => {
                      e.target.style.background = "rgba(255, 255, 255, 0.05)";
                      e.target.style.borderColor = "rgba(255, 255, 255, 0.1)";
                      e.target.style.transform = "translateY(0)";
                    }}
                  >
                    {suggestion}
                  </div>
                ))}
              </div>
            </div>
          ) : (
            activeConversation.messages.map((message) => (
              <ChatMessage
                key={message.id}
                message={message}
                isStreaming={message.id === streamingMessageId}
              />
            ))
          )}
        </div>

        {/* 4. Pass Props to ChatInput */}
        {/* 4. Pass Props to ChatInput */}
        <ChatInput
          onSend={handleSendMessage}
          isLoading={isLoading}
          isSoundOn={isSoundOn}
          toggleSound={() => {
            const newState = !isSoundOn;
            setIsSoundOn(newState);

            // If turning OFF, silence the browser immediately
            if (newState === false) {
              window.speechSynthesis.cancel();
            }
          }}
        />
      </div>
    </div>
  );
}
