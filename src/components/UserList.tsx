import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { Id } from "../../convex/_generated/dataModel";

interface UserListProps {
  onSelectUser: (userId: Id<"users">) => void;
  onConversationCreated: (conversationId: Id<"conversations">) => void;
}

export function UserList({ onSelectUser, onConversationCreated }: UserListProps) {
  const users = useQuery(api.users.getAllUsers) || [];
  const createDirectConversation = useMutation(api.conversations.createDirectConversation);

  const handleUserClick = async (userId: Id<"users">) => {
    try {
      const conversationId = await createDirectConversation({ participantId: userId });
      onConversationCreated(conversationId);
    } catch (error) {
      console.error("Failed to create conversation:", error);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "online": return "bg-green-500";
      case "away": return "bg-yellow-500";
      default: return "bg-gray-400";
    }
  };

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="p-4 border-b border-gray-200">
        <h3 className="font-medium text-gray-900">Select a contact</h3>
        <p className="text-sm text-gray-500 mt-1">{users.length} contacts</p>
      </div>
      
      {users.length === 0 ? (
        <div className="flex-1 flex items-center justify-center p-8">
          <div className="text-center">
            <div className="w-24 h-24 bg-gray-200 rounded-full mx-auto mb-4 flex items-center justify-center">
              <svg className="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
              </svg>
            </div>
            <p className="text-gray-500">No contacts found</p>
            <p className="text-sm text-gray-400 mt-1">Invite friends to start chatting</p>
          </div>
        </div>
      ) : (
        <div className="divide-y divide-gray-100">
          {users.map((user) => (
            <div
              key={user._id}
              onClick={() => handleUserClick(user._id)}
              className="flex items-center p-4 hover:bg-gray-50 cursor-pointer"
            >
              <div className="relative w-12 h-12 bg-gray-300 rounded-full flex items-center justify-center mr-3 flex-shrink-0">
                {user.profile && 'avatar' in user.profile && user.profile.avatar ? (
                  <img 
                    src={user.profile.avatar} 
                    alt="Avatar" 
                    className="w-12 h-12 rounded-full object-cover"
                  />
                ) : (
                  <span className="text-white font-semibold">
                    {(user.profile?.displayName || user.name || "U")[0].toUpperCase()}
                  </span>
                )}
                <div className={`absolute bottom-0 right-0 w-3 h-3 ${getStatusColor(user.profile?.status || "offline")} rounded-full border-2 border-white`}></div>
              </div>
              
              <div className="flex-1 min-w-0">
                <h3 className="font-medium text-gray-900 truncate">
                  {user.profile?.displayName || user.name || "Unknown User"}
                </h3>
                <p className="text-sm text-gray-500 truncate">
                  {user.profile?.status === "online" ? "Online" : 
                   user.profile?.status === "away" ? "Away" : 
                   `Last seen ${new Date(user.profile?.lastSeen || 0).toLocaleDateString()}`}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
