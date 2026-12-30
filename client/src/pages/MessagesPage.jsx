import { useEffect, useState, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { MessageSquare, Send, Shield } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../context/NotificationContext';
import { fadeUpVariant } from '../utils/constants';

const MessagesPage = () => {
  const { user } = useAuth();
  const { refreshCounts } = useNotifications();
  const [searchParams] = useSearchParams();

  const [conversations, setConversations] = useState([]);
  const [activeId, setActiveId] = useState(searchParams.get('conversation') || '');
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const bottomRef = useRef(null);

  const loadConversations = async () => {
    try {
      const { data } = await api.get('/messages/conversations');
      const list = data.data.conversations || [];
      setConversations(list);
      if (!activeId && list.length > 0) {
        setActiveId(list[0]._id);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadConversations();
  }, []);

  useEffect(() => {
    if (!activeId) return;
    const loadMessages = async () => {
      try {
        const { data } = await api.get(`/messages/conversations/${activeId}`);
        setMessages(data.data.messages || []);
        refreshCounts();
      } catch (err) {
        console.error(err);
      }
    };
    loadMessages();
  }, [activeId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!text.trim() || !activeId) return;
    setSending(true);
    try {
      const { data } = await api.post(`/messages/conversations/${activeId}`, { content: text });
      setMessages((prev) => [...prev, data.data.message]);
      setText('');
      loadConversations();
    } catch (err) {
      console.error(err);
    } finally {
      setSending(false);
    }
  };

  const activeConv = conversations.find((c) => c._id === activeId);
  const otherUser = activeConv?.participants?.find((p) => String(p._id) !== String(user?._id));

  return (
    <motion.div initial="hidden" animate="visible" variants={fadeUpVariant} className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="font-headline text-2xl font-bold flex items-center gap-2">
            <MessageSquare className="w-6 h-6 text-deep-indigo dark:text-dark-primary" />
            Private Messages
          </h1>
          <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant flex items-center gap-1 mt-0.5">
            <Shield className="w-3.5 h-3.5 text-soft-teal" />
            Personal phone numbers and email addresses stay hidden.
          </p>
        </div>
      </div>

      <div className="grid md:grid-cols-12 rounded-xl overflow-hidden bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant h-[600px]">
        {/* Conversation List */}
        <div className="md:col-span-4 border-r border-light-outline-variant dark:border-dark-outline-variant overflow-y-auto">
          {conversations.length === 0 ? (
            <div className="p-6 text-center text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
              No conversations yet. Open any item report and click &ldquo;Private Message&rdquo;.
            </div>
          ) : (
            conversations.map((conv) => {
              const peer = conv.participants?.find((p) => String(p._id) !== String(user?._id));
              const selected = conv._id === activeId;
              return (
                <button
                  key={conv._id}
                  type="button"
                  onClick={() => setActiveId(conv._id)}
                  className={`w-full text-left p-4 border-b border-light-outline-variant dark:border-dark-outline-variant transition-colors ${
                    selected
                      ? 'bg-light-primary-container/50 dark:bg-dark-primary-container/40'
                      : 'hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-semibold truncate">{peer?.name || 'Member'}</p>
                    {conv.unreadCount > 0 && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-deep-indigo text-white">
                        {conv.unreadCount}
                      </span>
                    )}
                  </div>
                  <p className="text-xs font-medium text-deep-indigo dark:text-dark-primary truncate mt-0.5">
                    {conv.item?.title}
                  </p>
                  {conv.lastMessage && (
                    <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant truncate mt-1">
                      {conv.lastMessage}
                    </p>
                  )}
                </button>
              );
            })
          )}
        </div>

        {/* Chat Thread */}
        <div className="md:col-span-8 flex flex-col h-full">
          {activeConv ? (
            <>
              <div className="px-5 py-3.5 border-b border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface">
                <p className="text-sm font-bold">{otherUser?.name}</p>
                <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Regarding: <span className="font-semibold">{activeConv.item?.title}</span>
                </p>
              </div>

              <div className="flex-1 overflow-y-auto p-5 space-y-3">
                {messages.map((msg) => {
                  const isMine = String(msg.sender?._id || msg.sender) === String(user?._id);
                  return (
                    <div key={msg._id} className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}>
                      <div
                        className={`max-w-[75%] rounded-lg px-4 py-2.5 text-sm ${
                          isMine
                            ? 'bg-deep-indigo text-white'
                            : 'bg-light-surface-container-low dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface'
                        }`}
                      >
                        <p>{msg.content}</p>
                        <p
                          className={`text-[10px] mt-1 ${
                            isMine ? 'text-indigo-200' : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                          }`}
                        >
                          {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </p>
                      </div>
                    </div>
                  );
                })}
                <div ref={bottomRef} />
              </div>

              <form
                onSubmit={handleSend}
                className="p-3.5 border-t border-light-outline-variant dark:border-dark-outline-variant flex gap-2"
              >
                <input
                  type="text"
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  placeholder="Write a safe message to coordinate..."
                  className="flex-1 px-3.5 py-2.5 rounded-DEFAULT text-sm bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant focus:outline-none focus:ring-2 focus:ring-deep-indigo"
                />
                <button
                  type="submit"
                  disabled={sending || !text.trim()}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-DEFAULT text-sm font-semibold bg-deep-indigo hover:bg-indigo-700 disabled:opacity-60 text-white"
                >
                  <Send className="w-4 h-4" />
                  Send
                </button>
              </form>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Select a conversation to view messages.
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
};

export default MessagesPage;
