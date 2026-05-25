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
  ability: AbilityId,
  skinId = "default",
  speedMultiplier = 1
) {
  const rafRef      = useRef<number>(0);
  const lastTimeRef = useRef<number | null>(null);
  const abilityRef  = useRef<AbilityId>(ability);
  abilityRef.current = ability;
  const skinIdRef   = useRef(skinId);
  skinIdRef.current = skinId;
  const speedRef    = useRef(speedMultiplier);
  speedRef.current  = speedMultiplier;

  const loop = useCallback(
    (timestamp: number) => {
      if (lastTimeRef.current === null) lastTimeRef.current = timestamp;
      const rawDt = (timestamp - lastTimeRef.current) / 1000;
      const dt = Math.min(rawDt * speedRef.current, 0.05);
      lastTimeRef.current = timestamp;

      // ── Compute state synchronously from the mutable ref ─────────────────
      // (React 18 batches setState updaters async; we must detect events here
      //  before handing the result off to React, so sounds fire correctly.)
      const prev = getState();
      const ab   = abilityRef.current;
      let next   = updateGame(prev, keys.current, dt, ab, skinIdRef.current);

      // ── Per-frame event detection ─────────────────────────────────────────
      const sfxQueue: string[] = [];

      // slamLanded is set explicitly by the engine for exactly one frame
      if (next.slamLanded) {
        sfxQueue.push("slamLand");
      }
      if (prev.player.shieldActive && !next.player.shieldActive) {
        sfxQueue.push("shieldAbsorb");
      }
      if (prev.hitFlash <= 0 && next.hitFlash > 0.5) {
        sfxQueue.push("hit");
      }
      if (next.collectedCoins > prev.collectedCoins) {
        sfxQueue.push("coin");
      }
      const prevActive = prev.checkpoints.filter((c) => c.activated).length;
      const nextActive = next.checkpoints.filter((c) => c.activated).length;
      if (nextActive > prevActive) sfxQueue.push("checkpoint");
      if (!prev.completed && next.completed) sfxQueue.push("complete");

      // ── Jump input ────────────────────────────────────────────────────────
      if (jumpPressed.current) {
        const prevVelY     = next.player.velY;
        const prevCount    = next.player.jumpCount;
        const wasWallSlide = next.player.wallSliding;

        next = handleJump(next, ab, skinIdRef.current);
        jumpPressed.current = false;

        const didJump = next.player.velY < prevVelY - 1 && next.player.velY < 0;
        if (didJump) {
          if (wasWallSlide)                                           sfxQueue.push("wallJump");
          else if (next.player.jumpCount > prevCount && next.player.jumpCount > 1) sfxQueue.push("doubleJump");
          else                                                         sfxQueue.push("jump");
        }
      }

      // ── Ability input ─────────────────────────────────────────────────────
      if (abilityPressed.current) {
        const wasDashing  = next.player.isDashing;
        const wasSlamming = next.player.slamming;

        next = handleAbility(next, ab);
        abilityPressed.current = false;

        if (!wasDashing  && next.player.isDashing) sfxQueue.push("dash");
        if (!wasSlamming && next.player.slamming)  sfxQueue.push("slam");
      }

      // ── Commit to React ───────────────────────────────────────────────────
      // The game loop runs every frame; React may batch our setState with
      // other setStates triggered by UI overlays (dialogue advance, intro
      // completion). To avoid clobbering UI-driven phase transitions, take
      // whichever bossPhase is FURTHER ALONG in the state machine
      // (idle → dialogue → intro → fight). The engine drives idle → dialogue
      // via the proximity trigger; the UI drives dialogue → intro → fight.
      const committed = next;
      setState((prev) => {
        if (!prev) return committed;
        const rank = { idle: 0, dialogue: 1, intro: 2, fight: 3, voidChase: 4, defeated: 5 } as const;
        const prevRank = rank[prev.bossPhase];
        const nextRank = rank[committed.bossPhase];
        if (prevRank > nextRank) {
          return {
            ...committed,
            bossPhase: prev.bossPhase,
            bossDialogueIndex: Math.max(prev.bossDialogueIndex, committed.bossDialogueIndex),
          };
        }
        if (prevRank === nextRank && prev.bossDialogueIndex > committed.bossDialogueIndex) {
          return { ...committed, bossDialogueIndex: prev.bossDialogueIndex };
        }
        return committed;
      });

      // ── Play sounds (synchronously, after state is computed) ──────────────
      for (const s of sfxQueue) {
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

      rafRef.current = requestAnimationFrame(loop);
    },
    [getState, setState, keys, jumpPressed, abilityPressed]
  );

  useEffect(() => {
    rafRef.current = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(rafRef.current); };
  }, [loop]);
}
