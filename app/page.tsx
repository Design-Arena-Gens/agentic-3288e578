"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { BeatPad } from "../components/BeatPad";
import { CameraStream, type CameraFilter } from "../components/CameraStream";
import { ParticleBurstCanvas, type ParticleCanvasHandle } from "../components/ParticleBurstCanvas";
import { AudioEngine, type InstrumentId, type PatternState, type TrackDefinition } from "../lib/audioEngine";

const uuid = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : Math.random().toString(36).slice(2);

const TRACKS: (TrackDefinition & { label: string; color: string })[] = [
  { id: "pulse", instrument: "kick", label: "Pulse", color: "rgba(255,113,206,0.8)" },
  { id: "snap", instrument: "snare", label: "Snap", color: "rgba(1,205,254,0.9)" },
  { id: "spark", instrument: "hat", label: "Spark", color: "rgba(5,255,161,0.9)" },
  { id: "bass", instrument: "bass", label: "Glow Bass", color: "rgba(185,103,255,0.85)" },
  { id: "chroma", instrument: "chord", label: "Chroma", color: "rgba(255,166,158,0.85)" },
  { id: "nova", instrument: "fx", label: "Nova FX", color: "rgba(255,210,99,0.85)" }
];

const STEP_COUNT = 16;

const createEmptyPattern = (): PatternState => {
  return TRACKS.reduce<PatternState>((acc, track) => {
    acc[track.id] = new Array(STEP_COUNT).fill(false);
    return acc;
  }, {} as PatternState);
};

const seedPattern = (): PatternState => {
  const base = createEmptyPattern();
  base.pulse = [true, false, false, false, true, false, false, true, true, false, false, false, true, false, false, false];
  base.snap = [false, false, true, false, false, false, true, false, false, false, true, false, false, false, true, false];
  base.spark = [false, true, false, true, false, true, false, true, false, true, false, true, false, true, false, true];
  base.bass = [true, false, false, false, false, false, true, false, true, false, false, false, false, false, true, false];
  base.chroma = [false, false, false, false, true, false, false, false, false, false, true, false, false, false, false, false];
  base.nova = [false, false, false, false, false, false, false, false, false, false, false, false, true, false, false, false];
  return base;
};

type FilterMode = "clean" | "warm" | "sparkle" | "lofi";

type CommunityTrack = {
  id: string;
  title: string;
  author: string;
  bpm: number;
  pattern: PatternState;
  filter: FilterMode;
  reverb: number;
  likes: number;
  remixes: number;
  mood: string;
  createdAt: number;
};

