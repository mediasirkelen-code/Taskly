"use client";

import { useState, useEffect } from "react";

const words = [
  "fagpersonen",
  "elektrikeren",
  "snekkeren",
  "rørleggeren",
  "maleren",
  "flisleggeren",
];

export function HeroRotatingWord() {
  const [index, setIndex] = useState(0);
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    const interval = setInterval(() => {
      setIsVisible(false);
      setTimeout(() => {
        setIndex((prev) => (prev + 1) % words.length);
        setIsVisible(true);
      }, 300);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  // Find the longest word to reserve space
  const longest = words.reduce((a, b) => (a.length > b.length ? a : b));

  return (
    <span className="relative inline-block text-coral-500">
      {/* Invisible longest word to reserve width */}
      <span className="invisible">{longest}</span>
      {/* Visible rotating word, absolutely positioned on top */}
      <span
        className="absolute inset-0 flex items-center justify-center transition-all duration-300"
        style={{
          opacity: isVisible ? 1 : 0,
          transform: isVisible ? "translateY(0)" : "translateY(8px)",
        }}
      >
        {words[index]}
      </span>
    </span>
  );
}
