// AI Chat page: financial assistant powered by the Anthropic API with conversation history.

import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import AppTitle from '../components/AppTitle';
import { Trash2, Plus } from 'lucide-react';

interface Message {
  id?: string;
  role: 'user' | 'assistant';
  content: string;
}

interface Conversation {
  id: string;
  createdAt: string;
  messages: Message[];
}

export default function AIChatPage() {
  const { token } = useAuth();

  // data state
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchConversations();
  }, [token]);

  async function fetchConversations() {
    try {
      const res = await fetch('http://localhost:5000/api/conversations', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      setConversations(data);
    } catch {
      console.error('Failed to fetch conversations');
    }
  }

  async function startNewConversation() {
    try {
      const res = await fetch('http://localhost:5000/api/conversations', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      setActiveConversationId(data.id);
      setMessages([{
        role: 'assistant',
        content: "Hi! I'm your AI financial assistant. Ask me anything about your spending, budgets, or goals!",
      }]);
      setConversations((prev) => [{ ...data, messages: [] }, ...prev]);
    } catch {
      console.error('Failed to start conversation');
    }
  }

  function loadConversation(conversation: Conversation) {
    setActiveConversationId(conversation.id);
    if (conversation.messages.length === 0) {
      setMessages([{
        role: 'assistant',
        content: "Hi! I'm your AI financial assistant. Ask me anything about your spending, budgets, or goals!",
      }]);
    } else {
      setMessages(conversation.messages);
    }
  }

  async function handleDelete(conversationId: string) {
    try {
      await fetch(`http://localhost:5000/api/conversations/${conversationId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      setConversations((prev) => prev.filter((c) => c.id !== conversationId));
      if (activeConversationId === conversationId) {
        setActiveConversationId(null);
        setMessages([]);
      }
    } catch {
      console.error('Failed to delete conversation');
    }
  }

  async function handleSend() {
    if (!input.trim() || loading || !activeConversationId) return;

    const userMessage: Message = { role: 'user', content: input };
    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    try {
      // save user message
      await fetch(`http://localhost:5000/api/conversations/${activeConversationId}/messages`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ role: 'user', content: input }),
      });

      // get AI response
      const res = await fetch('http://localhost:5000/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ message: input }),
      });

      const data = await res.json();
      const assistantMessage: Message = {
        role: 'assistant',
        content: data.reply || 'Sorry, I could not generate a response.',
      };

      // save assistant message
      await fetch(`http://localhost:5000/api/conversations/${activeConversationId}/messages`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ role: 'assistant', content: assistantMessage.content }),
      });

      setMessages((prev) => [...prev, assistantMessage]);
      fetchConversations();
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: 'Something went wrong. Please try again.' },
      ]);
    } finally {
      setLoading(false);
    }
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  }

  return (
    <div style={styles.container}>
      <AppTitle />
      <h2 style={styles.heading}>AI Financial Assistant</h2>

      <div style={styles.layout}>
        {/* Sidebar — conversation history */}
        <div style={styles.sidebar}>
          <button style={styles.newButton} onClick={startNewConversation}>
            <Plus size={16} />
            New Chat
          </button>
          <div style={styles.conversationList}>
            {conversations.length === 0 && (
              <p style={styles.empty}>No conversations yet.</p>
            )}
            {conversations.map((c) => (
              <div
                key={c.id}
                style={{
                  ...styles.conversationItem,
                  backgroundColor: activeConversationId === c.id ? 'var(--color-bg-input)' : 'transparent',
                }}
              >
                <button
                  style={styles.conversationButton}
                  onClick={() => loadConversation(c)}
                >
                  {new Date(c.createdAt).toLocaleDateString()} · {c.messages.length} messages
                </button>
                <button style={styles.deleteButton} onClick={() => handleDelete(c.id)}>
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Chat area */}
        <div style={styles.chatArea}>
          {!activeConversationId ? (
            <div style={styles.emptyChat}>
              <p style={styles.empty}>Start a new chat or select a past conversation.</p>
              <button style={styles.newButton} onClick={startNewConversation}>
                <Plus size={16} />
                New Chat
              </button>
            </div>
          ) : (
            <div style={styles.chatBox}>
              <div style={styles.messages}>
                {messages.map((msg, i) => (
                  <div
                    key={i}
                    style={{
                      ...styles.message,
                      alignSelf: msg.role === 'user' ? 'flex-end' : 'flex-start',
                      backgroundColor: msg.role === 'user' ? 'var(--color-accent)' : 'var(--color-bg-input)',
                      color: msg.role === 'user' ? 'var(--color-text-primary)' : 'var(--color-text-light)',
                    }}
                  >
                    {msg.content}
                  </div>
                ))}
                {loading && (
                  <div style={{ ...styles.message, alignSelf: 'flex-start', backgroundColor: 'var(--color-bg-input)', color: 'var(--color-text-muted)' }}>
                    Thinking...
                  </div>
                )}
              </div>
              <div style={styles.inputRow}>
                <input
                  style={styles.input}
                  type="text"
                  placeholder="Ask about your finances..."
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  disabled={loading}
                />
                <button style={styles.sendButton} onClick={handleSend} disabled={loading}>
                  {loading ? '...' : 'Send'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  container: {
    color: 'var(--color-text-light)',
    width: '100%',
  },
  heading: {
    fontSize: '20px',
    fontWeight: 'bold',
    marginBottom: '24px',
    marginTop: '32px',
    color: 'var(--color-text-light)',
  },
  layout: {
    display: 'flex',
    gap: '16px',
    height: '600px',
  },
  sidebar: {
    width: '220px',
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
    flexShrink: 0,
  },
  newButton: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    backgroundColor: 'var(--color-accent)',
    color: 'var(--color-text-primary)',
    border: 'var(--border-chunky)',
    borderRadius: 'var(--radius-sm)',
    padding: '10px 14px',
    cursor: 'pointer',
    fontFamily: 'var(--font-sans)',
    fontSize: '14px',
    fontWeight: 'bold',
    width: 'fit-content',
  },
  conversationList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '4px',
    overflowY: 'auto',
    flex: 1,
  },
  conversationItem: {
    display: 'flex',
    alignItems: 'center',
    borderRadius: 'var(--radius-sm)',
    padding: '4px',
  },
  conversationButton: {
    flex: 1,
    backgroundColor: 'transparent',
    border: 'none',
    color: 'var(--color-text-muted)',
    cursor: 'pointer',
    fontFamily: 'var(--font-sans)',
    fontSize: '12px',
    textAlign: 'left',
    padding: '6px 8px',
  },
  deleteButton: {
    backgroundColor: 'transparent',
    border: 'none',
    color: 'var(--color-danger)',
    cursor: 'pointer',
    padding: '4px',
    display: 'flex',
    alignItems: 'center',
  },
  chatArea: {
    flex: 1,
  },
  emptyChat: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    height: '100%',
    gap: '16px',
    backgroundColor: 'var(--color-bg-card)',
    border: 'var(--border-chunky-light)',
    borderRadius: 'var(--radius-md)',
    padding: '40px',
  },
  chatBox: {
    backgroundColor: 'var(--color-bg-card)',
    border: 'var(--border-chunky-light)',
    borderRadius: 'var(--radius-md)',
    display: 'flex',
    flexDirection: 'column',
    height: '100%',
    overflow: 'hidden',
  },
  messages: {
    flex: 1,
    overflowY: 'auto',
    padding: '20px',
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
  },
  message: {
    maxWidth: '70%',
    padding: '12px 16px',
    borderRadius: 'var(--radius-md)',
    fontSize: '14px',
    lineHeight: '1.5',
  },
  inputRow: {
    display: 'flex',
    gap: '12px',
    padding: '16px',
    borderTop: 'var(--border-chunky-light)',
  },
  input: {
    flex: 1,
    backgroundColor: 'var(--color-bg-input)',
    border: 'var(--border-chunky-light)',
    borderRadius: 'var(--radius-sm)',
    padding: '12px 16px',
    color: 'var(--color-text-light)',
    fontSize: '14px',
    outline: 'none',
    fontFamily: 'var(--font-sans)',
  },
  sendButton: {
    backgroundColor: 'var(--color-accent)',
    color: 'var(--color-text-primary)',
    border: 'var(--border-chunky)',
    borderRadius: 'var(--radius-sm)',
    padding: '12px 24px',
    fontSize: '15px',
    fontWeight: 'bold',
    cursor: 'pointer',
    boxShadow: 'var(--shadow-btn)',
    fontFamily: 'var(--font-sans)',
  },
  empty: {
    color: 'var(--color-text-muted)',
    fontSize: '14px',
    textAlign: 'center',
  },
};
