"use client";

/**
 * EnhancedAudioPlayer.jsx
 * 
 * A feature-rich audio player component for blog/article audio content.
 * Built with React hooks, Tailwind CSS, and shadcn components.
 * 
 * Features:
 * - Play/pause with visual feedback
 * - Seekable progress bar
 * - Playback speed controls (0.5x - 2x)
 * - Skip forward/backward 15 seconds
 * - Volume control with mute toggle
 * - Keyboard shortcuts for accessibility
 * - localStorage persistence for position, volume, and speed
 * - Loading and error states
 * - Simple waveform visualization
 * 
 * @author Cerebralab
 * @version 1.0.0
 */

import React, { useState, useEffect, useRef, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  Loader2,
  AlertCircle,
} from "lucide-react";

// ============================================================================
// CONSTANTS
// ============================================================================

// Available playback speed options
const PLAYBACK_SPEEDS = [0.5, 1, 1.25, 1.5, 1.75, 2];

// Skip duration in seconds
const SKIP_DURATION = 15;

// Volume adjustment step for keyboard controls
const VOLUME_STEP = 0.1;

// localStorage key prefix - uses audio URL hash to support multiple audio files
const STORAGE_KEY_PREFIX = "enhanced-audio-player";

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

/**
 * Formats seconds into MM:SS format
 * @param {number} seconds - Time in seconds
 * @returns {string} Formatted time string
 */
function formatTime(seconds) {
  if (!seconds || isNaN(seconds)) return "00:00";
  
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  
  return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
}

/**
 * Creates a unique storage key based on the audio URL
 * This allows different audio files to maintain separate preferences
 * @param {string} audioUrl - The audio file URL
 * @param {string} key - The preference key (position, volume, speed)
 * @returns {string} The full storage key
 */
function getStorageKey(audioUrl, key) {
  // Create a simple hash from the URL for uniqueness
  const urlHash = audioUrl
    .split("")
    .reduce((acc, char) => ((acc << 5) - acc + char.charCodeAt(0)) | 0, 0)
    .toString(36);
  
  return `${STORAGE_KEY_PREFIX}-${urlHash}-${key}`;
}

/**
 * Safely get a value from localStorage
 * @param {string} key - Storage key
 * @param {*} defaultValue - Default value if key doesn't exist
 * @returns {*} The stored value or default
 */
function getFromStorage(key, defaultValue) {
  if (typeof window === "undefined") return defaultValue;
  
  try {
    const stored = localStorage.getItem(key);
    return stored !== null ? JSON.parse(stored) : defaultValue;
  } catch {
    return defaultValue;
  }
}

/**
 * Safely set a value in localStorage
 * @param {string} key - Storage key
 * @param {*} value - Value to store
 */
function setToStorage(key, value) {
  if (typeof window === "undefined") return;
  
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Silently fail if localStorage is full or unavailable
  }
}

// ============================================================================
// WAVEFORM VISUALIZATION COMPONENT
// ============================================================================

/**
 * Simple animated waveform bars that respond to playback state
 * Creates a visual indicator that the audio is playing
 */
function WaveformBars({ isPlaying, barCount = 5 }) {
  return (
    <div className="flex items-center gap-0.5 h-4" aria-hidden="true">
      {Array.from({ length: barCount }).map((_, index) => (
        <div
          key={index}
          className={cn(
            "w-0.5 bg-current rounded-full transition-all duration-150",
            isPlaying ? "animate-waveform" : "h-1"
          )}
          style={{
            // Stagger the animation delay for each bar
            animationDelay: isPlaying ? `${index * 0.1}s` : "0s",
            // Vary the height when playing
            height: isPlaying ? undefined : "4px",
          }}
        />
      ))}
    </div>
  );
}

// ============================================================================
// MAIN COMPONENT
// ============================================================================

/**
 * EnhancedAudioPlayer Component
 * 
 * A fully-featured audio player with modern UX patterns.
 * 
 * @param {Object} props
 * @param {string} props.src - URL of the audio file to play
 * @param {string} [props.title] - Optional title to display
 * @param {string} [props.className] - Additional CSS classes
 */
