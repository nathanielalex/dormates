"use client"

// Shadcn UI & Lucide Icons
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Menu, Search, Send, ArrowLeft } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Navigation from "@/components/ui/nav";

// --- TYPE DEFINITIONS & MOCK DATA ---
interface Match {
  id: number;
  name: string;
  avatarUrl: string;
}

interface Message {
  id: number;
  text: string;
  sender: "me" | "them";
  timestamp: string;
}

interface Chat {
  id: number;
  user: Match;
  messages: Message[];
  unreadCount: number;
}

const newMatches: Match[] = [
  { id: 1, name: "Emily", avatarUrl: "/emily.jpg" },
  { id: 2, name: "David", avatarUrl: "/david.jpg" },
  { id: 3, name: "Jessica", avatarUrl: "/jessica.jpg" },
  { id: 4, name: "Sophia", avatarUrl: "/sophia.jpg" },
  // { id: 5, name: "Chloe", avatarUrl: "/placeholder-avatar-1.jpg" },
];

const activeChats: Chat[] = [
  {
    id: 101,
    user: { id: 1, name: "Emily", avatarUrl: "/emily.jpg" },
    unreadCount: 2,
    messages: [
      {
        id: 1,
        text: "Hey! Saw we matched. Your profile says you're a business major?",
        sender: "them",
        timestamp: "10:30 AM",
      },
      {
        id: 2,
        text: "Yeah, that's me! You're at USC too, right?",
        sender: "me",
        timestamp: "10:31 AM",
      },
      {
        id: 3,
        text: "Yep! We should totally grab coffee and chat about the apartment listing you posted.",
        sender: "them",
        timestamp: "10:32 AM",
      },
      {
        id: 4,
        text: "For sure! Are you free sometime this week?",
        sender: "me",
        timestamp: "10:33 AM",
      },
    ],
  },
  {
    id: 102,
    user: { id: 2, name: "David", avatarUrl: "/david.jpg" },
    unreadCount: 0,
    messages: [
      {
        id: 1,
        text: "Awesome, I'll send over my part of the application tonight.",
        sender: "me",
        timestamp: "Yesterday",
      },
      {
        id: 2,
        text: "Sounds good, thanks!",
        sender: "them",
        timestamp: "Yesterday",
      },
    ],
  },
];
// --- END MOCK DATA ---

