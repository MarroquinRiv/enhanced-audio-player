# Enhanced Audio Player for Cerebralab

A prototype enhancement for the audio reading experience on minimalist blogs. This component provides a modern, accessible audio player with features that make listening to blog content a pleasure.

## What is this?

This is a demo project showcasing an enhanced audio player component built with React. The goal was to create something that feels like "better default browser controls" rather than a full-featured music player. It's designed to integrate seamlessly into a minimalist blog aesthetic while providing the features readers actually need.

## Features

### Core Playback Controls
- **Play/Pause** - Clean, obvious toggle with visual feedback
- **Progress Bar** - Seekable timeline that updates in real-time
- **Time Display** - Current position and total duration in MM:SS format

### Speed Controls
Playback speed options for different reading preferences:
- 0.5x (slow, for complex content)
- 1x (normal)
- 1.25x, 1.5x, 1.75x (faster listening)
- 2x (speed readers)

### Skip Controls
- **Skip Back 15s** - Great for re-listening to a section
- **Skip Forward 15s** - Skip intros or jump ahead

### Volume
- **Volume Slider** - Smooth, responsive control
- **Mute Toggle** - Quick mute without losing your volume setting

### Keyboard Shortcuts
Because power users love their keyboards:

| Key | Action |
|-----|--------|
| Space | Play / Pause |
| Left Arrow | Skip back 15 seconds |
| Right Arrow | Skip forward 15 seconds |
| Up Arrow | Increase volume |
| Down Arrow | Decrease volume |
| M | Mute / Unmute |

### Smart Persistence
The player remembers your preferences using localStorage:
- **Playback Position** - Resume exactly where you left off
- **Volume Level** - Your preferred volume is saved
- **Playback Speed** - Speed preference persists across sessions

Each audio file tracks its own position, so you can switch between articles without losing your place.

### Visual Polish
- Loading state while audio loads
- Error handling with user-friendly messages
- Simple waveform visualization when playing
- Tooltips on hover for all controls
- Smooth transitions and hover states

## Running Locally

```bash
# Clone the repository
git clone <repository-url>
cd enhanced-audio-player

# Install dependencies
npm install

# Start the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to see the demo.

## Integration Guide

### 1. Copy the Component

Copy `src/components/EnhancedAudioPlayer.jsx` to your project's components folder.

### 2. Install Dependencies

Make sure you have these dependencies:

```bash
npm install lucide-react @radix-ui/react-slider @radix-ui/react-tooltip @radix-ui/react-dropdown-menu
```

Or if you're using shadcn/ui:

```bash
npx shadcn@latest add button slider tooltip dropdown-menu
```

### 3. Add the Waveform Animation

Add this CSS to your global styles:

```css
@keyframes waveform {
  0%, 100% {
    height: 4px;
  }
  50% {
    height: 16px;
  }
}

.animate-waveform {
  animation: waveform 0.5s ease-in-out infinite;
}
```

### 4. Use the Component

```jsx
import EnhancedAudioPlayer from "@/components/EnhancedAudioPlayer";

export default function BlogPost() {
  return (
    <article>
      <h1>My Blog Post</h1>
      
      <EnhancedAudioPlayer 
        src="/audio/my-blog-post.mp3"
        title="Listen to this article"
      />
      
      <p>Article content...</p>
    </article>
  );
}
```

### Props

| Prop | Type | Required | Description |
|------|------|----------|-------------|
| `src` | string | Yes | URL of the audio file |
| `title` | string | No | Optional title displayed above the player |
| `className` | string | No | Additional CSS classes for customization |

## Technical Stack

- **[Next.js 16](https://nextjs.org/)** - React framework with App Router
- **[React 19](https://react.dev/)** - UI library
- **[Tailwind CSS 4](https://tailwindcss.com/)** - Utility-first CSS
- **[shadcn/ui](https://ui.shadcn.com/)** - Accessible component primitives
- **[Lucide React](https://lucide.dev/)** - Clean, consistent icons
- **[Radix UI](https://www.radix-ui.com/)** - Unstyled, accessible components

## Future Improvements

Some ideas for taking this further:

1. **Transcript Integration** - Sync text highlighting with audio playback
2. **Chapter Markers** - Jump to specific sections of longer content
3. **Offline Support** - Service worker for offline playback
4. **Analytics** - Track listening completion rates
5. **Queue System** - Save articles to listen later
6. **Mini Player** - Floating player that persists during navigation
7. **Audio Visualization** - Real waveform based on audio analysis
8. **Accessibility Audit** - Full WCAG 2.1 AA compliance review
9. **Mobile Gestures** - Swipe controls for mobile users
10. **Share Timestamp** - Link to specific moments in the audio

## Notes

This is a prototype/demo project, not production code. It demonstrates the concept and core functionality. For production use, you'd want to add:

- Comprehensive error handling
- Unit and integration tests
- Performance optimization for very long audio files
- Analytics integration
- A/B testing for UI variations

---

Built with care for Cerebralab.

