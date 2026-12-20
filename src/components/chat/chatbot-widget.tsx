"use client";

import { useEffect, useRef, useState } from "react";
import { Bot, Loader2, MessageCircle, Send, X } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { apiFetch } from "@/lib/api";

interface ChatMessage {
  role: "assistant" | "user";
  text: string;
}

const disclaimer =
  "This is general information only. Please consult a healthcare professional for personal medical advice.";

const suggestions = ["Who can donate?", "How should I prepare?", "What happens during donation?"];

export function ChatbotWidget() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "assistant",
      text: `Hi! I can answer general questions about blood donation. ${disclaimer}`,
    },
  ]);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open) endRef.current?.scrollIntoView({ block: "end" });
  }, [messages, open]);

  async function send(text: string) {
    const trimmed = text.trim();
    if (!trimmed || sending) return;

    setMessages((current) => [...current, { role: "user", text: trimmed }]);
    setInput("");
    setSending(true);
    try {
      const response = await apiFetch<{ answer: string }>("/api/chat", {
        method: "POST",
        body: JSON.stringify({ message: trimmed }),
        auth: false,
      });
      setMessages((current) => [...current, { role: "assistant", text: response.data.answer }]);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Chat is temporarily unavailable");
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col items-end gap-3">
      {open ? (
        <Card className="w-[min(92vw,380px)] overflow-hidden shadow-2xl">
          <CardHeader className="flex flex-row items-start justify-between gap-3 space-y-0 border-b bg-primary text-primary-foreground">
            <div className="flex gap-3">
              <span className="flex size-9 items-center justify-center rounded-full bg-primary-foreground/15">
                <Bot className="size-5" />
              </span>
              <div>
                <CardTitle className="text-base">OneDrop assistant</CardTitle>
                <CardDescription className="text-xs text-primary-foreground/75">
                  Blood donation education
                </CardDescription>
              </div>
            </div>
            <Button
              type="button"
              size="icon"
              variant="ghost"
              className="text-primary-foreground hover:bg-primary-foreground/15 hover:text-primary-foreground"
              aria-label="Close chat"
              onClick={() => setOpen(false)}
            >
              <X className="size-4" />
            </Button>
          </CardHeader>
          <CardContent className="p-0">
            <div className="max-h-72 space-y-3 overflow-y-auto p-4" aria-live="polite">
              {messages.map((message, index) => (
                <div
                  key={index}
                  className={`max-w-[85%] rounded-2xl px-3 py-2 text-sm ${
                    message.role === "user"
                      ? "ml-auto bg-primary text-primary-foreground"
                      : "bg-muted text-foreground"
                  }`}
                >
                  <p className="whitespace-pre-wrap">{message.text}</p>
                </div>
              ))}
              {sending ? (
                <div className="flex w-fit items-center gap-2 rounded-2xl bg-muted px-3 py-2 text-sm text-muted-foreground">
                  <Loader2 className="size-4 animate-spin" />
                  Thinking...
                </div>
              ) : null}
              <div ref={endRef} />
            </div>
            <div className="flex flex-wrap gap-1.5 border-t px-3 py-2">
              {suggestions.map((suggestion) => (
                <Button
                  key={suggestion}
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={sending}
                  onClick={() => void send(suggestion)}
                >
                  {suggestion}
                </Button>
              ))}
            </div>
            <form
              className="flex gap-2 border-t p-3"
              onSubmit={(event) => {
                event.preventDefault();
                void send(input);
              }}
            >
              <Input
                aria-label="Chat message"
                value={input}
                onChange={(event) => setInput(event.target.value)}
                placeholder="Ask about donating blood..."
                maxLength={1000}
                disabled={sending}
              />
              <Button type="submit" size="icon" disabled={sending || !input.trim()}>
                <Send className="size-4" />
              </Button>
            </form>
          </CardContent>
        </Card>
      ) : null}

      <Button
        type="button"
        size="icon"
        className="size-12 rounded-full shadow-lg"
        aria-label={open ? "Close donation assistant" : "Open donation assistant"}
        onClick={() => setOpen((current) => !current)}
      >
        {open ? <X className="size-5" /> : <MessageCircle className="size-5" />}
      </Button>
    </div>
  );
}
