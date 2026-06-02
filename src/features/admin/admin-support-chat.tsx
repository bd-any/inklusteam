"use client";

import { SupportChatWorkspace } from "@/features/support-chat/support-chat-workspace";

export function AdminSupportChat() {
  return (
    <SupportChatWorkspace
      eyebrow="Admin chat"
      title="Chat"
      description="O'qituvchilar va talabalar bilan yozishmalarni shu yerda boshqaring."
    />
  );
}
