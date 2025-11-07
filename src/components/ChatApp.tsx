import { useState, useEffect } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { ConversationList } from "./ConversationList";
import { ChatWindow } from "./ChatWindow";
import { UserList } from "./UserList";
import { ProfileSetup } from "./ProfileSetup";
import { SignOutButton } from "../SignOutButton";
import { Id } from "../../convex/_generated/dataModel";

export function ChatApp() {
  const [selectedConversationId, setSelectedConversationId] = useState<Id<"conversations"> | null>(null);
  const [showUserList, setShowUserList] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const [needsProfileSetup, setNeedsProfileSetup] = useState(false);
  
  const currentUser = useQuery(api.users.currentUser);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };
    
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    if (currentUser && !currentUser.profile) {
      setNeedsProfileSetup(true);
    }
  }, [currentUser]);

  const handleProfileSetupComplete = () => {
    setNeedsProfileSetup(false);
  };

  if (!currentUser) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-100">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (needsProfileSetup) {
    return <ProfileSetup onComplete={handleProfileSetupComplete} />;
  }

  return (
    <div className="h-screen flex bg-gray-100">
      {/* Sidebar */}
      <div className={`${isMobile && selectedConversationId ? 'hidden' : 'flex'} flex-col w-full md:w-80 bg-white border-r border-gray-200`}>
        {/* Header */}
        <div className="bg-green-600 text-white p-4 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-green-500 rounded-full flex items-center justify-center">
              {currentUser.profile?.avatar ? (
                <img 
                  src={currentUser.profile.avatar} 
                  alt="Avatar" 
                  className="w-10 h-10 rounded-full object-cover"
                />
              ) : (
                <span className="text-white font-semibold">
                  {(currentUser.profile?.displayName || currentUser.name || "U")[0].toUpperCase()}
                </span>
              )}
            </div>
            <span className="font-medium">{currentUser.profile?.displayName || currentUser.name}</span>
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setShowUserList(!showUserList)}
              className="p-2 hover:bg-green-500 rounded-full transition-colors"
              title="New Chat"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
            </button>
            <SignOutButton />
          </div>
        </div>

        {/* Search */}
        <div className="p-3 bg-gray-50 border-b">
          <div className="relative">
            <input
              type="text"
              placeholder="Search or start new chat"
              className="w-full pl-10 pr-4 py-2 bg-white border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
            />
            <svg className="w-5 h-5 text-gray-400 absolute left-3 top-2.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-hidden">
          {showUserList ? (
            <UserList 
              onSelectUser={(userId) => {
                setSelectedConversationId(null);
                setShowUserList(false);
              }}
              onConversationCreated={(conversationId) => {
                setSelectedConversationId(conversationId);
                setShowUserList(false);
              }}
            />
          ) : (
            <ConversationList 
              selectedConversationId={selectedConversationId}
              onSelectConversation={setSelectedConversationId}
            />
          )}
        </div>
      </div>

      {/* Chat Window */}
      <div className={`${isMobile && !selectedConversationId ? 'hidden' : 'flex'} flex-1 flex flex-col`}>
        {selectedConversationId ? (
          <ChatWindow 
            conversationId={selectedConversationId}
            onBack={() => setSelectedConversationId(null)}
            showBackButton={isMobile}
          />
        ) : (
          <div className="flex-1 flex items-center justify-center bg-gray-50">
            <div className="text-center">
              <div className="w-64 h-64 mx-auto mb-8 opacity-20">
                <svg viewBox="0 0 303 172" className="w-full h-full">
                  <path fill="#DDD" d="M229.2 62.8c-2.2-2.2-5.8-2.2-8 0l-25.5 25.5-25.5-25.5c-2.2-2.2-5.8-2.2-8 0s-2.2 5.8 0 8l25.5 25.5-25.5 25.5c-2.2 2.2-2.2 5.8 0 8 1.1 1.1 2.6 1.7 4 1.7s2.9-.6 4-1.7l25.5-25.5 25.5 25.5c1.1 1.1 2.6 1.7 4 1.7s2.9-.6 4-1.7c2.2-2.2 2.2-5.8 0-8l-25.5-25.5 25.5-25.5c2.2-2.2 2.2-5.8 0-8z"/>
                </svg>
              </div>
              <h3 className="text-2xl font-light text-gray-600 mb-2">ChatApp Web</h3>
              <p className="text-gray-500 max-w-md mx-auto">
                Send and receive messages without keeping your phone online.
                Start a conversation by selecting a contact from the sidebar.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
