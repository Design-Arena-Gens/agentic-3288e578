"use client";

import { useEffect, useRef, useState } from "react";

export type CameraFilter = "none" | "neon" | "dream" | "noir";

interface CameraStreamProps {
  filter: CameraFilter;
}

export function CameraStream({ filter }: CameraStreamProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [hasCamera, setHasCamera] = useState(true);

  useEffect(() => {
    let activeStream: MediaStream | null = null;
    const enableCamera = async () => {
      try {
        activeStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" }, audio: false });
        if (videoRef.current) {
          videoRef.current.srcObject = activeStream;
        }
      } catch (err) {
        console.warn("Camera unavailable", err);
        setHasCamera(false);
      }
    };
    if (typeof navigator !== "undefined" && navigator.mediaDevices) {
      enableCamera();
    } else {
      setHasCamera(false);
    }
    return () => {
      activeStream?.getTracks().forEach((track) => track.stop());
    };
  }, []);

  const filterStyles: Record<CameraFilter, string> = {
    none: "contrast(1.05) saturate(1.05)",
    neon: "contrast(1.2) saturate(1.8) hue-rotate(25deg)",
    dream: "contrast(0.9) saturate(1.6) blur(1px)",
    noir: "grayscale(1) contrast(1.4) brightness(0.9)"
  };

  return (
    <div className="camera-stream">
      {hasCamera ? (
        <video ref={videoRef} autoPlay playsInline muted style={{ filter: filterStyles[filter] }} />
      ) : (
        <div className="camera-placeholder">
          <span>Camera preview unavailable</span>
        </div>
      )}
      <style jsx>{`
        .camera-stream {
          position: absolute;
          inset: 0;
          overflow: hidden;
          border-radius: 48px;
          opacity: 0.35;
          mix-blend-mode: screen;
          pointer-events: none;
        }
        video {
          width: 120%;
          height: 120%;
          object-fit: cover;
        }
        .camera-placeholder {
          width: 100%;
          height: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          background: radial-gradient(circle, rgba(78, 64, 255, 0.25), rgba(20, 12, 44, 0.9));
          color: rgba(255, 255, 255, 0.6);
          font-size: 0.95rem;
          letter-spacing: 0.04em;
        }
      `}</style>
    </div>
  );
}
