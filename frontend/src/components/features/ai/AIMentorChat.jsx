import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import aiService from '@/services/aiService';
import useAuthStore from '@/stores/authStore';
import Button from '@/components/common/Button';

function MarkdownRenderer({ content }) {
  const lines = content.split('\n');
  return (
    <div style={{ lineHeight: 1.7, fontSize: '0.875rem' }}>
      {lines.map((line, i) => {
        if (line.startsWith('## ')) return <h3 key={i} style={{ color: 'var(--color-text-hi)', fontSize: '0.9rem', fontWeight: 700, margin: '0.75rem 0 0.3rem' }}>{line.slice(3)}</h3>;
        if (line.startsWith('### ')) return <h4 key={i} style={{ color: 'var(--color-cyan)', fontSize: '0.85rem', fontWeight: 600, margin: '0.5rem 0 0.2rem' }}>{line.slice(4)}</h4>;
        if (line.startsWith('- ') || line.startsWith('* ')) return <li key={i} style={{ marginLeft: '1.2rem', marginBottom: '0.15rem' }}>{line.slice(2)}</li>;
        if (line.startsWith('**') && line.endsWith('**')) return <strong key={i} style={{ color: 'var(--color-text-hi)' }}>{line.slice(2, -2)}</strong>;
        if (line.trim() === '') return <br key={i} />;
        return <p key={i} style={{ margin: '0.15rem 0' }}>{line}</p>;
      })}
    </div>
  );
}

const SUGGESTIONS = [
  'What tech stack should I use for this project?',
  'How can I improve the architecture?',
  'What are the main risks I should address?',
  'How should I approach testing for this project?',
];