export default function EnhancedAudioPlayer({ src, title, className }) {
  // -------------------------------------------------------------------------
  // REFS
  // -------------------------------------------------------------------------
  
  // Reference to the HTML5 audio element
  const audioRef = useRef(null);
  
  // Reference to the player container for keyboard event handling
  const containerRef = useRef(null);
  
  // Track if we've loaded saved position (prevents overwriting on re-renders)
  const hasLoadedSavedPosition = useRef(false);

  // -------------------------------------------------------------------------
  // STATE
  // -------------------------------------------------------------------------
  
  // Playback state
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  
  // Playback speed (default: 1x)
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  
  // Volume state (0-1 range)
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [previousVolume, setPreviousVolume] = useState(1);
  
  // Loading and error states
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  // -------------------------------------------------------------------------
  // STORAGE KEYS (memoized to prevent recreation on every render)
  // FIX: Using useMemo to prevent storageKeys from changing on every render
  // -------------------------------------------------------------------------
  
  const storageKeys = React.useMemo(() => ({
    position: getStorageKey(src, "position"),
    volume: getStorageKey(src, "volume"),
    speed: getStorageKey(src, "speed"),
  }), [src]);

  // -------------------------------------------------------------------------
  // AUDIO ELEMENT SETUP WITH PROPER EVENT HANDLING
  // FIX: Using useEffect to attach event listeners directly to the audio element
  // This ensures we catch events even if they fire before React's synthetic events
  // -------------------------------------------------------------------------
  
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) {
      console.log("[AudioPlayer] No audio element found");
      return;
    }

    console.log("[AudioPlayer] Setting up audio element for:", src);

    /**
     * FIX: Handle when audio can play through without buffering
     * This is more reliable than loadedmetadata for determining ready state
     */
    const handleCanPlay = () => {
      console.log("[AudioPlayer] canplay event fired - audio is ready to play");
      setIsLoading(false);
      setDuration(audio.duration);
      console.log("[AudioPlayer] Duration:", audio.duration);
    };

    /**
     * Handle when metadata is loaded (duration, dimensions, etc.)
     */
    const handleLoadedMetadata = () => {
      console.log("[AudioPlayer] loadedmetadata event fired");
      console.log("[AudioPlayer] Duration from metadata:", audio.duration);
      setDuration(audio.duration);
      
      // Restore saved position (only once)
      if (!hasLoadedSavedPosition.current) {
        const savedPosition = getFromStorage(storageKeys.position, 0);
        console.log("[AudioPlayer] Saved position:", savedPosition);
        
        // Only restore if position is valid and not at the very end
        if (savedPosition > 0 && savedPosition < audio.duration - 1) {
          audio.currentTime = savedPosition;
          setCurrentTime(savedPosition);
          console.log("[AudioPlayer] Restored position to:", savedPosition);
        }
        
        hasLoadedSavedPosition.current = true;
      }
    };

    /**
     * Handle when enough data is loaded to start playing
     */
    const handleLoadedData = () => {
      console.log("[AudioPlayer] loadeddata event fired");
      // FIX: Set loading to false here as well, as a fallback
      setIsLoading(false);
    };

    /**
     * Handle audio loading errors with detailed information
     */
    const handleError = (e) => {
      console.error("[AudioPlayer] Error loading audio:", e);
      console.error("[AudioPlayer] Audio error code:", audio.error?.code);
      console.error("[AudioPlayer] Audio error message:", audio.error?.message);
      console.error("[AudioPlayer] Audio src:", audio.src);
      console.error("[AudioPlayer] Audio networkState:", audio.networkState);
      console.error("[AudioPlayer] Audio readyState:", audio.readyState);
      
      setIsLoading(false);
      
      // Provide more specific error messages based on error code
      let errorMessage = "Unable to load audio. ";
      if (audio.error) {
        switch (audio.error.code) {
          case MediaError.MEDIA_ERR_ABORTED:
            errorMessage += "Playback was aborted.";
            break;
          case MediaError.MEDIA_ERR_NETWORK:
            errorMessage += "A network error occurred.";
            break;
          case MediaError.MEDIA_ERR_DECODE:
            errorMessage += "The audio file is corrupted or unsupported.";
            break;
          case MediaError.MEDIA_ERR_SRC_NOT_SUPPORTED:
            errorMessage += "The audio format is not supported.";
            break;
          default:
            errorMessage += "Please check the file and try again.";
        }
      }
      
      setError(errorMessage);
    };

    /**
     * Handle when audio finishes playing
     */
    const handleEnded = () => {
      console.log("[AudioPlayer] Audio ended");
      setIsPlaying(false);
      setToStorage(storageKeys.position, 0);
    };

    /**
     * Handle time updates during playback
     */
    const handleTimeUpdate = () => {
      setCurrentTime(audio.currentTime);
      setToStorage(storageKeys.position, audio.currentTime);
    };

    /**
     * Handle play event
     */
    const handlePlay = () => {
      console.log("[AudioPlayer] Play event fired");
      setIsPlaying(true);
    };

    /**
     * Handle pause event
     */
    const handlePause = () => {
      console.log("[AudioPlayer] Pause event fired");
      setIsPlaying(false);
    };

    // FIX: Attach all event listeners
    audio.addEventListener("canplay", handleCanPlay);
    audio.addEventListener("loadedmetadata", handleLoadedMetadata);
    audio.addEventListener("loadeddata", handleLoadedData);
    audio.addEventListener("error", handleError);
    audio.addEventListener("ended", handleEnded);
    audio.addEventListener("timeupdate", handleTimeUpdate);
    audio.addEventListener("play", handlePlay);
    audio.addEventListener("pause", handlePause);

    // FIX: Check if audio is already loaded (can happen with cached audio)
    // readyState 2+ means we have enough data to play
    if (audio.readyState >= 2) {
      console.log("[AudioPlayer] Audio already loaded (readyState:", audio.readyState, ")");
      setIsLoading(false);
      setDuration(audio.duration);
    }

    // FIX: Also check if audio is already in a playable state
    if (audio.readyState >= 3) {
      console.log("[AudioPlayer] Audio ready to play through");
      setIsLoading(false);
    }

    // Load saved preferences
    const savedVolume = getFromStorage(storageKeys.volume, 1);
    const savedSpeed = getFromStorage(storageKeys.speed, 1);
    
    audio.volume = savedVolume;
    audio.playbackRate = savedSpeed;
    
    setVolume(savedVolume);
    setPlaybackSpeed(savedSpeed);
    
    console.log("[AudioPlayer] Applied saved preferences - volume:", savedVolume, "speed:", savedSpeed);

    // Cleanup function
    return () => {
      console.log("[AudioPlayer] Cleaning up event listeners");
      audio.removeEventListener("canplay", handleCanPlay);
      audio.removeEventListener("loadedmetadata", handleLoadedMetadata);
      audio.removeEventListener("loadeddata", handleLoadedData);
      audio.removeEventListener("error", handleError);
      audio.removeEventListener("ended", handleEnded);
      audio.removeEventListener("timeupdate", handleTimeUpdate);
      audio.removeEventListener("play", handlePlay);
      audio.removeEventListener("pause", handlePause);
    };
  }, [src, storageKeys]);

  // -------------------------------------------------------------------------
  // PLAYBACK CONTROLS
  // -------------------------------------------------------------------------
  
  /**
   * Toggle play/pause state
   */
  const togglePlayPause = useCallback(() => {
    const audio = audioRef.current;
    if (!audio || isLoading || error) return;
    
    if (isPlaying) {
      audio.pause();
    } else {
      audio.play().catch(() => {
        // Handle autoplay restrictions gracefully
        setError("Unable to play audio. Please try again.");
      });
    }
    
    setIsPlaying(!isPlaying);
  }, [isPlaying, isLoading, error]);

  /**
   * Skip forward by SKIP_DURATION seconds
   */
  const skipForward = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    
    const newTime = Math.min(audio.currentTime + SKIP_DURATION, duration);
    audio.currentTime = newTime;
    setCurrentTime(newTime);
  }, [duration]);

  /**
   * Skip backward by SKIP_DURATION seconds
   */
  const skipBackward = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    
    const newTime = Math.max(audio.currentTime - SKIP_DURATION, 0);
    audio.currentTime = newTime;
    setCurrentTime(newTime);
  }, []);

  /**
   * Seek to a specific position
   * @param {number[]} value - Slider value array
   */
  const handleSeek = useCallback((value) => {
    const audio = audioRef.current;
    if (!audio) return;
    
    const newTime = value[0];
    audio.currentTime = newTime;
    setCurrentTime(newTime);
  }, []);

  /**
   * Change playback speed
   * @param {number} speed - New playback speed
   */
  const handleSpeedChange = useCallback((speed) => {
    const audio = audioRef.current;
    if (!audio) return;
    
    audio.playbackRate = speed;
    setPlaybackSpeed(speed);
    setToStorage(storageKeys.speed, speed);
  }, [storageKeys.speed]);

  // -------------------------------------------------------------------------
  // VOLUME CONTROLS
  // -------------------------------------------------------------------------
  
  /**
   * Change volume level
   * @param {number[]} value - Slider value array
   */
  const handleVolumeChange = useCallback((value) => {
    const audio = audioRef.current;
    if (!audio) return;
    
    const newVolume = value[0];
    audio.volume = newVolume;
    setVolume(newVolume);
    setIsMuted(newVolume === 0);
    setToStorage(storageKeys.volume, newVolume);
    
    // Remember last non-zero volume for unmute
    if (newVolume > 0) {
      setPreviousVolume(newVolume);
    }
  }, [storageKeys.volume]);

  /**
   * Toggle mute state
   */
  const toggleMute = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    
    if (isMuted) {
      // Unmute: restore previous volume
      audio.volume = previousVolume;
      setVolume(previousVolume);
      setIsMuted(false);
      setToStorage(storageKeys.volume, previousVolume);
    } else {
      // Mute: save current volume and set to 0
      setPreviousVolume(volume);
      audio.volume = 0;
      setVolume(0);
      setIsMuted(true);
      setToStorage(storageKeys.volume, 0);
    }
  }, [isMuted, previousVolume, volume, storageKeys.volume]);

  /**
   * Increase volume by VOLUME_STEP
   */
  const increaseVolume = useCallback(() => {
    const newVolume = Math.min(volume + VOLUME_STEP, 1);
    handleVolumeChange([newVolume]);
  }, [volume, handleVolumeChange]);

  /**
   * Decrease volume by VOLUME_STEP
   */
  const decreaseVolume = useCallback(() => {
    const newVolume = Math.max(volume - VOLUME_STEP, 0);
    handleVolumeChange([newVolume]);
  }, [volume, handleVolumeChange]);

  // -------------------------------------------------------------------------
  // KEYBOARD SHORTCUTS
  // -------------------------------------------------------------------------
  
  useEffect(() => {
    /**
     * Handle keyboard shortcuts
     * @param {KeyboardEvent} event
     */
    const handleKeyDown = (event) => {
      // Don't capture if user is typing in an input
      if (
        event.target.tagName === "INPUT" ||
        event.target.tagName === "TEXTAREA"
      ) {
        return;
      }
      
      switch (event.key) {
        case " ": // Space bar: play/pause
          event.preventDefault();
          togglePlayPause();
          break;
        case "ArrowLeft": // Left arrow: skip back
          event.preventDefault();
          skipBackward();
          break;
        case "ArrowRight": // Right arrow: skip forward
          event.preventDefault();
          skipForward();
          break;
        case "ArrowUp": // Up arrow: increase volume
          event.preventDefault();
          increaseVolume();
          break;
        case "ArrowDown": // Down arrow: decrease volume
          event.preventDefault();
          decreaseVolume();
          break;
        case "m": // M key: toggle mute
        case "M":
          event.preventDefault();
          toggleMute();
          break;
        default:
          break;
      }
    };

    // Attach listener to window for global shortcuts
    window.addEventListener("keydown", handleKeyDown);
    
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [
    togglePlayPause,
    skipBackward,
    skipForward,
    increaseVolume,
    decreaseVolume,
    toggleMute,
  ]);

  // -------------------------------------------------------------------------
  // RENDER: ERROR STATE
  // -------------------------------------------------------------------------
  
  if (error) {
    return (
      <div
        className={cn(
          "flex items-center gap-3 p-4 rounded-lg border border-red-200 bg-red-50 text-red-700",
          className
        )}
        role="alert"
      >
        <AlertCircle className="size-5 shrink-0" />
        <p className="text-sm">{error}</p>
      </div>
    );
  }

  // -------------------------------------------------------------------------
  // RENDER: MAIN PLAYER
  // -------------------------------------------------------------------------
  
  return (
    <div
      ref={containerRef}
      className={cn(
        "w-full max-w-2xl mx-auto p-4 rounded-lg border bg-card text-card-foreground shadow-sm",
        className
      )}
      role="region"
      aria-label="Audio player"
    >
      {/* 
        Hidden audio element
        FIX: Removed inline event handlers - we now use addEventListener in useEffect
        This ensures events are caught even if they fire before React attaches handlers
        Using preload="auto" instead of "metadata" to ensure the audio loads fully
      */}
      <audio
        ref={audioRef}
        src={src}
        preload="auto"
      />

      {/* Optional title */}
      {title && (
        <div className="mb-3 flex items-center gap-2">
          <WaveformBars isPlaying={isPlaying} />
          <span className="text-sm font-medium truncate">{title}</span>
        </div>
      )}

      {/* Progress bar section */}
      <div className="mb-4">
        {/* Time display */}
        <div className="flex justify-between text-xs text-muted-foreground mb-2">
          <span>{formatTime(currentTime)}</span>
          <span>{formatTime(duration)}</span>
        </div>
        
        {/* Seekable progress bar */}
        <Slider
          value={[currentTime]}
          min={0}
          max={duration || 100}
          step={0.1}
          onValueChange={handleSeek}
          disabled={isLoading}
          className="cursor-pointer"
          aria-label="Audio progress"
        />
      </div>

      {/* Controls section */}
      <div className="flex items-center justify-between gap-2 flex-wrap">
        {/* Left: Skip back, Play/Pause, Skip forward */}
        <div className="flex items-center gap-1">
          {/* Skip backward button */}
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                onClick={skipBackward}
                disabled={isLoading}
                aria-label="Skip back 15 seconds"
              >
                <SkipBack className="size-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Back 15s</TooltipContent>
          </Tooltip>

          {/* Play/Pause button */}
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="default"
                size="icon"
                onClick={togglePlayPause}
                disabled={isLoading}
                aria-label={isPlaying ? "Pause" : "Play"}
                className="mx-1"
              >
                {isLoading ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : isPlaying ? (
                  <Pause className="size-4" />
                ) : (
                  <Play className="size-4 ml-0.5" />
                )}
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              {isLoading ? "Loading..." : isPlaying ? "Pause" : "Play"}
            </TooltipContent>
          </Tooltip>

          {/* Skip forward button */}
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                onClick={skipForward}
                disabled={isLoading}
                aria-label="Skip forward 15 seconds"
              >
                <SkipForward className="size-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Forward 15s</TooltipContent>
          </Tooltip>
        </div>

        {/* Center: Playback speed */}
        <DropdownMenu>
          <Tooltip>
            <TooltipTrigger asChild>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  className="min-w-[60px] font-mono text-xs"
                  disabled={isLoading}
                >
                  {playbackSpeed}x
                </Button>
              </DropdownMenuTrigger>
            </TooltipTrigger>
            <TooltipContent>Playback speed</TooltipContent>
          </Tooltip>
          <DropdownMenuContent align="center">
            {PLAYBACK_SPEEDS.map((speed) => (
              <DropdownMenuItem
                key={speed}
                onClick={() => handleSpeedChange(speed)}
                className={cn(
                  "font-mono text-xs justify-center",
                  speed === playbackSpeed && "bg-accent"
                )}
              >
                {speed}x
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Right: Volume controls */}
        <div className="flex items-center gap-2">
          {/* Mute button */}
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon-sm"
                onClick={toggleMute}
                disabled={isLoading}
                aria-label={isMuted ? "Unmute" : "Mute"}
              >
                {isMuted || volume === 0 ? (
                  <VolumeX className="size-4" />
                ) : (
                  <Volume2 className="size-4" />
                )}
              </Button>
            </TooltipTrigger>
            <TooltipContent>{isMuted ? "Unmute" : "Mute"}</TooltipContent>
          </Tooltip>

          {/* Volume slider */}
          <Slider
            value={[volume]}
            min={0}
            max={1}
            step={0.01}
            onValueChange={handleVolumeChange}
            disabled={isLoading}
            className="w-20 cursor-pointer"
            aria-label="Volume"
          />
        </div>
      </div>

      {/* Waveform visualization (shown when playing without title) */}
      {!title && isPlaying && (
        <div className="mt-3 flex justify-center">
          <WaveformBars isPlaying={isPlaying} barCount={9} />
        </div>
      )}
    </div>
  );
}
