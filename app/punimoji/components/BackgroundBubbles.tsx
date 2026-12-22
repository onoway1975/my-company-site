"use client";

import { useEffect, useState } from "react";

interface Bubble {
  id: number;
  char: string;
  filename: string;
  x: number;
  y: number;
  size: number;
  rotation: number;
}

export function BackgroundBubbles() {
  const [bubbles, setBubbles] = useState<Bubble[]>([]);
  const [mapping, setMapping] = useState<Record<string, string>>({});

  useEffect(() => {
    fetch("/punimoji/characters/puni/mapping.json")
      .then((res) => res.json())
      .then(setMapping)
      .catch((err) => console.error("Failed to load mapping:", err));
  }, []);

  useEffect(() => {
    const chars = Object.keys(mapping);
    if (chars.length === 0) return;

    const addBubble = () => {
      const char = chars[Math.floor(Math.random() * chars.length)];
      const newBubble: Bubble = {
        id: Date.now() + Math.random(),
        char,
        filename: mapping[char],
        x: Math.random() * 90,
        y: Math.random() * 90,
        size: 60 + Math.random() * 80,
        rotation: (Math.random() - 0.5) * 40,
      };
      setBubbles((prev) => [...prev, newBubble]);
      setTimeout(() => {
        setBubbles((prev) => prev.filter((b) => b.id !== newBubble.id));
      }, 4000);
    };

    addBubble();
    setTimeout(addBubble, 500);
    setTimeout(addBubble, 1000);
    const interval = setInterval(addBubble, 1500);

    return () => clearInterval(interval);
  }, [mapping]);

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        overflow: "hidden",
        pointerEvents: "none",
        zIndex: 0,
      }}
    >
      {bubbles.map((bubble) => (
        <img
          key={bubble.id}
          src={`/punimoji/characters/puni/${bubble.filename}`}
          alt=""
          className="animate-poyon"
          style={{
            position: "absolute",
            left: `${bubble.x}%`,
            top: `${bubble.y}%`,
            width: `${bubble.size}px`,
            height: "auto",
            "--rotation": `${bubble.rotation}deg`,
          } as React.CSSProperties}
        />
      ))}
    </div>
  );
}
