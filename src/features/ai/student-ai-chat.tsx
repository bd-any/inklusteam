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

  const [selected, setSelected] = useState<string | null>();
  const submitting = useRef(false);
  const chatsKey = ["assistant-chats", user?.id];
  const usageKey = ["assistant-usage", user?.id];
  const chats = useQuery({
    queryKey: chatsKey,
    queryFn: sharedService.listAssistantChats,
    enabled: Boolean(user?.id),
  });
  const usage = useQuery({
    queryKey: usageKey,
    queryFn: sharedService.getAssistantUsage,
    enabled: Boolean(user?.id),
    refetchInterval: 60_000,
  });
  const chatId = selected === undefined ? chats.data?.[0]?.id : selected;
  const { data, isLoading, error } = useQuery({
    queryKey: ["assistant-chat-thread", user?.id, chatId],
    queryFn: () => sharedService.getAssistantThread(chatId!),
    enabled: Boolean(user?.id && chatId),
  });

  const askMutation = useMutation({
    retry: false,
    mutationFn: async (prompt: string) => {
      const id = chatId ?? await sharedService.createAssistantChat();
      if (!chatId) {
        setSelected(id);
        void queryClient.invalidateQueries({ queryKey: chatsKey });
      }
      const messages = await sharedService.postAssistantMessage(prompt, id);
      return { id, messages };
    },
    onSuccess: ({ id, messages }, prompt) => {
      const threadKey = ["assistant-chat-thread", user?.id, id];
      queryClient.setQueryData<typeof data>(threadKey, (current) => ({
        chatId: id,
        messages: [...(current?.messages ?? []).filter((message) =>
          !messages.some((saved) => saved.id === message.id)), ...messages],
      }));
      setInput((current) => current === prompt ? "" : current);
      void queryClient.invalidateQueries({ queryKey: threadKey });
      void queryClient.invalidateQueries({ queryKey: chatsKey });
    },
    onError: (mutationError) => {
      toast.error(
        mutationError instanceof Error && mutationError.name !== "TimeoutError"
          ? mutationError.message
          : "AI yordamchi javob bermadi. Qayta urining.",
      );
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: usageKey });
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
    if (!prompt.trim() || submitting.current || usage.data?.remaining === 0 || chats.isLoading || isLoading) {
      return;
    }
    submitting.current = true;
    try {
      await askMutation.mutateAsync(prompt);
    } catch {
      // The mutation displays the failure and preserves the draft.
    } finally {
      submitting.current = false;
    }
  }

  if (chats.isLoading) {
    return <LoadingGrid count={1} />;
  }

  return (
    <div className="space-y-4">
      <PageHeader
        eyebrow={eyebrow}
        title={title}
        description={description}
      />
      <div className="flex flex-wrap items-center gap-3">
        <Button disabled={askMutation.isPending} onClick={() => setSelected(null)} type="button" variant="outline">
          Yangi suhbat
        </Button>
        {chats.data?.length ? (
          <select
            aria-label="AI suhbatlari"
            className="max-w-full rounded-lg border border-border bg-card px-3 py-2 text-sm"
            disabled={askMutation.isPending}
            onChange={(event) => setSelected(event.target.value || null)}
            value={chatId ?? ""}
          >
            <option value="">Yangi suhbat</option>
            {chatId && !chats.data.some((chat) => chat.id === chatId) ? <option value={chatId}>Joriy suhbat</option> : null}
            {chats.data.map((chat) => <option key={chat.id} value={chat.id}>{chat.title}</option>)}
          </select>
        ) : null}
        {chats.isError ? (
          <Button onClick={() => void chats.refetch()} type="button" variant="outline">Suhbatlarni qayta yuklash</Button>
        ) : null}
        <div className="text-sm text-muted-foreground" aria-live="polite">
          {usage.data ? (
            <>
              <p>Bugungi AI so‘rovlari: {usage.data.used} / {usage.data.limit}</p>
              <p>Qolgan so‘rovlar: {usage.data.remaining}</p>
              {usage.data.remaining === 0 ? <p>Bugungi AI yordamchi limitingiz tugadi. Ertaga qayta foydalanishingiz mumkin.</p> : null}
            </>
          ) : usage.isError ? (
            <button type="button" onClick={() => void usage.refetch()}>AI limitini qayta yuklash</button>
          ) : null}
        </div>
      </div>
      <div className="grid gap-4">
        <Card className="app-chat-panel min-h-[420px] overflow-hidden sm:min-h-[520px]">
          <CardContent className="flex h-full min-h-0 flex-col p-0">
            <div
              className="min-h-0 flex-1 space-y-4 overflow-y-auto px-4 py-5 sm:px-5"
              ref={scrollerRef}
            >
              {isLoading ? <LoadingGrid count={1} /> : null}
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
                      {isAssistant ? <Markdown skipHtml disallowedElements={["img"]}>{message.content}</Markdown> : message.content}
                    </div>
                  </div>
                );
              })}
              {!isLoading && !error && !data?.messages.length ? (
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
                  disabled={askMutation.isPending || isLoading || usage.data?.remaining === 0 || !input.trim()}
                  aria-label="Savol yuborish"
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
