/**
 * PlaybackControls — controls for step/play/pause/reset animation
 */

import React from 'react';
import {
  SkipBack,
  ChevronLeft,
  Play,
  Pause,
  ChevronRight,
  SkipForward,
  RotateCcw,
} from 'lucide-react';
import Slider from '../../common/Slider';

interface PlaybackControlsProps {
  state: 'idle' | 'playing' | 'paused' | 'complete';
  currentStep: number;
  totalSteps: number;
  speed: number;
  onPlay: () => void;
  onPause: () => void;
  onReset: () => void;
  onStepBack: () => void;
  onStepForward: () => void;
  onSkipToStart: () => void;
  onSkipToEnd: () => void;
  onSpeedChange: (speed: number) => void;
  onScrub: (step: number) => void;
}

const SPEED_OPTIONS = [0.25, 0.5, 1, 2, 4, 8, 16, 20];

/**
 * Full playback controls bar with step/play/pause/speed/scrubber
 */
const PlaybackControls: React.FC<PlaybackControlsProps> = ({
  state,
  currentStep,
  totalSteps,
  speed,
  onPlay,
  onPause,
  onReset,
  onStepBack,
  onStepForward,
  onSkipToStart,
  onSkipToEnd,
  onSpeedChange,
  onScrub,
}) => {
  const isPlaying = state === 'playing';
  const isIdle = state === 'idle';
  const progress = totalSteps > 0 ? (currentStep / Math.max(totalSteps - 1, 1)) * 100 : 0;

  return (
    <div className="flex flex-col gap-2 p-3 bg-surface border border-border rounded-xl">
      {/* Scrubber */}
      <div className="flex items-center gap-2 text-xs text-text-secondary">
        <span className="tabular-nums w-16 text-right">
          Step {currentStep + 1}
        </span>
        <div className="flex-1">
          <input
            type="range"
            min={0}
            max={Math.max(totalSteps - 1, 0)}
            value={currentStep}
            onChange={e => onScrub(Number(e.target.value))}
            disabled={isIdle}
            className="w-full h-1.5 rounded-full appearance-none cursor-pointer"
            style={{
              background: `linear-gradient(to right, #4cc9f0 ${progress}%, #2d2d5e ${progress}%)`,
            }}
            aria-label="Timeline scrubber"
          />
        </div>
        <span className="tabular-nums w-16">/ {totalSteps}</span>
      </div>

      {/* Controls row */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1">
          {/* Skip to start */}
          <button
            onClick={onSkipToStart}
            disabled={isIdle || currentStep === 0}
            className="btn-ghost p-1.5 rounded-lg disabled:opacity-40"
            aria-label="Skip to start (Shift+←)"
            title="Skip to start"
          >
            <SkipBack size={14} />
          </button>
          {/* Step back */}
          <button
            onClick={onStepBack}
            disabled={isIdle || currentStep === 0}
            className="btn-ghost p-1.5 rounded-lg disabled:opacity-40"
            aria-label="Step back (←)"
            title="Step back"
          >
            <ChevronLeft size={16} />
          </button>

          {/* Play/Pause */}
          <button
            onClick={isPlaying ? onPause : onPlay}
            disabled={isIdle && totalSteps === 0}
            className="btn-primary px-3 py-1.5 rounded-lg disabled:opacity-40"
            aria-label={isPlaying ? 'Pause (Space)' : 'Play (Space)'}
            title={isPlaying ? 'Pause' : 'Play'}
          >
            {isPlaying ? <Pause size={14} /> : <Play size={14} />}
          </button>

          {/* Step forward */}
          <button
            onClick={onStepForward}
            disabled={isIdle || currentStep >= totalSteps - 1}
            className="btn-ghost p-1.5 rounded-lg disabled:opacity-40"
            aria-label="Step forward (→)"
            title="Step forward"
          >
            <ChevronRight size={16} />
          </button>
          {/* Skip to end */}
          <button
            onClick={onSkipToEnd}
            disabled={isIdle || currentStep >= totalSteps - 1}
            className="btn-ghost p-1.5 rounded-lg disabled:opacity-40"
            aria-label="Skip to end (Shift+→)"
            title="Skip to end"
          >
            <SkipForward size={14} />
          </button>
        </div>

        {/* Speed + Reset */}
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1">
            <span className="text-xs text-text-secondary">Speed</span>
            <select
              value={speed}
              onChange={e => onSpeedChange(Number(e.target.value))}
              className="text-xs bg-background border border-border rounded-md px-1 py-0.5 text-text-primary"
              aria-label="Playback speed"
            >
              {SPEED_OPTIONS.map(s => (
                <option key={s} value={s}>
                  {s}x
                </option>
              ))}
            </select>
          </div>
          <button
            onClick={onReset}
            className="btn-ghost p-1.5 rounded-lg"
            aria-label="Reset (R)"
            title="Reset"
          >
            <RotateCcw size={14} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default PlaybackControls;