export default function MessagesPage() {
  const router = useRouter();
  const [activeChatId, setActiveChatId] = useState<number | null>(
    activeChats[0].id
  );
  const [isMobileView, setIsMobileView] = useState(false);
  const [view, setView] = useState<"list" | "chat">("list");

  const scrollAreaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const checkMobile = () => setIsMobileView(window.innerWidth < 768);
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  useEffect(() => {
    // Auto-scroll to bottom of messages
    if (scrollAreaRef.current) {
      scrollAreaRef.current.scrollTo(0, scrollAreaRef.current.scrollHeight);
    }
  }, [activeChatId]);

  const activeChat = activeChats.find((chat) => chat.id === activeChatId);

  const handleSelectChat = (chatId: number) => {
    setActiveChatId(chatId);
    if (isMobileView) setView("chat");
  };

  const ChatSidebar = () => (
    <aside className="h-full flex flex-col border-r">
      <div className="p-6 border-b">
        <Button variant="ghost" size="sm" className="mb-3 -ml-2" onClick={() => router.back()}>
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back
        </Button>
        <h2 className="text-2xl font-bold">Messages</h2>
        <div className="relative mt-4">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
          <Input placeholder="Search messages..." className="pl-10" />
        </div>
      </div>
      <Tabs defaultValue="chats" className="flex-1 flex flex-col overflow-hidden">
        <TabsList className="grid w-full grid-cols-2 my-2">
          <TabsTrigger value="chats">Chats</TabsTrigger>
          <TabsTrigger value="matches">New Matches</TabsTrigger>
        </TabsList>
        <TabsContent value="chats" className="flex-1 overflow-hidden m-0">
          <ScrollArea className="h-full">
            <div className="space-y-1 pb-4 px-4">
              {activeChats.map((chat) => (
                <div
                  key={chat.id}
                  onClick={() => handleSelectChat(chat.id)}
                  className={`flex items-center p-3 rounded-lg cursor-pointer hover:bg-muted transition-colors ${
                    activeChatId === chat.id ? "bg-muted" : ""
                  }`}
                >
                  <Avatar className="h-12 w-12 flex-shrink-0">
                    <AvatarImage src={chat.user.avatarUrl} alt={chat.user.name} className="object-cover" />
                    <AvatarFallback>{chat.user.name.charAt(0)}</AvatarFallback>
                  </Avatar>
                  <div className="ml-3 flex-1 min-w-0">
                    <p className="font-semibold">{chat.user.name}</p>
                    <p className="text-sm text-muted-foreground truncate">
                      {chat.messages[chat.messages.length - 1].text}
                    </p>
                  </div>
                  {chat.unreadCount > 0 && <Badge className="ml-2 flex-shrink-0">{chat.unreadCount}</Badge>}
                </div>
              ))}
            </div>
          </ScrollArea>
        </TabsContent>
        <TabsContent value="matches" className="overflow-hidden m-0">
          <div className="px-4 py-2">
            <p className="text-sm text-muted-foreground mb-4">
              These people liked you! Start a conversation.
            </p>
            <ScrollArea className="whitespace-nowrap">
              <div className="flex space-x-4 pb-4">
                {newMatches.map((match) => (
                  <div
                    key={match.id}
                    className="flex-shrink-0 text-center cursor-pointer"
                  >
                    <Avatar className="h-16 w-16">
                      <AvatarImage src={match.avatarUrl} alt={match.name} className="object-cover" />
                      <AvatarFallback>{match.name.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <p className="mt-2 text-sm">{match.name}</p>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </div>
        </TabsContent>
      </Tabs>
    </aside>
  );

  const ChatWindow = () => (
    <div className="flex-1 flex flex-col h-full">
      {activeChat ? (
        <>
          <div className="flex items-center px-6 py-4 border-b">
            {isMobileView && (
              <Button
                variant="ghost"
                size="icon"
                className="mr-2"
                onClick={() => setView("list")}
              >
                <ArrowLeft className="h-6 w-6" />
              </Button>
            )}
            <Avatar className="h-10 w-10">
              <AvatarImage src={activeChat.user.avatarUrl} className="object-cover" />
              <AvatarFallback>{activeChat.user.name.charAt(0)}</AvatarFallback>
            </Avatar>
            <h3 className="text-lg font-semibold ml-3">
              {activeChat.user.name}
            </h3>
          </div>
          <ScrollArea className="flex-1 px-6 py-4" ref={scrollAreaRef as any}>
            <div className="space-y-4">
              {activeChat.messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex ${
                    message.sender === "me" ? "justify-end" : "justify-start"
                  }`}
                >
                  <div
                    className={`max-w-xs lg:max-w-md px-4 py-3 rounded-2xl ${
                      message.sender === "me"
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted"
                    }`}
                  >
                    <p>{message.text}</p>
                    <p
                      className={`text-xs mt-1 ${
                        message.sender === "me"
                          ? "text-primary-foreground/70"
                          : "text-muted-foreground"
                      }`}
                    >
                      {message.timestamp}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </ScrollArea>
          <div className="px-6 py-4 border-t bg-background">
            <div className="relative">
              <Input placeholder="Type a message..." className="pr-16 h-12" />
              <Button
                size="icon"
                className="absolute top-1/2 right-2 -translate-y-1/2"
              >
                <Send className="h-5 w-5" />
              </Button>
            </div>
          </div>
        </>
      ) : (
        <div className="flex-1 flex items-center justify-center text-muted-foreground">
          <p>Select a chat or match to start messaging</p>
        </div>
      )}
    </div>
  );

  return (
    <div className="bg-background text-foreground flex flex-col h-screen">
      {/* Header */}
     <Navigation/>
      
      {/* Main Content */}
      <main className="flex-1 flex overflow-hidden">
        {isMobileView ? (
          view === "list" ? (
            <ChatSidebar />
          ) : (
            <ChatWindow />
          )
        ) : (
          <>
            <div className="w-full md:w-[350px] lg:w-[400px]">
              <ChatSidebar />
            </div>
            <ChatWindow />
          </>
        )}
      </main>
    </div>
  );
}
