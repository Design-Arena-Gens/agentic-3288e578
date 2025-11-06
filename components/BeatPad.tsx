"use client";

import { useEffect, useMemo, useState } from "react";
import type { InstrumentId, PatternState, TrackDefinition } from "../lib/audioEngine";

type BeatPadProps = {
  tracks: (TrackDefinition & { label: string; color: string })[];
  pattern: PatternState;
  bpm: number;
  onToggleStep: (trackId: string, stepIndex: number) => void;
  onTriggerPreview: (instrument: InstrumentId) => void;
  onVisualBurst: (payload: { position: { x: number; y: number }; color: string }) => void;
};

const STEP_COUNT = 16;

export function BeatPad({ tracks, pattern, bpm, onToggleStep, onTriggerPreview, onVisualBurst }: BeatPadProps) {
  const [visualStep, setVisualStep] = useState(0);

  useEffect(() => {
    const stepDuration = (60 / bpm) / 4;
    const timer = window.setInterval(() => {
      setVisualStep((prev) => (prev + 1) % STEP_COUNT);
    }, stepDuration * 1000);
    return () => window.clearInterval(timer);
  }, [bpm]);

  const rings = useMemo(() => {
    return tracks.map((track, ringIndex) => {
      const radius = 150 - ringIndex * 28;
      const steps = new Array(STEP_COUNT).fill(null).map((_, stepIndex) => {
        const angle = (stepIndex / STEP_COUNT) * Math.PI * 2 - Math.PI / 2;
        const x = Math.cos(angle) * radius;
        const y = Math.sin(angle) * radius;
        const isActive = pattern[track.id]?.[stepIndex] ?? false;
        const isCurrentStep = visualStep === stepIndex;
        return {
          x,
          y,
          isActive,
          isCurrentStep,
          stepIndex
        };
      });
      return { track, steps };
    });
  }, [tracks, pattern, visualStep]);

  const handlePress = (event: React.PointerEvent<HTMLButtonElement>, trackId: string, trackColor: string, instrument: InstrumentId, stepIndex: number) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const position = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
    onVisualBurst({ position, color: trackColor });
    onToggleStep(trackId, stepIndex);
    onTriggerPreview(instrument);
  };

  return (
    <div className="beat-pad">
      <div className="bezel">
        <div className="hud">
          <span>PulseCanvas</span>
          <span>{bpm} BPM</span>
        </div>
        {rings.map(({ track, steps }, idx) => (
          <div key={track.id} className="ring ring-" data-index={idx}>
            {steps.map((step) => (
              <button
                key={`${track.id}-${step.stepIndex}`}
                className={`step ${step.isActive ? "active" : ""} ${step.isCurrentStep ? "current" : ""}`}
                style={{
                  left: "50%",
                  top: "50%",
                  transform: `translate(calc(-50% + ${step.x}px), calc(-50% + ${step.y}px))`,
                  background: step.isActive ? track.color : "rgba(255,255,255,0.08)",
                  boxShadow: step.isActive ? `0 0 16px ${track.color}` : "none"
                }}
                onPointerDown={(event) => handlePress(event, track.id, track.color, track.instrument, step.stepIndex)}
              >
                <span className="step-dot" />
              </button>
            ))}
          </div>
        ))}
        <div className="center-copy">
          <h2>Create + Collage</h2>
          <p>Tap beats, swipe loops, share remixes.</p>
        </div>
      </div>
      <style jsx>{`
        .beat-pad {
          position: relative;
          width: 420px;
          height: 420px;
          border-radius: 50%;
          background: radial-gradient(circle at 30% 20%, rgba(255, 112, 206, 0.33), rgba(47, 35, 120, 0.8));
          backdrop-filter: blur(24px);
          border: 1px solid rgba(255, 255, 255, 0.12);
          box-shadow: 0 50px 140px rgba(17, 11, 32, 0.5);
          overflow: hidden;
          pointer-events: auto;
        }
        .bezel {
          position: absolute;
          inset: 0;
        }
        .hud {
          position: absolute;
          top: 24px;
          left: 50%;
          transform: translateX(-50%);
          display: flex;
          gap: 12px;
          font-size: 0.85rem;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          color: rgba(255, 255, 255, 0.72);
        }
        .ring {
          position: absolute;
          inset: 70px;
        }
        .step {
          position: absolute;
          width: 44px;
          height: 44px;
          border-radius: 50%;
          border: 1px solid rgba(255, 255, 255, 0.12);
          cursor: pointer;
          transition: transform 0.15s ease, background 0.3s ease;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .step:active {
          filter: brightness(1.2);
        }
        .step-dot {
          width: 10px;
          height: 10px;
          border-radius: 50%;
          background: rgba(255, 255, 255, 0.6);
        }
        .step.active .step-dot {
          background: rgba(255, 255, 255, 0.95);
        }
        .step.current {
          border-color: rgba(255, 255, 255, 0.3);
          box-shadow: 0 0 12px rgba(255, 255, 255, 0.3);
        }
        .center-copy {
          position: absolute;
          inset: 50%;
          width: 220px;
          height: 220px;
          transform: translate(-50%, -50%);
          border-radius: 50%;
          background: rgba(10, 8, 28, 0.35);
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          text-align: center;
          padding: 24px;
          gap: 6px;
          color: rgba(255, 255, 255, 0.82);
        }
        .center-copy h2 {
          margin: 0;
          font-size: 1.1rem;
          letter-spacing: 0.06em;
          text-transform: uppercase;
        }
        .center-copy p {
          margin: 0;
          font-size: 0.8rem;
          color: rgba(255, 255, 255, 0.6);
        }
        @media (max-width: 720px) {
          .beat-pad {
            width: 320px;
            height: 320px;
          }
          .step {
            width: 32px;
            height: 32px;
          }
          .center-copy {
            width: 160px;
            height: 160px;
          }
        }
      `}</style>
    </div>
  );
}
