'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

export const useAntiCheat = (onAutoSubmit: () => void) => {
  const [violations, setViolations] = useState(0);

  useEffect(() => {
    // 1. Detect Tab Switching / Minimizing / Screen Off
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        registerViolation('TAB_SWITCH', 'User switched tabs, minimized window, or screen turned off');
      }
    };

    const handleWindowBlur = () => {
      registerViolation('WINDOW_BLUR', 'Window lost focus');
    };

    // 2. Detect Fullscreen Exit
    const handleFullscreenChange = () => {
      if (!document.fullscreenElement) {
        registerViolation('FULLSCREEN_EXIT', 'User exited fullscreen mode');
      }
    };

    // 3. Block Right Click
    const handleContextMenu = (e: MouseEvent) => {
      e.preventDefault();
      registerViolation('RIGHT_CLICK', 'User attempted to right click');
    };

    // 4. Detect Text Selection
    const handleSelectionChange = () => {
      const selection = window.getSelection();
      if (selection && selection.toString().length > 0) {
        registerViolation('TEXT_SELECTION', 'User attempted to select text');
        selection.removeAllRanges(); // Clear the selection
      }
    };

    // 5. Block Keyboard Shortcuts (DevTools, Copy, Paste, Alt+Tab)
    const handleKeyDown = (e: KeyboardEvent) => {
      // F12 or Ctrl+Shift+I (DevTools)
      if (e.key === 'F12' || (e.ctrlKey && e.shiftKey && e.key === 'I')) {
        e.preventDefault();
        registerViolation('DEVTOOLS', 'User attempted to open Developer Tools');
      }
      
      // Ctrl+C, Ctrl+V, Ctrl+U
      if (e.ctrlKey && (e.key === 'c' || e.key === 'v' || e.key === 'u')) {
        e.preventDefault();
        registerViolation('KEYBOARD_SHORTCUT', 'User attempted to use a restricted keyboard shortcut');
      }
    };

    // 6. Block Copy and Paste events directly
    const handleCopyPaste = (e: ClipboardEvent) => {
      e.preventDefault();
      registerViolation('COPY_PASTE', 'User attempted to copy or paste');
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('blur', handleWindowBlur);
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    document.addEventListener('contextmenu', handleContextMenu);
    document.addEventListener('selectionchange', handleSelectionChange);
    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('copy', handleCopyPaste);
    document.addEventListener('paste', handleCopyPaste);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('blur', handleWindowBlur);
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      document.removeEventListener('contextmenu', handleContextMenu);
      document.removeEventListener('selectionchange', handleSelectionChange);
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('copy', handleCopyPaste);
      document.removeEventListener('paste', handleCopyPaste);
    };
  }, [violations]);

  const registerViolation = (type: string, description: string) => {
    console.warn(`Violation detected: ${type}`);
    const newViolations = violations + 1;
    setViolations(newViolations);
    
    // Play beep sound
    try {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioContextClass) {
        const audioCtx = new AudioContextClass();
        const oscillator = audioCtx.createOscillator();
        const gainNode = audioCtx.createGain();

        oscillator.connect(gainNode);
        gainNode.connect(audioCtx.destination);

        oscillator.type = 'square';
        oscillator.frequency.value = 800; // Harsh warning frequency
        gainNode.gain.setValueAtTime(0.2, audioCtx.currentTime); // Volume control
        
        oscillator.start();
        oscillator.stop(audioCtx.currentTime + 0.5); // 0.5 second beep
      }
    } catch (e) {
      console.error('Audio beep failed', e);
    }
    
    // Any violation immediately submits the exam
    if (newViolations === 1) {
      // Small delay to allow the beep to start playing before alert blocks the thread
      setTimeout(() => {
        alert(`VIOLATION DETECTED: ${description}.\nYour exam has been automatically submitted.`);
        onAutoSubmit();
      }, 100);
    }
  };

  const enterFullscreen = () => {
    const elem = document.documentElement;
    if (elem.requestFullscreen) {
      elem.requestFullscreen().catch(err => {
        console.error(`Error attempting to enable fullscreen: ${err.message}`);
      });
    }
  };

  return { violations, enterFullscreen };
};
