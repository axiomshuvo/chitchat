"use client";

import { useCallback, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { clearToken, clearStoredUser, getStoredUser } from "@/lib/auth";
import { readUnreadCounts, clearUnreadCount, bumpUnreadCount } from "@/lib/unread";
import {
  readMessageCounts,
  setMessageCount,
  incrementMessageCount,
  readTouches,
  recordTouch,
} from "@/lib/msgCount";
import useConversations from "@/hooks/useConversations";
import useMessages from "@/hooks/useMessages";
import useSocket from "@/hooks/useSocket";
import Sidebar from "./Sidebar";
import ChatPanel from "./ChatPanel";
import SearchModal from "./SearchModal";
import GroupModal from "./GroupModal";

function activityTime(conversation, touches) {
  const updated = conversation?.updatedAt
    ? new Date(conversation.updatedAt).getTime()
    : 0;
  const touched = touches[conversation?._id] ?? 0;
  return Math.max(updated, touched);
}

export default function ChatShell() {
  const router = useRouter();
  const { conversations, loading, error, refreshing, refresh } =
    useConversations();
  const [selectedId, setSelectedId] = useState(null);
  const [unread, setUnread] = useState(readUnreadCounts);
  const [msgCounts, setMsgCounts] = useState(readMessageCounts);
  const [touches, setTouches] = useState(readTouches);
  const [searchOpen, setSearchOpen] = useState(false);
  const [groupOpen, setGroupOpen] = useState(false);
  const [preselectedGroupUser, setPreselectedGroupUser] = useState(null);

  const handleHistoryLoaded = useCallback((conversationId, count) => {
    setMessageCount(conversationId, count);
    setMsgCounts(readMessageCounts());
  }, []);

  const {
    messages,
    loading: messagesLoading,
    error: messagesError,
    send,
    retry,
    appendMessage,
  } = useMessages(selectedId, handleHistoryLoaded);

  const selectedConversation =
    conversations.find((conversation) => conversation._id === selectedId) ??
    null;

  const sortedConversations = useMemo(
    () =>
      [...conversations].sort(
        (a, b) => activityTime(b, touches) - activityTime(a, touches),
      ),
    [conversations, touches],
  );

  useSocket({
    onMessageNew: (message) => {
      const conversationId = message?.conversation;
      const isOwn = message?.sender === getStoredUser()?._id;
      const isOpen = conversationId === selectedId;

      if (isOpen) {
        appendMessage(message);
      } else if (!isOwn) {
        bumpUnreadCount(conversationId);
        setUnread(readUnreadCounts());
      }

      incrementMessageCount(conversationId);
      setMsgCounts(readMessageCounts());

      recordTouch(conversationId);
      setTouches(readTouches());

      refresh();
    },
    onConversationUpdated: () => {
      refresh();
    },
  });

  function handleSelect(conversationId) {
    setSelectedId(conversationId);
    if (unread[conversationId] !== undefined) {
      clearUnreadCount(conversationId);
      setUnread(readUnreadCounts());
    }
  }

  function handleSend(text) {
    recordTouch(selectedId);
    setTouches(readTouches());
    return send(text);
  }

  const handleConversationStarted = useCallback((conversation) => {
    refresh();
    setSelectedId(conversation._id);
    setSearchOpen(false);
  }, [refresh]);

  const handleGroupCreated = useCallback((group) => {
    refresh();
    setSelectedId(group._id);
    setGroupOpen(false);
    setPreselectedGroupUser(null);
  }, [refresh]);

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
        conversations={sortedConversations}
        loading={loading}
        error={error}
        refreshing={refreshing}
        refresh={refresh}
        selectedId={selectedId}
        unread={unread}
        msgCounts={msgCounts}
        onSelect={handleSelect}
        onNewChat={() => setSearchOpen(true)}
        onNewGroup={() => setGroupOpen(true)}
      />

      <ChatPanel
        conversation={selectedConversation}
        messages={messages}
        loading={messagesLoading}
        error={messagesError}
        onSend={handleSend}
        onRetry={retry}
        onLogout={handleLogout}
        onSearch={() => setSearchOpen(true)}
      />

      {searchOpen ? (
        <SearchModal
          conversations={conversations}
          onClose={() => setSearchOpen(false)}
          onConversationStarted={handleConversationStarted}
          onConversationSelected={(id) => {
            handleSelect(id);
            setSearchOpen(false);
          }}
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
