import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { Id } from "../../convex/_generated/dataModel";

interface ConversationListProps {
  selectedConversationId: Id<"conversations"> | null;
  onSelectConversation: (id: Id<"conversations">) => void;
}

export function ConversationList({ selectedConversationId, onSelectConversation }: ConversationListProps) {
  const conversations = useQuery(api.conversations.getConversations) || [];

  const formatTime = (timestamp: number) => {
    const date = new Date(timestamp);
    const now = new Date();
    const isToday = date.toDateString() === now.toDateString();
    
    if (isToday) {
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } else {
      return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
    }
  };

  const getConversationName = (conversation: any) => {
    if (conversation.type === "group") {
      return conversation.name;
    }
    return conversation.participants[0]?.profile?.displayName || conversation.participants[0]?.name || "Unknown User";
  };

  const getConversationAvatar = (conversation: any) => {
    if (conversation.type === "group") {
      return null; // Group avatar placeholder
    }
    return conversation.participants[0]?.profile?.avatar;
  };

  if (conversations.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="text-center">
          <div className="w-24 h-24 bg-gray-200 rounded-full mx-auto mb-4 flex items-center justify-center">
            <svg className="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
            </svg>
          </div>
          <p className="text-gray-500">No conversations yet</p>
          <p className="text-sm text-gray-400 mt-1">Start a new chat to begin messaging</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto">
      {conversations.map((conversation) => (
        <div
          key={conversation._id}
          onClick={() => onSelectConversation(conversation._id)}
          className={`flex items-center p-4 hover:bg-gray-50 cursor-pointer border-b border-gray-100 ${
            selectedConversationId === conversation._id ? 'bg-gray-100' : ''
          }`}
        >
          <div className="w-12 h-12 bg-gray-300 rounded-full flex items-center justify-center mr-3 flex-shrink-0">
            {getConversationAvatar(conversation) ? (
              <img 
                src={getConversationAvatar(conversation)} 
                alt="Avatar" 
                className="w-12 h-12 rounded-full object-cover"
              />
            ) : (
              <span className="text-white font-semibold">
                {getConversationName(conversation)[0]?.toUpperCase() || "?"}
              </span>
            )}
          </div>
          
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between mb-1">
              <h3 className="font-medium text-gray-900 truncate">
                {getConversationName(conversation)}
              </h3>
              <span className="text-xs text-gray-500 flex-shrink-0">
                {conversation.lastMessage 
                  ? formatTime(conversation.lastMessage._creationTime)
                  : formatTime(conversation._creationTime)
                }
              </span>
            </div>
            
            <div className="flex items-center justify-between">
              <p className="text-sm text-gray-600 truncate">
                {conversation.lastMessage ? (
                  conversation.lastMessage.messageType === "attachment" ? (
                    <span className="flex items-center">
                      <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
                      </svg>
                      {conversation.lastMessage.attachmentName || "Photo"}
                    </span>
                  ) : (
                    conversation.lastMessage.content
                  )
                ) : (
                  "No messages yet"
                )}
              </p>
              
              {conversation.participants[0]?.profile?.status === "online" && (
                <div className="w-2 h-2 bg-green-500 rounded-full flex-shrink-0"></div>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
