export interface KeyboardHandlers {
  onPlayPause: () => void;
  onReset: () => void;
  onTheme: () => void;
  onToggleMode: () => void;
  onTogglePanels: () => void;
  onSpeed: (speed: number) => void;
}

export function setupKeyboard(handlers: KeyboardHandlers): () => void {
  const handler = (e: KeyboardEvent) => {
    if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;

    switch (e.key.toLowerCase()) {
      case ' ':
        e.preventDefault();
        handlers.onPlayPause();
        break;
      case 'r':
        handlers.onReset();
        break;
      case 't':
        handlers.onTheme();
        break;
      case 'l':
        handlers.onToggleMode();
        break;
      case 'h':
        handlers.onTogglePanels();
        break;
      case '1':
        handlers.onSpeed(0.5);
        break;
      case '2':
        handlers.onSpeed(1);
        break;
      case '3':
        handlers.onSpeed(2);
        break;
    }
  };

  document.addEventListener('keydown', handler);
  return () => document.removeEventListener('keydown', handler);
}
