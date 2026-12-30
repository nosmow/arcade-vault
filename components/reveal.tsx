"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

type RevealProps = {
  className: string;
  children: ReactNode;
  "aria-hidden"?: boolean;
};

// Sección que aparece la primera vez que entra en pantalla.
export function Reveal({
  className,
  children,
  "aria-hidden": ariaHidden,
}: RevealProps) {
  const ref = useRef<HTMLElement>(null);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    const section = ref.current;
    if (seen || !section) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) setSeen(true);
      },
      { threshold: 0.12 },
    );
    observer.observe(section);
    return () => observer.disconnect();
  }, [seen]);

  return (
    <section
      ref={ref}
      className={`${className} reveal${seen ? " in" : ""}`}
      aria-hidden={ariaHidden}
    >
      {children}
    </section>
  );
}
