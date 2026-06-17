import { useEffect, useRef, useState } from "react";

interface Copy {
  copied: boolean;
  copy: (text: string) => void;
}

export function useCopy(resetMs = 1500): Copy {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  const copy = (text: string) => {
    navigator.clipboard.writeText(text).then(
      () => {
        setCopied(true);
        clearTimeout(timer.current);
        timer.current = setTimeout(() => setCopied(false), resetMs);
      },
      () => undefined,
    );
  };

  return { copied, copy };
}
