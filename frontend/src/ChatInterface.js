import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useRef, useEffect } from "react";
import "./ChatInterface.css";
const ChatInterface = ({ onTransform, isLoading, }) => {
    const [messages, setMessages] = useState([]);
    const [input, setInput] = useState("");
    const [error, setError] = useState(null);
    const messagesEndRef = useRef(null);
    const inputRef = useRef(null);
    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };
    useEffect(() => {
        scrollToBottom();
    }, [messages]);
    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!input.trim() || isLoading)
            return;
        setError(null);
        // Add user message
        const userMessage = {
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
            const assistantMessage = {
                id: `msg-${Date.now()}-assistant`,
                role: "assistant",
                content: result.explanation,
                timestamp: Date.now(),
            };
            setMessages((prev) => [...prev, assistantMessage]);
        }
        catch (err) {
            const errorMsg = err instanceof Error ? err.message : "Failed to transform layout";
            setError(errorMsg);
            // Add error message to chat
            const errorMessage = {
                id: `msg-${Date.now()}-error`,
                role: "assistant",
                content: `❌ Error: ${errorMsg}`,
                timestamp: Date.now(),
            };
            setMessages((prev) => [...prev, errorMessage]);
        }
    };
    return (_jsxs("div", { className: "chat-interface", children: [_jsxs("div", { className: "chat-header", children: [_jsx("h2", { children: "Layout Transformation Chat" }), _jsx("p", { className: "subtitle", children: "Describe how you want to modify the design layout" })] }), _jsxs("div", { className: "chat-messages", children: [messages.length === 0 && (_jsxs("div", { className: "empty-state", children: [_jsx("div", { className: "empty-icon", children: "\uD83D\uDCAC" }), _jsx("p", { children: "Start by describing what you'd like to change about the layout." }), _jsxs("div", { className: "suggestions", children: [_jsxs("div", { className: "suggestion", children: [_jsx("strong", { children: "Example:" }), " \"Convert this design to 9:16\""] }), _jsxs("div", { className: "suggestion", children: [_jsx("strong", { children: "Example:" }), " \"Move the headline to the top\""] }), _jsxs("div", { className: "suggestion", children: [_jsx("strong", { children: "Example:" }), " \"Make the product larger\""] })] })] })), messages.map((message) => (_jsxs("div", { className: `message message-${message.role}`, children: [_jsx("div", { className: "message-avatar", children: message.role === "user" ? "👤" : "🤖" }), _jsxs("div", { className: "message-content", children: [_jsx("p", { children: message.content }), message.role === "assistant" && (_jsx("span", { className: "message-time", children: new Date(message.timestamp).toLocaleTimeString() }))] })] }, message.id))), isLoading && (_jsxs("div", { className: "message message-assistant loading", children: [_jsx("div", { className: "message-avatar", children: "\uD83E\uDD16" }), _jsx("div", { className: "message-content", children: _jsxs("div", { className: "loading-dots", children: [_jsx("span", {}), _jsx("span", {}), _jsx("span", {})] }) })] })), _jsx("div", { ref: messagesEndRef })] }), error && (_jsxs("div", { className: "error-banner", children: [_jsxs("span", { children: ["\u26A0\uFE0F ", error] }), _jsx("button", { onClick: () => setError(null), children: "\u00D7" })] })), _jsxs("form", { onSubmit: handleSubmit, className: "chat-input-form", children: [_jsxs("div", { className: "input-wrapper", children: [_jsx("input", { ref: inputRef, type: "text", value: input, onChange: (e) => setInput(e.target.value), placeholder: "Describe the layout changes you want...", disabled: isLoading, className: "chat-input", autoFocus: true }), _jsx("button", { type: "submit", disabled: isLoading || !input.trim(), className: "send-button", children: isLoading ? "⏳" : "→" })] }), _jsx("div", { className: "input-hint", children: "Try: \"Make 9:16\", \"Move headline up\", \"Increase product size\"" })] })] }));
};
export default ChatInterface;
