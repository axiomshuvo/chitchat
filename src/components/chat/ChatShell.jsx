"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { clearToken, clearStoredUser } from "@/lib/auth";
import useConversations from "@/hooks/useConversations";
import useMessages from "@/hooks/useMessages";
import useSocket from "@/hooks/useSocket";
import Sidebar from "./Sidebar";
import ChatPanel from "./ChatPanel";
import SearchModal from "./SearchModal";
import GroupModal from "./GroupModal";

export default function ChatShell() {
  const router = useRouter();
  const { conversations, loading, error, refreshing, refresh } =
    useConversations();
  const [selectedId, setSelectedId] = useState(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [groupOpen, setGroupOpen] = useState(false);
  const [preselectedGroupUser, setPreselectedGroupUser] = useState(null);

  const {
    messages,
    loading: messagesLoading,
    error: messagesError,
    send,
    retry,
    appendMessage,
  } = useMessages(selectedId);

  const selectedConversation =
    conversations.find((conversation) => conversation._id === selectedId) ??
    null;

  useSocket({
    onMessageNew: (message) => {
      appendMessage(message);
      refresh();
    },
    onConversationUpdated: () => {
      refresh();
    },
  });

  function handleConversationStarted(conversation) {
    refresh();
    setSelectedId(conversation._id);
    setSearchOpen(false);
  }

  function handleGroupCreated(group) {
    refresh();
    setSelectedId(group._id);
    setGroupOpen(false);
    setPreselectedGroupUser(null);
  }

  function handleAddToGroup(user) {
    setPreselectedGroupUser(user);
    setSearchOpen(false);
    setGroupOpen(true);
  }

  function handleLogout() {
    clearToken();
    clearStoredUser();
    router.replace("/app/login");
  }

  return (
    <div className="flex h-screen overflow-hidden bg-zinc-50 dark:bg-black">
      <Sidebar
        conversations={conversations}
        loading={loading}
        error={error}
        refreshing={refreshing}
        refresh={refresh}
        selectedId={selectedId}
        onSelect={setSelectedId}
        onNewChat={() => setSearchOpen(true)}
        onNewGroup={() => setGroupOpen(true)}
      />

      <ChatPanel
        conversation={selectedConversation}
        messages={messages}
        loading={messagesLoading}
        error={messagesError}
        onSend={send}
        onRetry={retry}
        onLogout={handleLogout}
        onSearch={() => setSearchOpen(true)}
      />

      {searchOpen ? (
        <SearchModal
          onClose={() => setSearchOpen(false)}
          onConversationStarted={handleConversationStarted}
          onAddToGroup={handleAddToGroup}
        />
      ) : null}

      {groupOpen ? (
        <GroupModal
          onClose={() => {
            setGroupOpen(false);
            setPreselectedGroupUser(null);
          }}
          onGroupCreated={handleGroupCreated}
          initialSelected={preselectedGroupUser ? [preselectedGroupUser] : []}
        />
      ) : null}
    </div>
  );
}
