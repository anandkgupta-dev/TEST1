import { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import { Send, Bot, User, Loader2 } from 'lucide-react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const ChatBot = () => {
  const [messages, setMessages] = useState([
    { role: 'assistant', content: 'Hi there! I am your AI Recruitment Assistant. I have access to your candidate database. How can I help you today?' }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMessage = { role: 'user', content: input };
    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    setInput('');
    setIsLoading(true);

    try {
      const response = await axios.post(`${API_URL}/chat`, {
        // Send history (exclude the very first greeting if it's too generic, but it's fine)
        messages: newMessages.map(m => ({ role: m.role, content: m.content }))
      });
      
      setMessages([...newMessages, { role: 'assistant', content: response.data.reply }]);
    } catch (err) {
      console.error(err);
      setMessages([...newMessages, { role: 'assistant', content: 'Sorry, I encountered an error. Please try again later.' }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="card" style={{ height: '600px', display: 'flex', flexDirection: 'column', padding: '1.5rem' }}>
      <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '1rem' }}>
        <Bot size={24} className="text-primary" />
        AI Recruitment Assistant
      </h3>
      
      <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '1rem', paddingRight: '0.5rem', marginBottom: '1rem' }}>
        {messages.map((msg, idx) => (
          <div 
            key={idx} 
            style={{ 
              display: 'flex', 
              gap: '0.75rem', 
              alignSelf: msg.role === 'user' ? 'flex-end' : 'flex-start',
              maxWidth: '85%'
            }}
          >
            {msg.role === 'assistant' && (
              <div style={{ background: 'var(--bg-surface)', borderRadius: '50%', padding: '0.5rem', height: 'fit-content' }}>
                <Bot size={18} className="text-primary" />
              </div>
            )}
            
            <div style={{ 
              background: msg.role === 'user' ? 'var(--primary)' : 'rgba(30, 41, 59, 0.8)',
              padding: '0.75rem 1rem',
              borderRadius: msg.role === 'user' ? '16px 16px 0 16px' : '16px 16px 16px 0',
              border: msg.role === 'assistant' ? '1px solid var(--border-color)' : 'none',
              boxShadow: 'var(--shadow-sm)',
              color: 'white',
              fontSize: '0.95rem',
              lineHeight: 1.5,
              whiteSpace: 'pre-wrap'
            }}>
              {msg.content}
            </div>

            {msg.role === 'user' && (
              <div style={{ background: 'var(--bg-surface-hover)', borderRadius: '50%', padding: '0.5rem', height: 'fit-content' }}>
                <User size={18} color="white" />
              </div>
            )}
          </div>
        ))}
        {isLoading && (
          <div style={{ display: 'flex', gap: '0.75rem', alignSelf: 'flex-start' }}>
             <div style={{ background: 'var(--bg-surface)', borderRadius: '50%', padding: '0.5rem', height: 'fit-content' }}>
                <Bot size={18} className="text-primary" />
              </div>
              <div style={{ 
                background: 'rgba(30, 41, 59, 0.8)',
                padding: '0.75rem 1rem',
                borderRadius: '16px 16px 16px 0',
                border: '1px solid var(--border-color)',
                display: 'flex',
                alignItems: 'center'
              }}>
                <Loader2 size={18} className="animate-spin text-primary" style={{ animation: 'spin 1s linear infinite' }} />
                <style>{`@keyframes spin { 100% { transform: rotate(360deg); } }`}</style>
              </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <form onSubmit={handleSend} style={{ display: 'flex', gap: '0.5rem' }}>
        <input 
          type="text" 
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask me about candidates..."
          className="form-input"
          style={{ flex: 1, marginBottom: 0 }}
          disabled={isLoading}
        />
        <button type="submit" className="btn btn-primary" style={{ width: 'auto', padding: '0.75rem 1rem' }} disabled={isLoading || !input.trim()}>
          <Send size={18} />
        </button>
      </form>
    </div>
  );
};

export default ChatBot;
