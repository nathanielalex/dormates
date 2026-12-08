"use client";

import { useEffect, useState } from "react";
import ChatWindow from "@/components/chat/ChatWindow";
import ChatSidebar from "@/components/chat/ChatSidebar";
import { useAuthGuard } from "@/components/AuthGuard";
import { Loading } from "@/components/Loading";

export default function MessagesPage() {
  const { isAuthorized } = useAuthGuard();
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [isMobileView, setIsMobileView] = useState(false);
  const [isFirstChat, setIsFirstChat] = useState(false);
  const [view, setView] = useState<"list" | "chat">("list");

  useEffect(() => {
    const checkMobile = () => setIsMobileView(window.innerWidth < 768);
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  if (!isAuthorized) {
    return <Loading message="Loading messages..." />;
  }

  const handleSelectChat = (chatId: string) => {
    setActiveChatId(chatId);
    if (isMobileView) setView("chat");
  };

  return (
    <div className="bg-background text-foreground flex flex-col h-screen">
      <main className="flex-1 flex overflow-hidden">
        {isMobileView ? (
          view === "list" ? (
            <ChatSidebar
              activeChatId={activeChatId}
              onSelectChat={handleSelectChat}
              setIsFirstChat={setIsFirstChat}
            />
          ) : (
            <ChatWindow
              activeChatId={activeChatId}
              isMobileView={isMobileView}
              setView={setView}
              isFirstChat={isFirstChat}
              setIsFirstChat={setIsFirstChat}
            />
          )
        ) : (
          <>
            <div className="w-[350px] lg:w-[400px] border-r">
              <ChatSidebar
                activeChatId={activeChatId}
                onSelectChat={handleSelectChat}
                setIsFirstChat={setIsFirstChat}
              />
            </div>
            <div className="flex-1">
              <ChatWindow
                activeChatId={activeChatId}
                isMobileView={isMobileView}
                setView={setView}
                isFirstChat={isFirstChat}
                setIsFirstChat={setIsFirstChat}
              />
            </div>
          </>
        )}
      </main>
    </div>
  );
}
