"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Search, ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";
import { Dispatch, SetStateAction, useEffect, useState } from "react";
import { fetchNewUserChats, fetchOldUserChats } from "@/firebase/services/chat";
import { useAuth } from "@/context/AuthContext";
import { ChatWithUsers } from "@/types/chat";
import { Loading } from "../Loading";
import { toast } from "sonner";
import ErrorPageComponent from "../Error";

interface ChatSidebarProps {
  // activeChats: Chat[];
  // newMatches: Match[];
  activeChatId: string | null;
  onSelectChat: (chatId: string) => void;
  setIsFirstChat: Dispatch<SetStateAction<boolean>>;
}

export default function ChatSidebar({
  activeChatId,
  onSelectChat,
  setIsFirstChat
}: ChatSidebarProps) {
  const router = useRouter();
  const { user } = useAuth();

  const [chats, setChats] = useState<ChatWithUsers[]>([]);
  const [newMatches, setNewMatches] = useState<ChatWithUsers[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    if (!user) {
      console.log("please sign in first");
      return;
    }

    const loadChats = async () => {
      try {
        const [userChats, newChats] = await Promise.all([
          fetchOldUserChats(user.uid),
          fetchNewUserChats(user.uid),
        ]);

        setChats(userChats);
        setNewMatches(newChats);
      } catch (err) {
        const errorMessage = `Failed to fetch user chats: ${err}`;
        console.error(errorMessage);
        toast(errorMessage);
        setError("An error occurred while fetching chats.");
      } finally {
        setLoading(false);
      }
    };

    loadChats();
  }, [user]);

  const handleNewMatch = (id: string) => {
    onSelectChat(id);
    setIsFirstChat(true);
  }

  if (loading) return <Loading message="Loading chats..." />;
  if (error) return <ErrorPageComponent message={error} />;

  return (
    <aside className="h-full flex flex-col border-r">
      <div className="p-6 border-b">
        <Button
          variant="ghost"
          size="sm"
          className="mb-3 -ml-2"
          onClick={() => router.back()}
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back
        </Button>
        <h2 className="text-2xl font-bold">Messages</h2>
        <div className="relative mt-4">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
          <Input placeholder="Search messages..." className="pl-10" />
        </div>
      </div>
      <Tabs
        defaultValue="chats"
        className="flex-1 flex flex-col overflow-hidden"
      >
        <TabsList className="grid w-full grid-cols-2 my-2">
          <TabsTrigger value="chats">Chats</TabsTrigger>
          <TabsTrigger value="matches">New Matches</TabsTrigger>
        </TabsList>
        <TabsContent value="chats" className="flex-1 overflow-hidden m-0">
          <ScrollArea className="h-full">
            <div className="space-y-1 pb-4 px-4">
              {chats.map((chat) => (
                <div
                  key={chat.id}
                  onClick={() => onSelectChat(chat.id)}
                  className={`flex items-center p-3 rounded-lg cursor-pointer hover:bg-muted transition-colors ${
                    activeChatId === chat.id ? "bg-muted" : ""
                  }`}
                >
                  <Avatar className="h-12 w-12 flex-shrink-0">
                    <AvatarImage
                      src={chat.otherUser.profilePictureUrl}
                      alt={chat.otherUser.name}
                      className="object-cover"
                    />
                    <AvatarFallback>
                      {chat.otherUser.name.charAt(0)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="ml-3 flex-1 min-w-0">
                    <p className="font-semibold">{chat.otherUser.name}</p>
                    <p className="text-sm text-muted-foreground truncate">
                      {chat.lastMessage?.text}
                    </p>
                  </div>
                  {user && chat.unreadMessages[user.uid] > 0 && (
                    <Badge className="ml-2 flex-shrink-0">
                      {chat.unreadMessages[user.uid]}
                    </Badge>
                  )}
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
                    onClick={() => handleNewMatch(match.id)}
                    className="flex-shrink-0 text-center cursor-pointer"
                  >
                    <Avatar className="h-16 w-16">
                      <AvatarImage
                        src={match.otherUser.profilePictureUrl}
                        alt={match.otherUser.name}
                        className="object-cover"
                      />
                      <AvatarFallback>
                        {match.otherUser.name.charAt(0)}
                      </AvatarFallback>
                    </Avatar>
                    <p className="mt-2 text-sm">{match.otherUser.name}</p>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </div>
        </TabsContent>
      </Tabs>
    </aside>
  );
}
