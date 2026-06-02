"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2, SendHorizonal } from "lucide-react";
import Markdown from "react-markdown";
import { toast } from "sonner";

import { LoadingGrid } from "@/components/shared/loading-grid";
import { PageHeader } from "@/components/shared/page-header";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { sharedService } from "@/lib/api/services";
import { useAuth } from "@/lib/providers/auth-provider";
import type { ChatMessage } from "@/types";

export function StudentAiChat({
  eyebrow = "AI yordamchi",
  title = "Yordamchi chat",
  description = "Savolingizni yozing va darslar, materiallar hamda o'quv yo'li bo'yicha aniq yordam oling.",

  helperCopy = "Javoblar markdown formatida ko'rsatiladi. Uzoq suhbatlarda ham chat paneli o'z balandligini saqlaydi va skroll ichkarida ishlaydi.",
}: {
  eyebrow?: string;
  title?: string;
  description?: string;
  helperCopy?: string;
}) {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [input, setInput] = useState("");
  const scrollerRef = useRef<HTMLDivElement | null>(null);

  const { data, isLoading, error } = useQuery({
    queryKey: ["assistant-chat-thread", user?.id],
    queryFn: () => sharedService.getAssistantThread(),
    enabled: Boolean(user?.id),
  });

  const askMutation = useMutation({
    mutationFn: (prompt: string) =>
      sharedService.sendAssistantMessage(prompt, data?.chatId),
    onSuccess: (thread) => {
      queryClient.setQueryData(["assistant-chat-thread", user?.id], thread);
      setInput("");
    },
    onError: (mutationError) => {
      toast.error(
        mutationError instanceof Error
          ? mutationError.message
          : "AI yordamchi bilan ulanishda xatolik yuz berdi",
      );
    },
  });

  useEffect(() => {
    const element = scrollerRef.current;
    if (!element) {
      return;
    }

    element.scrollTo({
      top: element.scrollHeight,
      behavior: "smooth",
    });
  }, [data?.messages, askMutation.isPending]);

  const lastAssistantMessage = useMemo(
    () =>
      [...(data?.messages ?? [])]
        .reverse()
        .find((message) => message.role === "assistant"),
    [data],
  );

  async function submitPrompt(prompt: string) {
    if (!prompt.trim()) {
      return;
    }

    await askMutation.mutateAsync(prompt);
  }

  if (isLoading) {
    return <LoadingGrid count={1} />;
  }

  return (
    <div className="space-y-4">
      <PageHeader
        eyebrow={eyebrow}
        title={title}
        description={description}
      />
      <div className="grid gap-4">
        <Card className="app-chat-panel min-h-[420px] overflow-hidden sm:min-h-[520px]">
          <CardContent className="flex h-full min-h-0 flex-col p-0">
            <div
              className="min-h-0 flex-1 space-y-4 overflow-y-auto px-4 py-5 sm:px-5"
              ref={scrollerRef}
            >
              {error ? (
                <div className="rounded-2xl border border-danger/30 bg-danger/5 px-4 py-3 text-sm text-danger">
                  {error instanceof Error
                    ? error.message
                    : "Chat tarixini yuklashda xatolik yuz berdi."}
                </div>
              ) : null}
              {(data?.messages ?? []).map((message: ChatMessage) => {
                const isAssistant = message.role === "assistant";

                return (
                  <div
                    className={`flex gap-3 ${isAssistant ? "justify-start" : "justify-end"}`}
                    key={message.id}
                  >
                    {isAssistant ? <Avatar name="AI" size="sm" /> : null}
                    <div
                      className={`max-w-[88%] rounded-[1.4rem] px-4 py-3 text-sm leading-7 shadow-sm sm:max-w-[80%] ${
                        isAssistant
                          ? "border border-border/70 bg-muted/70 text-foreground"
                          : "bg-primary text-primary-foreground"
                      }`}
                    >
                      {isAssistant ? <Markdown>{message.content}</Markdown> : message.content}
                    </div>
                  </div>
                );
              })}
              {!data?.messages.length ? (
                <div className="rounded-[1.6rem] border border-dashed border-border/80 bg-muted/40 px-4 py-5 text-sm text-muted-foreground">
                  Hozircha suhbat mavjud emas. Savolingizni yozing.
                </div>
              ) : null}
              {askMutation.isPending ? (
                <div className="flex gap-3">
                  <Avatar name="AI" size="sm" />
                  <div className="flex items-center gap-2 rounded-[1.4rem] border border-border/70 bg-muted/70 px-4 py-3 text-sm text-muted-foreground">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    AI yordamchi javob tayyorlamoqda...
                  </div>
                </div>
              ) : null}
            </div>
            <div className="border-t border-border/70 bg-card/95 px-4 py-4 backdrop-blur sm:px-5">
              <div className="flex items-end gap-2">
                <Textarea
                  className="max-h-32 min-h-[56px] resize-none"
                  enterKeyHint="send"
                  onChange={(event) => setInput(event.target.value)}
                  placeholder="Savolingizni yozing..."
                  value={input}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" && !event.shiftKey) {
                      event.preventDefault();
                      void submitPrompt(input);
                    }
                  }}
                />
                <Button
                  disabled={askMutation.isPending || !input.trim()}
                  onClick={() => void submitPrompt(input)}
                  size="icon"
                  className="h-14 w-14 shrink-0 rounded-2xl"
                >
                  <SendHorizonal className="h-4 w-4" />
                </Button>
              </div>
            </div>
            {lastAssistantMessage ? (
              <div className="border-t border-border/70 bg-muted/40 px-4 py-3 text-sm text-muted-foreground sm:px-5">
                {helperCopy}
              </div>
            ) : null}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
