'use client';

import { useTheme } from 'next-themes';
import { useSyncExternalStore } from 'react';
import { Moon, Sun, Monitor } from 'lucide-react';
import { Button } from '@/components/ui/button';

const subscribeToMount = () => () => {};
const clientMounted = () => true;
const serverMounted = () => false;

export function ThemeToggle() {
  const mounted = useSyncExternalStore(subscribeToMount, clientMounted, serverMounted);
  const { theme, setTheme } = useTheme();

  if (!mounted) {
    return (
      <Button variant="ghost" size="icon" disabled>
        <Sun />
      </Button>
    );
  }

  const cycleTheme = () => {
    if (theme === 'light') {
      setTheme('dark');
    } else if (theme === 'dark') {
      setTheme('system');
    } else {
      setTheme('light');
    }
  };

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={cycleTheme}
      title={`Current theme: ${theme}`}
    >
      {theme === 'dark' ? (
        <Moon />
      ) : theme === 'light' ? (
        <Sun />
      ) : (
        <Monitor />
      )}
      <span className="sr-only">Toggle theme</span>
    </Button>
  );
}
