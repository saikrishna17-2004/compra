import React, { useState, useRef, useEffect } from "react";
import { ChatMessage, TransformationResult } from "./types";
import "./ChatInterface.css";

interface ChatInterfaceProps {
  onTransform: (instruction: string) => Promise<TransformationResult>;
  isLoading: boolean;
}

const ChatInterface: React.FC<ChatInterfaceProps> = ({
  onTransform,
  isLoading,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [error, setError] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    setError(null);

    // Add user message
    const userMessage: ChatMessage = {
      id: `msg-${Date.now()}`,
      role: "user",
      content: input,
      timestamp: Date.now(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    inputRef.current?.focus();

    try {
      // Get transformation from backend
      const result = await onTransform(input);

      // Add assistant response
      const assistantMessage: ChatMessage = {
        id: `msg-${Date.now()}-assistant`,
        role: "assistant",
        content: result.explanation,
        timestamp: Date.now(),
      };

      setMessages((prev) => [...prev, assistantMessage]);
    } catch (err) {
      const errorMsg =
        err instanceof Error ? err.message : "Failed to transform layout";
      setError(errorMsg);

      // Add error message to chat
      const errorMessage: ChatMessage = {
        id: `msg-${Date.now()}-error`,
        role: "assistant",
        content: `❌ Error: ${errorMsg}`,
        timestamp: Date.now(),
      };

      setMessages((prev) => [...prev, errorMessage]);
    }
  };

  return (
    <div className="chat-interface">
      <div className="chat-header">
        <h2>Layout Transformation Chat</h2>
        <p className="subtitle">
          Describe how you want to modify the design layout
        </p>
      </div>

      <div className="chat-messages">
        {messages.length === 0 && (
          <div className="empty-state">
            <div className="empty-icon">💬</div>
            <p>
              Start by describing what you'd like to change about the layout.
            </p>
            <div className="suggestions">
              <div className="suggestion">
                <strong>Example:</strong> "Convert this design to 9:16"
              </div>
              <div className="suggestion">
                <strong>Example:</strong> "Move the headline to the top"
              </div>
              <div className="suggestion">
                <strong>Example:</strong> "Make the product larger"
              </div>
            </div>
          </div>
        )}

        {messages.map((message) => (
          <div key={message.id} className={`message message-${message.role}`}>
            <div className="message-avatar">
              {message.role === "user" ? "👤" : "🤖"}
            </div>
            <div className="message-content">
              <p>{message.content}</p>
              {message.role === "assistant" && (
                <span className="message-time">
                  {new Date(message.timestamp).toLocaleTimeString()}
                </span>
              )}
            </div>
          </div>
        ))}

        {isLoading && (
          <div className="message message-assistant loading">
            <div className="message-avatar">🤖</div>
            <div className="message-content">
              <div className="loading-dots">
                <span></span>
                <span></span>
                <span></span>
              </div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {error && (
        <div className="error-banner">
          <span>⚠️ {error}</span>
          <button onClick={() => setError(null)}>×</button>
        </div>
      )}

      <form onSubmit={handleSubmit} className="chat-input-form">
        <div className="input-wrapper">
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Describe the layout changes you want..."
            disabled={isLoading}
            className="chat-input"
            autoFocus
          />
          <button
            type="submit"
            disabled={isLoading || !input.trim()}
            className="send-button"
          >
            {isLoading ? "⏳" : "→"}
          </button>
        </div>
        <div className="input-hint">
          Try: "Make 9:16", "Move headline up", "Increase product size"
        </div>
      </form>
    </div>
  );
};

export default ChatInterface;
