"use client";

import { useEffect, useRef } from "react";

export function AutoResizeTextarea({
  value,
  placeholder,
  className,
  onChange,
}: {
  value: string;
  placeholder: string;
  className?: string;
  onChange: (val: string) => void;
}) {
  const ref = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    if (ref.current) {
      ref.current.style.height = "auto";
      ref.current.style.height = `${ref.current.scrollHeight}px`;
    }
  }, [value]);

  return (
    <textarea
      ref={ref}
      rows={1}
      className={className}
      value={value}
      placeholder={placeholder}
      onChange={(e) => {
        e.target.style.height = "auto";
        e.target.style.height = `${e.target.scrollHeight}px`;
        onChange(e.target.value);
      }}
    />
  );
}
