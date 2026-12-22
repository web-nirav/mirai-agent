"use client";

import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import { useEffect, useRef, useState } from "react";
import { Paperclip, ArrowUp, Square } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { MarkdownMessage } from "./markdown-message";
import { FileAttachment } from "./file-attachment";

export function Chat() {
  const [input, setInput] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);

  const [files, setFiles] = useState<File[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [mode, setMode] = useState<"chat" | "structured">("chat");

  const { messages, sendMessage, status, stop } = useChat({
    transport: new DefaultChatTransport({
      api: mode === "structured" ? "/api/structured" : "/api/chat",
    }),
  });

  const isLoading = status === "submitted" || status === "streaming";

  /*
   * Determine whether the assistant has started producing actual text.
   */
  const lastMessage = messages[messages.length - 1];

  const hasAssistantText =
    lastMessage?.role === "assistant" &&
    lastMessage.parts.some(
      (part) =>
        part.type === "text" &&
        part.text.trim().length > 0,
    );

  /*
   * Keep the thinking indicator visible while we're waiting for the first streamed token.
   */
  const showThinking =
    status === "submitted" ||
    (status === "streaming" && !hasAssistantText);

    /*
   * Keep the latest message visible during:
   * - user submission
   * - assistant streaming
   * - new messages
   */
  useEffect(() => {
    bottomRef.current?.scrollIntoView({
      behavior: status === "streaming" ? "auto" : "smooth",
      block: "end",
    });
  }, [messages, status]);

  const handleSubmit = async (
    event: React.FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();

    const text = input.trim();

    if (!text || isLoading) {
      return;
    }

    setInput("");
    setFiles([]);

    await sendMessage({
      text,
      files,
    });
  };

  const MAX_FILES = 5;
  const MAX_FILE_SIZE = 10 * 1024 * 1024;

  const handleFileChange = ( event: React.ChangeEvent<HTMLInputElement>, ) => {
    const selectedFiles = Array.from(
      event.target.files ?? [],
    );

    const validFiles = selectedFiles.filter(
      (file) => file.size <= MAX_FILE_SIZE,
    );

    setFiles((current) => [
      ...current,
      ...validFiles,
    ].slice(0, MAX_FILES));

    event.target.value = "";
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      {/* Messages */}
      <div className="flex-1 overflow-y-auto">
        <div className="mx-auto w-full max-w-3xl px-4 py-8">
          {messages.length === 0 ? (
            <div className="flex min-h-[50vh] items-center justify-center">
              <div className="text-center">
                <div className="mx-auto mb-5 flex size-12 items-center justify-center rounded-2xl bg-primary text-sm font-semibold text-primary-foreground">
                  AI
                </div>

                <h2 className="text-2xl font-semibold tracking-tight">
                  How can I help you?
                </h2>

                <p className="mt-2 text-sm text-muted-foreground">
                  Ask me anything to get started.
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-8">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={
                    message.role === "user"
                      ? "flex justify-end"
                      : "flex justify-start"
                  }
                >
                  <div
                    className={
                      message.role === "user"
                        ? "max-w-[80%] rounded-2xl bg-muted px-4 py-3 text-foreground"
                        : "max-w-[80%] text-sm leading-7"
                    }
                  >
                    {message.parts.map((part, index) => {
                      if (part.type === "text") {
                        return (
                          <MarkdownMessage
                            key={index}
                            content={part.text}
                          />
                        );
                      }

                      return null;
                    })}
                  </div>
                </div>
              ))}

                {showThinking && (<ThinkingIndicator />)}

              {/* Scroll target */}
              <div ref={bottomRef} />
            </div>
          )}
        </div>
      </div>

      {/* Input */}
      <div className="border-t bg-background/95 p-4 backdrop-blur">
        <form
          onSubmit={handleSubmit}
          className="mx-auto w-full max-w-3xl"
        >
          <div className="relative rounded-2xl border bg-muted/30 shadow-sm focus-within:ring-1 focus-within:ring-ring">
            <input
              ref={fileInputRef}
              type="file"
              multiple
              className="hidden"
              onChange={handleFileChange}
            />
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="absolute bottom-2 left-2"
              onClick={() => fileInputRef.current?.click()}
              disabled={isLoading}
              aria-label="Attach files"
            >
              <Paperclip className="size-4" />
            </Button>
            {files.length > 0 && (
              <div className="grid gap-2 p-3 sm:grid-cols-2">
                {files.map((file, index) => (
                  <FileAttachment
                    key={`${file.name}-${file.lastModified}-${index}`}
                    file={file}
                    onRemove={() =>
                      setFiles((current) =>
                        current.filter((_, i) => i !== index),
                      )
                    }
                  />
                ))}
              </div>
            )}
            <Textarea
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder="Message AI Workspace..."
              className="min-h-[60px] resize-none border-0 bg-transparent px-12 py-4 pr-14 shadow-none focus-visible:ring-0"
              disabled={isLoading}
              onKeyDown={(event) => {
                if (
                  event.key === "Enter" &&
                  !event.shiftKey
                ) {
                  event.preventDefault();

                  event.currentTarget.form?.requestSubmit();
                }
              }}
            />

            <div className="absolute bottom-2 right-2">
              {isLoading ? (
                <Button
                  type="button"
                  size="icon"
                  variant="secondary"
                  onClick={() => stop()}
                  aria-label="Stop generating"
                >
                  <Square className="size-3.5 fill-current" />
                </Button>
              ) : (
                <Button
                  type="submit"
                  size="icon"
                  disabled={!input.trim()}
                  aria-label="Send message"
                >
                  <ArrowUp className="size-4" />
                </Button>
              )}
            </div>
          </div>

          <p className="mt-2 text-center text-[11px] text-muted-foreground">
            AI can make mistakes. Check important information.
          </p>
        </form>
      </div>
    </div>
  );
}

function ThinkingIndicator() {
  return (
    <div className="flex items-center gap-2 text-sm text-muted-foreground">
      <div className="flex gap-1">
        <span className="size-1.5 animate-bounce rounded-full bg-current [animation-delay:-0.3s]" />
        <span className="size-1.5 animate-bounce rounded-full bg-current [animation-delay:-0.15s]" />
        <span className="size-1.5 animate-bounce rounded-full bg-current" />
      </div>

      <span>Thinking...</span>
    </div>
  );
}