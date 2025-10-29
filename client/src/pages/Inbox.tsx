import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import {
  Mail,
  MailOpen,
  Clock,
  User as UserIcon,
} from "lucide-react";
import { Message } from "@shared/schema";
import { format } from "date-fns";

interface MessageWithSender extends Message {
  sender?: {
    fullName: string;
    role: string;
  };
}

export default function Inbox() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedMessage, setSelectedMessage] = useState<MessageWithSender | null>(null);

  const { data: messages, isLoading } = useQuery<MessageWithSender[]>({
    queryKey: ["/api/messages"],
  });

  const { data: unreadCount } = useQuery<{ count: number }>({
    queryKey: ["/api/messages/unread-count"],
  });

  const markAsReadMutation = useMutation({
    mutationFn: async (messageId: string) => {
      return await apiRequest("POST", `/api/messages/${messageId}/read`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/messages"] });
      queryClient.invalidateQueries({ queryKey: ["/api/messages/unread-count"] });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to mark message as read",
        variant: "destructive",
      });
    },
  });

  const handleSelectMessage = (message: MessageWithSender) => {
    setSelectedMessage(message);
    if (!message.readAt) {
      markAsReadMutation.mutate(message.id);
    }
  };

  if (isLoading || !messages) {
    return (
      <div className="p-6 md:p-8 space-y-6">
        <Skeleton className="h-12 w-full" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Skeleton className="h-96" />
          <Skeleton className="h-96 lg:col-span-2" />
        </div>
      </div>
    );
  }

  const sortedMessages = [...messages].sort((a, b) => 
    new Date(b.sentAt).getTime() - new Date(a.sentAt).getTime()
  );

  return (
    <div className="p-6 md:p-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Inbox</h1>
          <p className="text-muted-foreground mt-1">
            Messages from administrators and program updates
          </p>
        </div>
        {unreadCount && unreadCount.count > 0 && (
          <Badge variant="default" className="text-sm">
            {unreadCount.count} Unread
          </Badge>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle className="text-lg">Messages</CardTitle>
            <CardDescription>
              {messages.length === 0 ? "No messages yet" : `${messages.length} total messages`}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2 max-h-[600px] overflow-y-auto">
            {sortedMessages.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <Mail className="h-12 w-12 mx-auto mb-2 opacity-50" />
                <p>No messages yet</p>
              </div>
            ) : (
              sortedMessages.map((message) => (
                <div
                  key={message.id}
                  onClick={() => handleSelectMessage(message)}
                  className={`p-3 rounded-lg border cursor-pointer transition-all hover:shadow-md ${
                    selectedMessage?.id === message.id
                      ? "bg-primary/10 border-primary"
                      : message.readAt
                      ? "bg-muted/50"
                      : "bg-background border-border"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-start gap-2 flex-1 min-w-0">
                      {message.readAt ? (
                        <MailOpen className="h-4 w-4 text-muted-foreground mt-1 flex-shrink-0" />
                      ) : (
                        <Mail className="h-4 w-4 text-primary mt-1 flex-shrink-0" />
                      )}
                      <div className="flex-1 min-w-0">
                        <p className={`text-sm font-medium truncate ${
                          !message.readAt ? "font-semibold" : ""
                        }`}>
                          {message.subject}
                        </p>
                        <p className="text-xs text-muted-foreground truncate">
                          {message.isGroupMessage ? "Group Message" : "Personal Message"}
                        </p>
                      </div>
                    </div>
                    <div className="text-xs text-muted-foreground whitespace-nowrap">
                      {format(new Date(message.sentAt), "MMM d")}
                    </div>
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-lg">
              {selectedMessage ? selectedMessage.subject : "Select a message"}
            </CardTitle>
            {selectedMessage && (
              <CardDescription className="flex items-center gap-4 flex-wrap">
                <span className="flex items-center gap-1">
                  <UserIcon className="h-3 w-3" />
                  {selectedMessage.sender?.fullName || "Admin"}
                </span>
                <span className="flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  {format(new Date(selectedMessage.sentAt), "PPp")}
                </span>
                {selectedMessage.isGroupMessage && (
                  <Badge variant="secondary" className="text-xs">
                    Group Message
                  </Badge>
                )}
                {!selectedMessage.readAt && (
                  <Badge variant="default" className="text-xs">
                    Unread
                  </Badge>
                )}
              </CardDescription>
            )}
          </CardHeader>
          <CardContent>
            {selectedMessage ? (
              <div className="space-y-4">
                <div className="prose prose-sm max-w-none dark:prose-invert">
                  <p className="whitespace-pre-wrap">{selectedMessage.content}</p>
                </div>
                {selectedMessage.readAt && (
                  <div className="text-xs text-muted-foreground pt-4 border-t">
                    Read on {format(new Date(selectedMessage.readAt), "PPp")}
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center py-16 text-muted-foreground">
                <Mail className="h-16 w-16 mx-auto mb-4 opacity-30" />
                <p>Select a message to view its contents</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