export default function HomePage() {
  const [pattern, setPattern] = useState<PatternState>(seedPattern);
  const [bpm, setBpm] = useState(102);
  const [filter, setFilter] = useState<FilterMode>("warm");
  const [reverb, setReverb] = useState(0.28);
  const [cameraFilter, setCameraFilter] = useState<CameraFilter>("neon");
  const [score, setScore] = useState(320);
  const [streak, setStreak] = useState(4);
  const [energy, setEnergy] = useState(68);
  const [community, setCommunity] = useState<CommunityTrack[]>(() => {
    const now = Date.now();
    return [
      {
        id: uuid(),
        title: "Aurora Bounce",
        author: "@khaosynth",
        bpm: 110,
        pattern: seedPattern(),
        filter: "sparkle",
        reverb: 0.4,
        likes: 284,
        remixes: 39,
        mood: "Neon chill",
        createdAt: now - 1000 * 60 * 35
      },
      {
        id: uuid(),
        title: "Solar Phaser",
        author: "@lunay",
        bpm: 128,
        pattern: seedPattern(),
        filter: "lofi",
        reverb: 0.32,
        likes: 402,
        remixes: 57,
        mood: "Hyperdrive",
        createdAt: now - 1000 * 60 * 75
      }
    ];
  });

  const stageRef = useRef<HTMLDivElement | null>(null);
  const particlesRef = useRef<ParticleCanvasHandle | null>(null);

  const audioEngine = useMemo(() => new AudioEngine(TRACKS), []);

  useEffect(() => {
    audioEngine.init().catch((err) => console.warn("Audio init error", err));
    return () => {
      audioEngine.dispose();
    };
  }, [audioEngine]);

  useEffect(() => {
    audioEngine.setPattern(pattern);
  }, [pattern, audioEngine]);

  useEffect(() => {
    audioEngine.setBpm(bpm);
  }, [bpm, audioEngine]);

  useEffect(() => {
    audioEngine.setFilter(filter);
  }, [filter, audioEngine]);

  useEffect(() => {
    audioEngine.setReverbWetness(reverb);
  }, [reverb, audioEngine]);

  const handleBurst = ({ position, color }: { position: { x: number; y: number }; color: string }) => {
    if (!stageRef.current || !particlesRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    particlesRef.current.burst({ x: position.x - rect.left, y: position.y - rect.top }, [color, "#ffffff", color]);
  };

  const toggleStep = (trackId: string, stepIndex: number) => {
    setPattern((prev) => {
      const next = { ...prev, [trackId]: [...(prev[trackId] ?? new Array(STEP_COUNT).fill(false))] };
      next[trackId][stepIndex] = !next[trackId][stepIndex];
      if (next[trackId][stepIndex]) {
        setScore((s) => s + 12);
        setStreak((s) => s + 1);
        setEnergy((e) => Math.min(100, e + 6));
      } else {
        setScore((s) => Math.max(0, s - 4));
        setEnergy((e) => Math.max(20, e - 8));
        setStreak((s) => Math.max(0, s - 2));
      }
      return next;
    });
  };

  const triggerPreview = (instrument: InstrumentId) => {
    audioEngine.triggerOneShot(instrument, 0.9);
  };

  const shareToCommunity = () => {
    const title = `Collage #${community.length + 1}`;
    const clip: CommunityTrack = {
      id: uuid(),
      title,
      author: "@you",
      bpm,
      pattern: JSON.parse(JSON.stringify(pattern)),
      filter,
      reverb,
      likes: 0,
      remixes: 0,
      mood: ["Neon vortex", "Night drive", "Sky bloom", "Aurora drift"][Math.floor(Math.random() * 4)],
      createdAt: Date.now()
    };
    setCommunity((prev) => [clip, ...prev]);
    setScore((s) => s + 45);
    setEnergy((e) => Math.min(100, e + 10));
  };

  const loadTrack = (entry: CommunityTrack, isBattle = false) => {
    setPattern(entry.pattern);
    setBpm(entry.bpm);
    setFilter(entry.filter);
    setReverb(entry.reverb);
    audioEngine.setPattern(entry.pattern);
    audioEngine.setBpm(entry.bpm);
    audioEngine.setFilter(entry.filter);
    audioEngine.setReverbWetness(entry.reverb);
    setScore((s) => s + (isBattle ? 60 : 30));
    setStreak((s) => s + (isBattle ? 4 : 2));
  };

  return (
    <main className="viewport" ref={stageRef}>
      <CameraStream filter={cameraFilter} />
      <div className="overlay">
        <div className="left-panel">
          <BeatPad
            tracks={TRACKS}
            pattern={pattern}
            bpm={bpm}
            onToggleStep={toggleStep}
            onTriggerPreview={triggerPreview}
            onVisualBurst={handleBurst}
          />
          <section className="control-panel">
            <header>
              <h3>Live FX Console</h3>
              <span>Gesture ready</span>
            </header>
            <div className="control-grid">
              <div className="control">
                <label>Tempo</label>
                <input
                  type="range"
                  min={80}
                  max={150}
                  value={bpm}
                  onChange={(event) => setBpm(parseInt(event.target.value, 10))}
                />
                <div className="meta">{bpm} BPM</div>
              </div>
              <div className="control">
                <label>Splash Reverb</label>
                <input
                  type="range"
                  min={0}
                  max={80}
                  value={Math.round(reverb * 100)}
                  onChange={(event) => setReverb(parseInt(event.target.value, 10) / 100)}
                />
                <div className="meta">{Math.round(reverb * 100)}%</div>
              </div>
              <div className="control">
                <label>Filter</label>
                <div className="chips">
                  {["clean", "warm", "sparkle", "lofi"].map((mode) => (
                    <button
                      key={mode}
                      className={mode === filter ? "chip active" : "chip"}
                      onClick={() => setFilter(mode as FilterMode)}
                    >
                      {mode}
                    </button>
                  ))}
                </div>
              </div>
              <div className="control">
                <label>AR Lens</label>
                <div className="chips">
                  {["none", "neon", "dream", "noir"].map((mode) => (
                    <button
                      key={mode}
                      className={mode === cameraFilter ? "chip active" : "chip"}
                      onClick={() => setCameraFilter(mode as CameraFilter)}
                    >
                      {mode}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <div className="share-row">
              <button className="share-btn" onClick={shareToCommunity}>
                Post Collage
              </button>
              <div className="share-caption">Earn +45 creativity points per post</div>
            </div>
          </section>
        </div>
        <div className="right-panel">
          <section className="gamification">
            <header>
              <h3>Creator Pulse</h3>
              <span>Daily streak +{streak}</span>
            </header>
            <div className="stats">
              <div className="stat-card">
                <span className="headline">{score}</span>
                <span className="label">Creativity points</span>
              </div>
              <div className="stat-card">
                <span className="headline">{streak}</span>
                <span className="label">Remix streak</span>
              </div>
              <div className="stat-card">
                <span className="headline">{energy}%</span>
                <span className="label">Energy flow</span>
              </div>
            </div>
            <div className="progress">
              <div className="progress-track">
                <div className="progress-bar" style={{ width: `${Math.min(100, score / 5)}%` }} />
              </div>
              <span>Next unlock: Prism skin @ 450 pts</span>
            </div>
          </section>
          <section className="community">
            <header>
              <h3>Remix Loop Community</h3>
              <span>Share, remix + battle for bonus XP</span>
            </header>
            <div className="community-list">
              {community.map((entry) => (
                <article key={entry.id} className="community-card">
                  <div className="card-header">
                    <div>
                      <h4>{entry.title}</h4>
                      <span>{entry.author} · {entry.bpm} BPM · {entry.mood}</span>
                    </div>
                    <div className="card-actions">
                      <button onClick={() => loadTrack(entry)}>Remix</button>
                      <button onClick={() => loadTrack(entry, true)}>Battle</button>
                    </div>
                  </div>
                  <div className="card-stats">
                    <span>❤ {entry.likes}</span>
                    <span>♻ {entry.remixes}</span>
                    <span>
                      FX: {entry.filter} · {Math.round(entry.reverb * 100)}%
                    </span>
                  </div>
                </article>
              ))}
            </div>
          </section>
        </div>
      </div>
      <ParticleBurstCanvas ref={particlesRef} />
      <style jsx>{`
        .viewport {
          position: relative;
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 48px 32px;
          overflow: hidden;
        }
        .overlay {
          position: relative;
          width: min(1280px, 100%);
          display: flex;
          gap: 32px;
          z-index: 2;
          backdrop-filter: blur(18px);
        }
        .left-panel {
          flex: 1.1;
          display: flex;
          flex-direction: column;
          gap: 32px;
          align-items: center;
        }
        .right-panel {
          flex: 0.9;
          display: flex;
          flex-direction: column;
          gap: 24px;
        }
        .control-panel {
          width: 100%;
          background: rgba(9, 5, 25, 0.72);
          border: 1px solid rgba(255, 255, 255, 0.08);
          border-radius: 32px;
          padding: 24px 28px;
          box-shadow: 0 30px 80px rgba(10, 6, 30, 0.45);
        }
        .control-panel header,
        .gamification header,
        .community header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 16px;
          color: rgba(255, 255, 255, 0.8);
        }
        .control-panel h3,
        .gamification h3,
        .community h3 {
          margin: 0;
          font-size: 1.05rem;
          letter-spacing: 0.04em;
          text-transform: uppercase;
        }
        .control-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 18px;
          margin-bottom: 20px;
        }
        .control label {
          display: block;
          font-size: 0.8rem;
          letter-spacing: 0.08em;
          margin-bottom: 8px;
          text-transform: uppercase;
          color: rgba(255, 255, 255, 0.6);
        }
        input[type="range"] {
          width: 100%;
          accent-color: #ff71ce;
        }
        .meta {
          font-size: 0.75rem;
          margin-top: 4px;
          opacity: 0.7;
          letter-spacing: 0.06em;
        }
        .chips {
          display: flex;
          gap: 8px;
          flex-wrap: wrap;
        }
        .chip {
          padding: 6px 14px;
          border-radius: 999px;
          border: 1px solid rgba(255, 255, 255, 0.14);
          background: rgba(255, 255, 255, 0.05);
          text-transform: uppercase;
          font-size: 0.7rem;
          letter-spacing: 0.08em;
          cursor: pointer;
          transition: background 0.3s ease, color 0.3s ease;
        }
        .chip.active {
          background: linear-gradient(135deg, #ff71ce, #b967ff);
          border-color: transparent;
        }
        .share-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 16px;
        }
        .share-btn {
          padding: 12px 22px;
          border-radius: 16px;
          border: none;
          background: linear-gradient(135deg, #ff71ce 0%, #01cdfe 100%);
          color: #040206;
          font-weight: 600;
          letter-spacing: 0.08em;
          cursor: pointer;
          text-transform: uppercase;
        }
        .share-caption {
          font-size: 0.72rem;
          color: rgba(255, 255, 255, 0.6);
          letter-spacing: 0.04em;
        }
        .gamification,
        .community {
          background: rgba(9, 5, 25, 0.76);
          border-radius: 28px;
          border: 1px solid rgba(255, 255, 255, 0.08);
          padding: 24px 28px;
          box-shadow: 0 28px 90px rgba(9, 6, 30, 0.44);
        }
        .stats {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
          gap: 18px;
          margin-bottom: 16px;
        }
        .stat-card {
          background: rgba(255, 255, 255, 0.04);
          border-radius: 18px;
          padding: 18px;
          display: flex;
          flex-direction: column;
          gap: 6px;
        }
        .headline {
          font-size: 1.7rem;
          font-weight: 700;
          letter-spacing: 0.04em;
        }
        .label {
          font-size: 0.78rem;
          color: rgba(255, 255, 255, 0.6);
          letter-spacing: 0.06em;
        }
        .progress {
          display: flex;
          flex-direction: column;
          gap: 8px;
          font-size: 0.78rem;
          color: rgba(255, 255, 255, 0.7);
        }
        .progress-track {
          width: 100%;
          height: 10px;
          border-radius: 8px;
          background: rgba(255, 255, 255, 0.08);
        }
        .progress-bar {
          height: 100%;
          border-radius: 8px;
          background: linear-gradient(135deg, #05ffa1, #01cdfe);
        }
        .community-list {
          display: flex;
          flex-direction: column;
          gap: 18px;
          max-height: 420px;
          overflow-y: auto;
          padding-right: 6px;
        }
        .community-card {
          background: rgba(255, 255, 255, 0.03);
          border-radius: 20px;
          padding: 18px;
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        .card-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 16px;
        }
        .card-header h4 {
          margin: 0;
          font-size: 1rem;
          letter-spacing: 0.04em;
        }
        .card-header span {
          font-size: 0.75rem;
          color: rgba(255, 255, 255, 0.6);
        }
        .card-actions {
          display: flex;
          gap: 8px;
        }
        .card-actions button {
          padding: 8px 16px;
          border-radius: 999px;
          border: 1px solid rgba(255, 255, 255, 0.16);
          background: rgba(255, 255, 255, 0.08);
          color: rgba(255, 255, 255, 0.86);
          text-transform: uppercase;
          font-size: 0.65rem;
          letter-spacing: 0.08em;
          cursor: pointer;
        }
        .card-stats {
          display: flex;
          gap: 18px;
          font-size: 0.78rem;
          color: rgba(255, 255, 255, 0.66);
          letter-spacing: 0.04em;
        }
        .particle-canvas {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          pointer-events: none;
        }
        @media (max-width: 1080px) {
          .overlay {
            flex-direction: column;
          }
          .right-panel {
            width: 100%;
          }
        }
        @media (max-width: 640px) {
          .viewport {
            padding: 24px 16px;
          }
          .control-grid {
            grid-template-columns: 1fr;
          }
          .community-list {
            max-height: 320px;
          }
        }
      `}</style>
    </main>
  );
}
