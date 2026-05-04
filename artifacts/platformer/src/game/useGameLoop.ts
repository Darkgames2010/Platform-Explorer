import { useEffect, useRef, useCallback } from "react";
import { GameState, updateGame, handleJump, handleDash } from "./engine";

export function useGameLoop(
  getState: () => GameState,
  setState: (updater: (s: GameState) => GameState) => void,
  keys: React.MutableRefObject<Set<string>>,
  jumpPressed: React.MutableRefObject<boolean>,
  dashPressed: React.MutableRefObject<boolean>
) {
  const rafRef = useRef<number>(0);
  const lastTimeRef = useRef<number | null>(null);

  const loop = useCallback(
    (timestamp: number) => {
      if (lastTimeRef.current === null) {
        lastTimeRef.current = timestamp;
      }
      const rawDt = (timestamp - lastTimeRef.current) / 1000;
      const dt = Math.min(rawDt, 0.05);
      lastTimeRef.current = timestamp;

      setState((prev) => {
        let next = updateGame(prev, keys.current, dt);
        if (jumpPressed.current) {
          next = handleJump(next);
          jumpPressed.current = false;
        }
        if (dashPressed.current) {
          next = handleDash(next);
          dashPressed.current = false;
        }
        return next;
      });

      rafRef.current = requestAnimationFrame(loop);
    },
    [setState, keys, jumpPressed, dashPressed]
  );

  useEffect(() => {
    rafRef.current = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(rafRef.current);
    };
  }, [loop]);
}