export default function AIMentorChat({ slug }) {
  const [messages, setMessages] = useState([
    { role: 'ai', content: "Hi! I'm your AI technical mentor powered by Gemini. Ask me anything about your project, architecture, or tech decisions!" }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const { isAuthenticated } = useAuthStore();
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (question = input) => {
    if (!question.trim() || !isAuthenticated || isLoading) return;

    const userMessage = { role: 'user', content: question.trim() };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const res = await aiService.askMentor(question.trim(), slug);
      setMessages(prev => [...prev, { role: 'ai', content: res.data.answer }]);
    } catch (err) {
      setMessages(prev => [...prev, { role: 'ai', content: '⚠️ Failed to get a response. Please try again.' }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <>
      {/* Floating Toggle Button */}
      <motion.button
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setIsOpen(!isOpen)}
        style={{
          position: 'fixed',
          bottom: '2rem',
          right: '2rem',
          width: '52px',
          height: '52px',
          borderRadius: '50%',
          background: 'linear-gradient(135deg, var(--color-cyan) 0%, #5B4FD9 100%)',
          border: 'none',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '1.4rem',
          boxShadow: '0 4px 20px rgba(34, 211, 238, 0.5)',
          zIndex: 200,
        }}
        aria-label="AI Mentor Chat"
      >
        {isOpen ? '✕' : '✦'}
      </motion.button>

      {/* Chat Window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            style={{
              position: 'fixed',
              bottom: '6rem',
              right: '2rem',
              width: '380px',
              maxHeight: '520px',
              background: 'var(--color-ink-900)',
              border: '1px solid rgba(34, 211, 238, 0.3)',
              borderRadius: 'var(--radius-lg)',
              display: 'flex',
              flexDirection: 'column',
              boxShadow: '0 16px 48px rgba(0, 0, 0, 0.5)',
              zIndex: 199,
              overflow: 'hidden',
            }}
          >
            {/* Chat Header */}
            <div style={{
              padding: '0.85rem 1.1rem',
              borderBottom: '1px solid var(--color-border-default)',
              background: 'linear-gradient(135deg, rgba(34, 211, 238, 0.1) 0%, transparent 100%)',
              display: 'flex',
              alignItems: 'center',
              gap: '0.6rem',
            }}>
              <span style={{ fontSize: '1.1rem' }}>✦</span>
              <div>
                <div style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--color-text-hi)' }}>AI Mentor</div>
                <div style={{ fontSize: '0.7rem', color: 'var(--color-text-low)' }}>Powered by Gemini 1.5 Flash</div>
              </div>
            </div>

            {/* Messages */}
            <div style={{ flex: 1, overflowY: 'auto', padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              {messages.map((msg, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  style={{
                    display: 'flex',
                    justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start',
                  }}
                >
                  <div style={{
                    maxWidth: '85%',
                    padding: '0.6rem 0.85rem',
                    borderRadius: msg.role === 'user' ? '12px 12px 2px 12px' : '12px 12px 12px 2px',
                    background: msg.role === 'user'
                      ? 'linear-gradient(135deg, var(--color-cyan) 0%, #5B4FD9 100%)'
                      : 'var(--color-ink-800)',
                    color: msg.role === 'user' ? 'white' : 'var(--color-text-mid)',
                    fontSize: '0.85rem',
                    border: msg.role === 'ai' ? '1px solid var(--color-border-default)' : 'none',
                  }}>
                    {msg.role === 'ai' ? <MarkdownRenderer content={msg.content} /> : msg.content}
                  </div>
                </motion.div>
              ))}

              {isLoading && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  style={{ display: 'flex', justifyContent: 'flex-start' }}
                >
                  <div style={{
                    padding: '0.6rem 1rem',
                    background: 'var(--color-ink-800)',
                    borderRadius: '12px 12px 12px 2px',
                    border: '1px solid var(--color-border-default)',
                    display: 'flex',
                    gap: '4px',
                    alignItems: 'center',
                  }}>
                    {[0, 1, 2].map(dot => (
                      <motion.div
                        key={dot}
                        animate={{ y: [0, -4, 0] }}
                        transition={{ duration: 0.6, repeat: Infinity, delay: dot * 0.15 }}
                        style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--color-cyan)' }}
                      />
                    ))}
                  </div>
                </motion.div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Suggestions — show only at start */}
            {messages.length === 1 && !isLoading && (
              <div style={{ padding: '0 1rem 0.75rem', display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                {SUGGESTIONS.map((s) => (
                  <button
                    key={s}
                    onClick={() => handleSend(s)}
                    style={{
                      textAlign: 'left',
                      background: 'var(--color-ink-800)',
                      border: '1px solid var(--color-border-default)',
                      borderRadius: 'var(--radius-md)',
                      padding: '0.4rem 0.75rem',
                      fontSize: '0.78rem',
                      color: 'var(--color-text-mid)',
                      cursor: 'pointer',
                      transition: 'all 0.15s',
                    }}
                  >
                    {s}
                  </button>
                ))}
              </div>
            )}

            {/* Input */}
            <div style={{
              padding: '0.75rem 1rem',
              borderTop: '1px solid var(--color-border-default)',
              display: 'flex',
              gap: '0.5rem',
              alignItems: 'flex-end',
            }}>
              {isAuthenticated ? (
                <>
                  <textarea
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="Ask a technical question..."
                    rows={1}
                    style={{
                      flex: 1,
                      resize: 'none',
                      background: 'var(--color-ink-800)',
                      border: '1px solid var(--color-border-default)',
                      borderRadius: 'var(--radius-md)',
                      color: 'var(--color-text-hi)',
                      fontSize: '0.85rem',
                      padding: '0.5rem 0.75rem',
                      outline: 'none',
                      fontFamily: 'var(--font-body)',
                    }}
                  />
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => handleSend()}
                    disabled={!input.trim() || isLoading}
                  >
                    ↑
                  </Button>
                </>
              ) : (
                <p style={{ color: 'var(--color-text-low)', fontSize: '0.8rem', textAlign: 'center', flex: 1 }}>
                  Please log in to chat with AI Mentor
                </p>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
