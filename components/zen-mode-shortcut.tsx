'use client';

import { useEffect } from 'react';
import { usePipeline } from './pipeline-provider';

export function ZenModeShortcut() {
  const { zenMode, setZenMode } = usePipeline();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Toggle Zen Mode on Alt+Z
      if (e.altKey && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        setZenMode(!zenMode);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [zenMode, setZenMode]);

  return null;
}
