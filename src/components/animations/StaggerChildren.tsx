"use client";

import { useRevealAnimation } from "@/hooks/useRevealAnimation";

interface StaggerChildrenProps {
  children: React.ReactNode;
  className?: string;
}

export function StaggerChildren({
  children,
  className = "",
}: StaggerChildrenProps) {
  const ref = useRevealAnimation();

  return (
    <div ref={ref} className={`stagger-parent ${className}`}>
      {children}
    </div>
  );
}

export function StaggerChild({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return <div className={`stagger-child ${className}`}>{children}</div>;
}
