import React, { useState, useEffect } from 'react';
import { Cookie } from 'lucide-react';

export const CookieConsent: React.FC = () => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const consent = localStorage.getItem('cookie-consent-accepted');
    if (consent !== 'true') {
      // Small delay for smooth entry after initial load
      const timer = setTimeout(() => setIsVisible(true), 1000);
      return () => clearTimeout(timer);
    }
  }, []);

  const handleAccept = () => {
    localStorage.setItem('cookie-consent-accepted', 'true');
    setIsVisible(false);
  };

  const handleSettings = () => {
    // In a real app this would open a modal with granular cookie settings.
    // For now, we'll just dimiss it.
    setIsVisible(false);
  };

  if (!isVisible) return null;

  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 w-[calc(100%-2rem)] max-w-[26rem] animate-in slide-in-from-bottom-8 fade-in duration-500">
      <div className="bg-white/80 backdrop-blur-xl rounded-[20px] shadow-[0_8px_30px_rgb(0,0,0,0.08)] border border-white/40 p-3 sm:p-4 flex flex-col sm:flex-row items-center gap-4">
        
        <div className="flex items-center gap-3 w-full sm:w-auto flex-1">
          <div className="w-10 h-10 bg-gradient-to-br from-indigo-50 to-blue-50 rounded-full flex items-center justify-center shrink-0 border border-blue-100/50 shadow-inner">
            <Cookie className="w-5 h-5 text-indigo-500" />
          </div>
          <p className="text-[13px] font-medium text-gray-600 leading-snug pr-2">
            This app uses cookies to improve your experience.
          </p>
        </div>

        <div className="flex gap-2 w-full sm:w-auto shrink-0 justify-end sm:mt-0 mt-1">
          <button 
            onClick={handleSettings}
            className="flex-1 sm:flex-none px-4 py-2.5 sm:py-2 text-[13px] font-medium text-gray-500 hover:text-gray-800 hover:bg-gray-100/50 rounded-xl transition-colors"
          >
            Settings
          </button>
          <button 
            onClick={handleAccept}
            className="flex-1 sm:flex-none px-5 py-2.5 sm:py-2 text-[13px] font-semibold text-white bg-gray-900 hover:bg-black rounded-xl shadow-[0_2px_10px_rgba(0,0,0,0.1)] active:scale-95 transition-all"
          >
            Accept
          </button>
        </div>

      </div>
    </div>
  );
};
