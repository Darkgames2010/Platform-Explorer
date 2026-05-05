import { useEffect, useRef, useCallback } from "react";
import { GameState, updateGame, handleJump, handleAbility } from "./engine";
import type { AbilityId } from "./abilities";
import {
  sfxJump, sfxDoubleJump, sfxWallJump,
  sfxDash, sfxSlam, sfxSlamLand,
  sfxShieldAbsorb, sfxCoin, sfxHit,
  sfxCheckpoint, sfxComplete,
} from "./sfx";

export function useGameLoop(
  getState: () => GameState,
  setState: (updater: (s: GameState) => GameState) => void,
  keys: React.MutableRefObject<Set<string>>,
  jumpPressed: React.MutableRefObject<boolean>,
  abilityPressed: React.MutableRefObject<boolean>,
  ability: AbilityId
) {
  const rafRef    = useRef<number>(0);
  const lastTimeRef = useRef<number | null>(null);
  const abilityRef  = useRef<AbilityId>(ability);
  abilityRef.current = ability;

  // Sounds queued inside the state updater, played immediately after
  const sfxQueueRef = useRef<string[]>([]);

  const loop = useCallback(
    (timestamp: number) => {
      if (lastTimeRef.current === null) lastTimeRef.current = timestamp;
      const rawDt = (timestamp - lastTimeRef.current) / 1000;
      const dt = Math.min(rawDt, 0.05);
      lastTimeRef.current = timestamp;

      sfxQueueRef.current = [];

      setState((prev) => {
        const ab  = abilityRef.current;
        const sfx = sfxQueueRef.current;

        let next = updateGame(prev, keys.current, dt, ab);

        // ── Per-frame event detection (on updateGame result) ────────────────

        // Slam land
        if (prev.player.slamming && !prev.player.onGround && next.player.onGround) {
          sfx.push("slamLand");
        }

        // Shield absorbed a hit (shieldActive flipped to false)
        if (prev.player.shieldActive && !next.player.shieldActive) {
          sfx.push("shieldAbsorb");
        }

        // Hit / death (hitFlash jumps up from zero)
        if (prev.hitFlash <= 0 && next.hitFlash > 0.5) {
          sfx.push("hit");
        }

        // Coin collected (one sound even if multiple coins this frame)
        if (next.collectedCoins > prev.collectedCoins) {
          sfx.push("coin");
        }

        // Checkpoint activated
        const prevActive = prev.checkpoints.filter((c) => c.activated).length;
        const nextActive = next.checkpoints.filter((c) => c.activated).length;
        if (nextActive > prevActive) sfx.push("checkpoint");

        // Level complete
        if (!prev.completed && next.completed) sfx.push("complete");

        // ── Jump input ──────────────────────────────────────────────────────
        if (jumpPressed.current) {
          const prevVelY     = next.player.velY;
          const prevCount    = next.player.jumpCount;
          const wasWallSlide = next.player.wallSliding;

          next = handleJump(next, ab);
          jumpPressed.current = false;

          const didJump = next.player.velY < prevVelY - 1 && next.player.velY < 0;
          if (didJump) {
            if (wasWallSlide)               sfx.push("wallJump");
            else if (next.player.jumpCount > prevCount && next.player.jumpCount > 1) sfx.push("doubleJump");
            else                             sfx.push("jump");
          }
        }

        // ── Ability input ───────────────────────────────────────────────────
        if (abilityPressed.current) {
          const wasDashing  = next.player.isDashing;
          const wasSlamming = next.player.slamming;

          next = handleAbility(next, ab);
          abilityPressed.current = false;

          if (!wasDashing  && next.player.isDashing) sfx.push("dash");
          if (!wasSlamming && next.player.slamming)  sfx.push("slam");
        }

        return next;
      });

      // Play all queued sounds (outside the updater to avoid React StrictMode issues)
      for (const s of sfxQueueRef.current) {
        switch (s) {
          case "jump":          sfxJump();          break;
          case "doubleJump":    sfxDoubleJump();    break;
          case "wallJump":      sfxWallJump();      break;
          case "dash":          sfxDash();          break;
          case "slam":          sfxSlam();          break;
          case "slamLand":      sfxSlamLand();      break;
          case "shieldAbsorb":  sfxShieldAbsorb();  break;
          case "coin":          sfxCoin();          break;
          case "hit":           sfxHit();           break;
          case "checkpoint":    sfxCheckpoint();    break;
          case "complete":      sfxComplete();      break;
        }
      }
      sfxQueueRef.current = [];

      rafRef.current = requestAnimationFrame(loop);
    },
    [setState, keys, jumpPressed, abilityPressed]
  );

  useEffect(() => {
    rafRef.current = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(rafRef.current); };
  }, [loop]);
}
