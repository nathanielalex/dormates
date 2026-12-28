"use client"
// components/ChatWindow.tsx
import { ArrowLeft, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { ChatWithUsers, Message } from "@/types/chat";
import { useAuth } from "@/context/AuthContext";
import { Dispatch, SetStateAction, useEffect, useRef, useState } from "react";
import { Loading } from "../Loading";
import { fetchChatById, getMessages, initializeMessagesSubcollection, markMessagesAsRead, sendMessage } from "@/firebase/services/chat";
import { Unsubscribe } from "firebase/firestore";
import { toast } from "sonner";
import ErrorPageComponent from "../Error";

interface ChatWindowProps {
  activeChatId: string | null;
  isMobileView: boolean;
  setView: (view: "list" | "chat") => void;
  // scrollAreaRef: React.RefObject<HTMLDivElement | null>;
  isFirstChat: boolean;
  setIsFirstChat: Dispatch<SetStateAction<boolean>>;
}

export default function ChatWindow({
  activeChatId,
  isMobileView,
  setView,
  isFirstChat,
  setIsFirstChat
}: ChatWindowProps) {
  const { user } = useAuth(); // Get current user
  const [messages, setMessages] = useState<Message[]>([]);
  const [chat, setChat] = useState<ChatWithUsers | null>(null);
  const [newMessage, setNewMessage] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("")

  const scrollAreaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!activeChatId || !user) {
      setIsLoading(false);
      return;
    }
    setIsLoading(true); // Set loading to true at the start
    let unsubscribe: Unsubscribe | null = null;

    const setupChat = async () => {
      try {
        // Fetch chat details first
        const chatData = await fetchChatById(activeChatId, user.uid);
        setChat(chatData);

        // Mark messages as read
        await markMessagesAsRead(activeChatId, user.uid);

        // Then, subscribe to messages
        unsubscribe = getMessages(activeChatId, (fetchedMessages) => {
          setMessages(fetchedMessages);
        });
      } catch (err) {
        const errorMessage = `Failed to fetch chat data: ${err}`;
        console.error(errorMessage);
        toast.error(errorMessage);
        setError("An error occurred while fetching the chat.");
      } finally {
        // Only set loading to false after everything is attempted
        setIsLoading(false);
      }
    };
    setupChat();

    // Cleanup
    return () => {
      if (unsubscribe) {
        unsubscribe();
      }
    };
  }, [activeChatId, user]);

  useEffect(() => {
    if (scrollAreaRef.current) {
      scrollAreaRef.current.scrollTo({
        top: scrollAreaRef.current.scrollHeight,
        behavior: "smooth", // Optional: for a nicer scroll
      });
    }
  }, [messages]);
  
  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();

    if(!activeChatId || !chat) {
      console.log("empty chat id and chat")
      return;
    }

    if (!newMessage.trim() || !user) {
      return;
    };
    try {
      if(isFirstChat) {
        await initializeMessagesSubcollection(chat.currentUser.id, chat.otherUser.id, newMessage)
      } else {
        await sendMessage(activeChatId, user.uid, newMessage);
      }
      setIsFirstChat(false);
      setNewMessage(""); // Clear input field
    } catch (err) {
      console.error("Failed to send message:", err);
      toast.error("Error sending message.");
    }
  };

  if (isLoading) return <Loading message="Loading chat..."/>;
  if (error) return <ErrorPageComponent message={error}/>;

  return (
    <div className="flex-1 flex flex-col h-full">
      {activeChatId ? (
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
              <AvatarImage
                src={chat?.otherUser.profilePictureUrl}
                className="object-cover"
              />
              <AvatarFallback>{chat?.otherUser.name.charAt(0)}</AvatarFallback>
            </Avatar>
            <h3 className="text-lg font-semibold ml-3">
              {chat?.otherUser.name}
            </h3>
          </div>
          <div className="flex flex-col flex-1 overflow-hidden">
            <div className="flex-1 px-6 py-4 h-full overflow-y-auto overflow-x-hidden" ref={scrollAreaRef}>
              <div className="space-y-4">
                {messages.map((message) => (
                  <div
                    key={message.id}
                    className={`flex ${
                      message.senderId === user?.uid
                        ? "justify-end"
                        : "justify-start"
                    }`}
                  >
                    <div
                      className={`max-w-xs lg:max-w-md px-4 py-3 rounded-2xl break-words ${
                        message.senderId === user?.uid
                          ? "bg-primary text-primary-foreground"
                          : "bg-muted"
                      }`}
                    >
                      <p>{message.text}</p>
                      <p
                        className={`text-xs mt-1 ${
                          message.senderId === user?.uid
                            ? "text-primary-foreground/70"
                            : "text-muted-foreground"
                        }`}
                      >
                        {message.timestamp
                          .toDate()
                          .toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                            hour12: false,
                          })}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
          <div className="px-6 py-4 border-t bg-background">
            <form onSubmit={handleSendMessage} className="relative">
              <Input
                placeholder="Type a message..."
                className="pr-16 h-12"
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
              />

              <Button
                type="submit"
                size="icon"
                className="absolute top-1/2 right-2 -translate-y-1/2"
              >
                <Send className="h-5 w-5" />
              </Button>
            </form>
          </div>
        </>
      ) : (
        <div className="flex-1 flex items-center justify-center text-muted-foreground">
          <p>Select a chat or match to start messaging</p>
        </div>
      )}
    </div>
  );
}
