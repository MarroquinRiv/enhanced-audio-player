/**
 * Demo Page for Enhanced Audio Player
 * 
 * This page showcases the EnhancedAudioPlayer component
 * with a sample audio file and lists all available keyboard shortcuts.
 */

import EnhancedAudioPlayer from "@/components/EnhancedAudioPlayer";

// Keyboard shortcuts data for the info section
const KEYBOARD_SHORTCUTS = [
  { key: "Space", action: "Play / Pause" },
  { key: "Left Arrow", action: "Skip back 15 seconds" },
  { key: "Right Arrow", action: "Skip forward 15 seconds" },
  { key: "Up Arrow", action: "Increase volume" },
  { key: "Down Arrow", action: "Decrease volume" },
  { key: "M", action: "Mute / Unmute" },
];

export default function Home() {
  return (
    <div className="min-h-screen bg-background">
      {/* Main content container */}
      <main className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
        {/* Header section */}
        <header className="mb-12 text-center">
          <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Enhanced Audio Player Demo
          </h1>
          <p className="mt-3 text-lg text-muted-foreground">
            A better audio experience for blog readers
          </p>
        </header>

        {/* Audio player section */}
        <section className="mb-12" aria-labelledby="player-heading">
          <h2 id="player-heading" className="sr-only">
            Audio Player
          </h2>
          
          <EnhancedAudioPlayer
            src="/sample-audio.wav"
            title="Sample Audio File"
          />

          {/* Usage hint */}
          <p className="mt-4 text-center text-sm text-muted-foreground">
            Try the controls above or use keyboard shortcuts below
          </p>
        </section>

        {/* Keyboard shortcuts section */}
        <section 
          className="rounded-lg border bg-card p-6 shadow-sm"
          aria-labelledby="shortcuts-heading"
        >
          <h2 
            id="shortcuts-heading" 
            className="mb-4 text-lg font-semibold text-card-foreground"
          >
            Keyboard Shortcuts
          </h2>
          
          <div className="grid gap-3 sm:grid-cols-2">
            {KEYBOARD_SHORTCUTS.map(({ key, action }) => (
              <div 
                key={key} 
                className="flex items-center justify-between gap-4 rounded-md bg-muted/50 px-3 py-2"
              >
                <span className="text-sm text-muted-foreground">{action}</span>
                <kbd className="inline-flex min-w-[80px] items-center justify-center rounded border bg-background px-2 py-1 font-mono text-xs font-medium text-foreground">
                  {key}
                </kbd>
              </div>
            ))}
          </div>
        </section>

        {/* Features section */}
        <section className="mt-12" aria-labelledby="features-heading">
          <h2 
            id="features-heading" 
            className="mb-4 text-lg font-semibold text-foreground"
          >
            Features
          </h2>
          
          <ul className="grid gap-2 text-sm text-muted-foreground sm:grid-cols-2">
            <li className="flex items-start gap-2">
              <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-primary" />
              Play/pause with visual feedback
            </li>
            <li className="flex items-start gap-2">
              <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-primary" />
              Seekable progress bar
            </li>
            <li className="flex items-start gap-2">
              <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-primary" />
              Playback speed control (0.5x - 2x)
            </li>
            <li className="flex items-start gap-2">
              <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-primary" />
              Skip forward/backward 15 seconds
            </li>
            <li className="flex items-start gap-2">
              <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-primary" />
              Volume control with mute toggle
            </li>
            <li className="flex items-start gap-2">
              <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-primary" />
              Keyboard shortcuts
            </li>
            <li className="flex items-start gap-2">
              <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-primary" />
              Remembers your position
            </li>
            <li className="flex items-start gap-2">
              <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-primary" />
              Saves volume and speed preferences
            </li>
          </ul>
        </section>

        {/* Footer */}
        <footer className="mt-16 border-t pt-8 text-center text-sm text-muted-foreground">
          <p>
            Built with Next.js, Tailwind CSS, and shadcn/ui
          </p>
          <p className="mt-1">
            Enhanced Audio Player for Cerebralab
          </p>
        </footer>
      </main>
    </div>
  );
}
