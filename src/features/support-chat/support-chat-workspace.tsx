"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Download, FileText, ImageIcon, Loader2, Paperclip, SendHorizonal, X } from "lucide-react";
import { toast } from "sonner";

import { EmptyState } from "@/components/shared/empty-state";
import { LoadingGrid } from "@/components/shared/loading-grid";
import { PageHeader } from "@/components/shared/page-header";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { sharedService } from "@/lib/api/services";
import { useAuth } from "@/lib/providers/auth-provider";

function formatMessageTime(value?: string) {
  if (!value) {
    return "Hozirgina";
  }

  return new Date(value).toLocaleString("uz-UZ", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function getRoleLabel(role: string) {
  if (role === "teacher") {
    return "O'qituvchi";
  }
  if (role === "admin") {
    return "Admin";
  }
  return "Talaba";
}

export function SupportChatWorkspace({
  eyebrow,
  title,
  description,
  assistantHref,
  assistantLabel,
}: {
  eyebrow: string;
  title: string;
  description: string;
  assistantHref?: string;
  assistantLabel?: string;
}) {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [activeContactId, setActiveContactId] = useState("");
  const [activeConversationId, setActiveConversationId] = useState("");
  const [draft, setDraft] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const scrollerRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const contactsQuery = useQuery({
    queryKey: ["support-chat-contacts", user?.id],
    queryFn: () => sharedService.getSupportContacts(),
    enabled: Boolean(user?.id),
  });

  const conversationsQuery = useQuery({
    queryKey: ["support-chat-conversations", user?.id],
    queryFn: () => sharedService.getSupportConversations(),
    enabled: Boolean(user?.id),
    refetchInterval: 10_000,
  });

  const conversationByContact = useMemo(
    () =>
      new Map(
        (conversationsQuery.data ?? [])
          .filter((item) => item.counterpart?.id)
          .map((item) => [item.counterpart?.id ?? "", item]),
      ),
    [conversationsQuery.data],
  );

  useEffect(() => {
    if (activeConversationId || activeContactId) {
      return;
    }

    const firstConversation = conversationsQuery.data?.[0];
    if (firstConversation) {
      setActiveConversationId(firstConversation.id);
      setActiveContactId(firstConversation.counterpart?.id ?? "");
      return;
    }

    const firstContact = contactsQuery.data?.[0];
    if (firstContact) {
      setActiveContactId(firstContact.id);
    }
  }, [activeContactId, activeConversationId, contactsQuery.data, conversationsQuery.data]);

  const activeContact =
    (contactsQuery.data ?? []).find((item) => item.id === activeContactId) ??
    (conversationsQuery.data ?? []).find((item) => item.counterpart?.id === activeContactId)?.counterpart;

  const activeConversation =
    (conversationsQuery.data ?? []).find((item) => item.id === activeConversationId) ??
    (activeContactId ? conversationByContact.get(activeContactId) : undefined);

  useEffect(() => {
    if (activeConversation?.id && activeConversation.id !== activeConversationId) {
      setActiveConversationId(activeConversation.id);
    }
  }, [activeConversation?.id, activeConversationId]);

  const messagesQuery = useQuery({
    queryKey: ["support-chat-messages", activeConversationId],
    queryFn: () => sharedService.getSupportMessages(activeConversationId),
    enabled: Boolean(activeConversationId),
    refetchInterval: activeConversationId ? 4_000 : false,
  });

  const openConversationMutation = useMutation({
    mutationFn: (counterpartId: string) => sharedService.openSupportConversation(counterpartId),
    onSuccess: (conversation) => {
      setActiveConversationId(conversation.id);
      setActiveContactId(conversation.counterpart?.id ?? "");
      queryClient.invalidateQueries({ queryKey: ["support-chat-conversations", user?.id] });
    },
    onError: (error) => {
      toast.error(error instanceof Error ? error.message : "Suhbatni ochib bo'lmadi");
    },
  });

  const sendMessageMutation = useMutation({
    mutationFn: async ({
      conversationId,
      content,
      file,
    }: {
      conversationId: string;
      content: string;
      file?: File | null;
    }) => sharedService.sendSupportMessage(conversationId, content, file),
    onSuccess: (_, variables) => {
      setDraft("");
      setSelectedFile(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
      queryClient.invalidateQueries({
        queryKey: ["support-chat-messages", variables.conversationId],
      });
      queryClient.invalidateQueries({ queryKey: ["support-chat-conversations", user?.id] });
    },
    onError: (error) => {
      toast.error(error instanceof Error ? error.message : "Xabar yuborilmadi");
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
  }, [messagesQuery.data, sendMessageMutation.isPending]);

  async function submitMessage() {
    const content = draft.trim();
    if ((!content && !selectedFile) || !activeContactId) {
      return;
    }

    let conversationId = activeConversationId;
    if (!conversationId) {
      const conversation = await openConversationMutation.mutateAsync(activeContactId);
      conversationId = conversation.id;
    }

    await sendMessageMutation.mutateAsync({
      conversationId,
      content,
      file: selectedFile,
    });
  }

  if (contactsQuery.isLoading || conversationsQuery.isLoading) {
    return <LoadingGrid count={2} />;
  }

  if (!contactsQuery.data?.length) {
      return (
      <div className="space-y-4">
        <PageHeader eyebrow={eyebrow} title={title} description={description} />
        <EmptyState
          title="Bog'langan kontaktlar topilmadi"
          description="Kontaktlar paydo bo'lgach yozishmalar shu yerda ko'rinadi."
        />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <PageHeader
        eyebrow={eyebrow}
        title={title}
        description={description}
        action={
          assistantHref && assistantLabel ? (
            <Button asChild variant="outline">
              <Link href={assistantHref}>{assistantLabel}</Link>
            </Button>
          ) : undefined
        }
      />

      <div className="grid gap-4 xl:grid-cols-[320px_minmax(0,1fr)]">
        <Card className="app-chat-panel overflow-hidden">
          <CardHeader>
            <CardTitle>Kontaktlar</CardTitle>
          </CardHeader>
          <CardContent className="max-h-full space-y-3 overflow-y-auto">
            {(contactsQuery.data ?? []).map((contact) => {
              const conversation = conversationByContact.get(contact.id);
              const isActive = contact.id === activeContactId;

              return (
                <button
                  className={`w-full rounded-2xl border p-4 text-left transition ${
                    isActive
                      ? "border-primary/40 bg-primary/5"
                      : "border-border/70 bg-card hover:bg-muted/50"
                  }`}
                  key={contact.id}
                  onClick={() => {
                    setActiveContactId(contact.id);
                    setActiveConversationId(conversation?.id ?? "");
                  }}
                  type="button"
                >
                  <div className="flex items-start gap-3">
                    <Avatar name={contact.fullName} size="sm" />
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="truncate font-semibold">{contact.fullName}</p>
                        <Badge variant="neutral">{getRoleLabel(contact.role)}</Badge>
                      </div>
                      <p className="truncate text-sm text-muted-foreground">{contact.email}</p>
                      <div className="flex items-start justify-between gap-2">
                        <p className="line-clamp-2 text-sm text-muted-foreground">
                          {conversation?.lastMessagePreview ?? "Suhbat hali boshlanmagan"}
                        </p>
                        {conversation?.unreadCount ? (
                          <Badge variant="warning">{conversation.unreadCount}</Badge>
                        ) : null}
                      </div>
                    </div>
                  </div>
                </button>
              );
            })}
          </CardContent>
        </Card>

        <Card className="app-chat-panel overflow-hidden">
          <CardContent className="flex h-full min-h-0 flex-col p-0">
            <div className="border-b border-border/70 px-5 py-4">
              {activeContact ? (
                <div className="flex items-center gap-3">
                  <Avatar name={activeContact.fullName} size="sm" />
                  <div className="min-w-0">
                    <p className="font-semibold">{activeContact.fullName}</p>
                    <p className="text-sm text-muted-foreground">
                      {activeContact.email || getRoleLabel(activeContact.role)}
                    </p>
                  </div>
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">
                  Chap tomondan suhbat uchun kontakt tanlang.
                </p>
              )}
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto px-4 py-5" ref={scrollerRef}>
              {!activeContact ? (
                <EmptyState
                  embedded
                  title="Kontakt tanlanmagan"
                  description="Suhbat tarixini ko'rish uchun bir kontaktni tanlang."
                />
              ) : activeConversationId ? (
                messagesQuery.isLoading ? (
                  <LoadingGrid count={1} />
                ) : messagesQuery.data?.length ? (
                  <div className="space-y-4">
                    {messagesQuery.data.map((message) => (
                      <div
                        className={`flex gap-3 ${
                          message.isOwn ? "justify-end" : "justify-start"
                        }`}
                        key={message.id}
                      >
                        {!message.isOwn ? (
                          <Avatar name={activeContact.fullName} size="sm" />
                        ) : null}
                        <div
                          className={`max-w-[85%] rounded-[1.4rem] px-4 py-3 text-sm leading-6 ${
                            message.isOwn
                              ? "bg-primary text-primary-foreground"
                              : "border border-border/70 bg-muted/60"
                          }`}
                        >
                          {message.content ? <p>{message.content}</p> : null}
                          {message.attachment ? (
                            <a
                              className={`mt-3 flex items-center gap-3 rounded-2xl border px-3 py-3 ${
                                message.isOwn
                                  ? "border-primary-foreground/15 bg-primary-foreground/10"
                                  : "border-border/70 bg-background/80"
                              }`}
                              href={message.attachment.url}
                              rel="noreferrer"
                              target="_blank"
                            >
                              <div
                                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl ${
                                  message.isOwn ? "bg-primary-foreground/15" : "bg-muted"
                                }`}
                              >
                                {message.attachment.mimeType?.startsWith("image/") ? (
                                  <ImageIcon className="h-4 w-4" />
                                ) : (
                                  <FileText className="h-4 w-4" />
                                )}
                              </div>
                              <div className="min-w-0 flex-1">
                                <p className="truncate font-medium">{message.attachment.name}</p>
                                <p
                                  className={`text-xs ${
                                    message.isOwn
                                      ? "text-primary-foreground/80"
                                      : "text-muted-foreground"
                                  }`}
                                >
                                  {message.attachment.previewable ? "Ko'rish mumkin" : "Yuklab olish"}
                                </p>
                              </div>
                              <Download className="h-4 w-4 shrink-0" />
                            </a>
                          ) : null}
                          <p
                            className={`mt-2 text-xs ${
                              message.isOwn
                                ? "text-primary-foreground/80"
                                : "text-muted-foreground"
                            }`}
                          >
                            {formatMessageTime(message.createdAt)}
                          </p>
                        </div>
                      </div>
                    ))}

                    {sendMessageMutation.isPending ? (
                      <div className="flex justify-end">
                        <div className="flex items-center gap-2 rounded-[1.4rem] bg-primary px-4 py-3 text-sm text-primary-foreground">
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Yuborilmoqda...
                        </div>
                      </div>
                    ) : null}
                  </div>
                ) : (
                  <EmptyState
                    embedded
                    title="Suhbat hali bo'sh"
                    description="Birinchi xabarni yuboring va yozishma shu yerda ko'rinadi."
                  />
                )
              ) : (
                <EmptyState
                  embedded
                  title="Suhbat hali ochilmagan"
                  description="Xabar yuborganingizda yoki pastdagi tugmani bossangiz suhbat yaratiladi."
                  actionLabel={
                    openConversationMutation.isPending ? "Ochilmoqda..." : "Suhbatni boshlash"
                  }
                  onAction={() => {
                    if (activeContactId) {
                      openConversationMutation.mutate(activeContactId);
                    }
                  }}
                />
              )}
            </div>

            <div className="border-t border-border/70 bg-card/95 px-4 py-4">
              {selectedFile ? (
                <div className="mb-3 flex items-center justify-between gap-3 rounded-2xl border border-border/70 bg-background/80 px-4 py-3 text-sm">
                  <div className="min-w-0">
                    <p className="truncate font-medium">{selectedFile.name}</p>
                    <p className="text-muted-foreground">
                      {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                    </p>
                  </div>
                  <Button
                    onClick={() => {
                      setSelectedFile(null);
                      if (fileInputRef.current) {
                        fileInputRef.current.value = "";
                      }
                    }}
                    size="icon"
                    type="button"
                    variant="ghost"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ) : null}
              <div className="flex items-end gap-2">
                <Textarea
                  className="max-h-32 min-h-[56px] resize-none"
                  disabled={!activeContact || sendMessageMutation.isPending || openConversationMutation.isPending}
                  onChange={(event) => setDraft(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" && !event.shiftKey) {
                      event.preventDefault();
                      void submitMessage();
                    }
                  }}
                  placeholder="Xabaringizni yozing..."
                  value={draft}
                />
                <input
                  className="hidden"
                  onChange={(event) => setSelectedFile(event.target.files?.[0] ?? null)}
                  ref={fileInputRef}
                  type="file"
                />
                <Button
                  className="h-14 w-14 shrink-0 rounded-2xl"
                  disabled={!activeContact || sendMessageMutation.isPending || openConversationMutation.isPending}
                  onClick={() => fileInputRef.current?.click()}
                  size="icon"
                  type="button"
                  variant="outline"
                >
                  <Paperclip className="h-4 w-4" />
                </Button>
                <Button
                  className="h-14 w-14 shrink-0 rounded-2xl"
                  disabled={
                    !activeContact ||
                    (!draft.trim() && !selectedFile) ||
                    sendMessageMutation.isPending ||
                    openConversationMutation.isPending
                  }
                  onClick={() => void submitMessage()}
                  size="icon"
                >
                  <SendHorizonal className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
