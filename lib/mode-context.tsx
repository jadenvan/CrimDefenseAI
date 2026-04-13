'use client';
import React, { createContext, useContext, useEffect, useState } from 'react';

interface ModeContextType {
  isExampleMode: boolean;
  apiKey: string | null;
  setApiKey: (key: string | null) => void;
}

const ModeContext = createContext<ModeContextType>({
  isExampleMode: true,
  apiKey: null,
  setApiKey: () => {},
});

export function ModeProvider({ children }: { children: React.ReactNode }) {
  const [apiKey, setApiKeyState] = useState<string | null>(null);

  useEffect(() => {
    const stored = localStorage.getItem('anthropic_api_key');
    if (stored) setApiKeyState(stored);
  }, []);

  const setApiKey = (key: string | null) => {
    if (key) {
      localStorage.setItem('anthropic_api_key', key);
    } else {
      localStorage.removeItem('anthropic_api_key');
    }
    setApiKeyState(key);
  };

  return (
    <ModeContext.Provider value={{ isExampleMode: !apiKey, apiKey, setApiKey }}>
      {children}
    </ModeContext.Provider>
  );
}

export const useMode = () => useContext(ModeContext);
