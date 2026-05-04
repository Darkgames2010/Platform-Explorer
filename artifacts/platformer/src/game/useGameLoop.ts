import { useEffect, useRef, useCallback } from "react";
import { GameState, updateGame, handleJump, handleAbility } from "./engine";
import type { AbilityId } from "./abilities";

export function useGameLoop(
  getState: () => GameState,
  setState: (updater: (s: GameState) => GameState) => void,
  keys: React.MutableRefObject<Set<string>>,
  jumpPressed: React.MutableRefObject<boolean>,
  abilityPressed: React.MutableRefObject<boolean>,
  ability: AbilityId
) {
  const rafRef = useRef<number>(0);
  const lastTimeRef = useRef<number | null>(null);
  const abilityRef = useRef<AbilityId>(ability);
  abilityRef.current = ability;

  const loop = useCallback(
    (timestamp: number) => {
      if (lastTimeRef.current === null) {
        lastTimeRef.current = timestamp;
      }
      const rawDt = (timestamp - lastTimeRef.current) / 1000;
      const dt = Math.min(rawDt, 0.05);
      lastTimeRef.current = timestamp;

      setState((prev) => {
        const ab = abilityRef.current;
        let next = updateGame(prev, keys.current, dt, ab);
        if (jumpPressed.current) {
          next = handleJump(next, ab);
          jumpPressed.current = false;
        }
        if (abilityPressed.current) {
          next = handleAbility(next, ab);
          abilityPressed.current = false;
        }
        return next;
      });

      rafRef.current = requestAnimationFrame(loop);
    },
    [setState, keys, jumpPressed, abilityPressed]
  );

  useEffect(() => {
    rafRef.current = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(rafRef.current);
    };
  }, [loop]);
}
