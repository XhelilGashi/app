import React, { useState, useRef, useEffect } from 'react';
import { Sparkles, X, Send, Bot, User } from 'lucide-react';
import { navigate } from '../lib/router';

interface ChatMessage {
  id: string;
  text: string;
  isUser: boolean;
}

const PROMPT_TEXTS = [
  "Ask me anything 👋",
  "Më pyet çfarë të duash 👋",
  "Frag mich alles 👋",
  "Chiedimi qualsiasi cosa 👋",
  "Vraag me alles 👋",
  "Zapytaj mnie o wszystko 👋",
  "Спроси меня о чём угодно 👋"
];

export const AIChatBot: React.FC = () => {
  const [showTooltip, setShowTooltip] = useState(false);
  const [promptIndex, setPromptIndex] = useState(0);
  const [isFading, setIsFading] = useState(false);

  useEffect(() => {
    // Show tooltip after 2 seconds
    const showTimer = setTimeout(() => {
      setShowTooltip(true);
    }, 2000);

    return () => clearTimeout(showTimer);
  }, []);

  useEffect(() => {
    if (!showTooltip) return;

    const interval = setInterval(() => {
      setIsFading(true);
      
      setTimeout(() => {
        setPromptIndex((prev) => (prev + 1) % PROMPT_TEXTS.length);
        setIsFading(false);
      }, 300);
      
    }, 3000);

    return () => clearInterval(interval);
  }, [showTooltip]);

  // Don't show floating button if we are already on the AI page
  if (window.location.pathname === '/ai') {
    return null;
  }

  return (
    <>
      {showTooltip && (
        <div style={{
          position: 'fixed',
          bottom: '30px',
          right: '90px',
          background: 'white',
          color: 'black',
          padding: '8px 12px',
          borderRadius: '20px',
          boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
          zIndex: 9999,
          fontSize: '14px',
          fontWeight: 500,
          animation: 'fadeIn 0.3s ease-in-out',
          pointerEvents: 'none',
          whiteSpace: 'nowrap'
        }}>
          <span style={{ 
            display: 'inline-block',
            transition: 'opacity 0.3s ease-in-out',
            opacity: isFading ? 0 : 1 
          }}>
            {PROMPT_TEXTS[promptIndex]}
          </span>
          {/* Arrow pointing right */}
          <div style={{
            position: 'absolute',
            top: '50%',
            right: '-6px',
            transform: 'translateY(-50%)',
            width: '0',
            height: '0',
            borderTop: '6px solid transparent',
            borderBottom: '6px solid transparent',
            borderLeft: '6px solid white',
          }} />
        </div>
      )}

      <button
        onClick={() => {
          setShowTooltip(false);
          const currentPath = window.location.pathname;
          navigate(currentPath === '/ai' ? '/ai' : `/ai?from=${encodeURIComponent(currentPath)}`);
        }}
        style={{
          position: 'fixed',
          bottom: '20px',
          right: '20px',
          zIndex: 9999
        }}
        className="w-14 h-14 md:w-[60px] md:h-[60px] rounded-full text-white flex items-center justify-center border-none cursor-pointer bg-gradient-to-br from-indigo-500 to-blue-500 shadow-[0_4px_16px_rgba(99,102,241,0.4)] hover:shadow-[0_8px_32px_rgba(99,102,241,0.6)] animate-pulse-slow"
      >
        <Sparkles className="w-6 h-6 md:w-7 md:h-7 drop-shadow-md" />
      </button>
    </>
  );
};
