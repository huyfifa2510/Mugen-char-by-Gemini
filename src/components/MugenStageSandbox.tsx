import React, { useEffect, useRef, useState } from 'react';
import {
  MugenAction,
  MugenCharMeta,
  PalettePreset,
  RigNode,
} from '../types/mugen';
import { renderAnimatedMugenFrame } from '../utils/spriteEngine';
import {
  Cpu,
  Eye,
  Flame,
  Gamepad2,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  Swords,
} from 'lucide-react';

interface MugenStageSandboxProps {
  baseSprite: HTMLCanvasElement | null;
  rigNodes: RigNode[];
  actions: MugenAction[];
  charMeta: MugenCharMeta;
  activePalette: PalettePreset;
}

interface HitSpark {
  x: number;
  y: number;
  life: number;
  maxLife: number;
  color: string;
  damage: number;
}

export const MugenStageSandbox: React.FC<MugenStageSandboxProps> = ({
  baseSprite,
  rigNodes,
  actions,
  charMeta,
  activePalette,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [showClsnBoxes, setShowClsnBoxes] = useState<boolean>(true);
  const [dummyAiActive, setDummyAiActive] = useState<boolean>(false);
  const [hudState, setHudState] = useState({
    p1Hp: charMeta.life,
    p2Hp: 1000,
    p1Power: 1500,
    comboCount: 0,
    comboDamage: 0,
    currentActionId: 0,
    currentFrameIdx: 0,
    lastMoveName: 'Idle Stance (0)',
  });

  // Pre-rendered frame cache so 60fps stage gameplay is silky smooth
  const frameCacheRef = useRef<
    Map<string, { canvas: HTMLCanvasElement; axisX: number; axisY: number }>
  >(new Map());

  useEffect(() => {
    if (!baseSprite) return;
    const cache = new Map<
      string,
      { canvas: HTMLCanvasElement; axisX: number; axisY: number }
    >();
    for (const act of actions) {
      for (const f of act.frames) {
        const rendered = renderAnimatedMugenFrame(
          baseSprite,
          rigNodes,
          f.pose,
          activePalette
        );
        cache.set(`${act.actionId}_${f.index}`, rendered);
      }
    }
    frameCacheRef.current = cache;
  }, [baseSprite, rigNodes, actions, activePalette]);

  // Mutable game state for 60fps loop
  const gameRef = useRef({
    p1X: 230,
    p1Y: 0,
    p1VelY: 0,
    p1Action: 0,
    p1FrameIdx: 0,
    p1TickTimer: 0,
    p1Hp: charMeta.life,
    p1Power: 1500,
    p1HitRegisteredThisMove: false,
    keys: { left: false, right: false, up: false, down: false },

    p2X: 520,
    p2Y: 0,
    p2VelX: 0,
    p2VelY: 0,
    p2Hp: 1000,
    p2HurtTimer: 0,
    p2AttackCooldown: 90,

    comboCount: 0,
    comboDamage: 0,
    comboResetTimer: 0,
    hitstopTicks: 0,
    screenShake: 0,
    sparks: [] as HitSpark[],
  });

  const triggerP1Move = (actionId: number, moveLabel: string) => {
    const g = gameRef.current;
    g.p1Action = actionId;
    g.p1FrameIdx = 0;
    g.p1TickTimer = 0;
    g.p1HitRegisteredThisMove = false;
    if (actionId === 40 && g.p1Y === 0) {
      g.p1VelY = -10.5;
    }
    setHudState((prev) => ({
      ...prev,
      currentActionId: actionId,
      currentFrameIdx: 0,
      lastMoveName: moveLabel,
    }));
  };

  const resetMatch = () => {
    const g = gameRef.current;
    g.p1X = 230;
    g.p1Y = 0;
    g.p1VelY = 0;
    g.p1Action = 0;
    g.p1FrameIdx = 0;
    g.p1Hp = charMeta.life;
    g.p1Power = 1500;
    g.p2X = 520;
    g.p2Y = 0;
    g.p2VelX = 0;
    g.p2VelY = 0;
    g.p2Hp = 1000;
    g.p2HurtTimer = 0;
    g.comboCount = 0;
    g.comboDamage = 0;
    setHudState({
      p1Hp: charMeta.life,
      p2Hp: 1000,
      p1Power: 1500,
      comboCount: 0,
      comboDamage: 0,
      currentActionId: 0,
      currentFrameIdx: 0,
      lastMoveName: 'Reset Match (0)',
    });
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        ['INPUT', 'TEXTAREA', 'SELECT'].includes(
          (e.target as HTMLElement)?.tagName || ''
        )
      ) {
        return;
      }
      const key = e.key.toLowerCase();
      const g = gameRef.current;
      if (key === 'a' || e.key === 'ArrowLeft') g.keys.left = true;
      if (key === 'd' || e.key === 'ArrowRight') g.keys.right = true;
      if (key === 'w' || e.key === 'ArrowUp') {
        g.keys.up = true;
        if (g.p1Y === 0 && [0, 20].includes(g.p1Action)) {
          triggerP1Move(40, 'Jump (ACT 40)');
        }
      }
      if (key === 's' || e.key === 'ArrowDown') g.keys.down = true;

      if (key === 'j') {
        if (g.keys.down) triggerP1Move(400, 'Đòn Ngồi Quét Chân (ACT 400)');
        else triggerP1Move(200, 'Đấm Thẳng Nhanh 5LP (ACT 200)');
      } else if (key === 'k') {
        triggerP1Move(210, 'Đá Vòng Cầu Mạnh 5HK (ACT 210)');
      } else if (key === 'u') {
        triggerP1Move(400, 'Đòn Ngồi Quét Chân 2LK (ACT 400)');
      } else if (key === 'l') {
        triggerP1Move(1000, `Tuyệt Chiêu: ${charMeta.specialName} (ACT 1000)`);
      } else if (key === 'h') {
        triggerP1Move(5000, 'Thử Trúng Đòn (ACT 5000)');
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      const g = gameRef.current;
      if (key === 'a' || e.key === 'ArrowLeft') g.keys.left = false;
      if (key === 'd' || e.key === 'ArrowRight') g.keys.right = false;
      if (key === 'w' || e.key === 'ArrowUp') g.keys.up = false;
      if (key === 's' || e.key === 'ArrowDown') g.keys.down = false;
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [charMeta.specialName]);

  useEffect(() => {
    let animId = 0;
    const groundY = 350;

    const tick = () => {
      const canvas = canvasRef.current;
      if (!canvas) {
        animId = requestAnimationFrame(tick);
        return;
      }
      const ctx = canvas.getContext('2d')!;
      ctx.imageSmoothingEnabled = false;
      const g = gameRef.current;

      // Hitstop freeze for authentic fighting game impact
      if (g.hitstopTicks > 0) {
        g.hitstopTicks--;
      } else {
        // Movement when in Idle/Walk/Air
        if ([0, 20, 40].includes(g.p1Action)) {
          if (g.keys.right) {
            g.p1X = Math.min(690, g.p1X + charMeta.walkFwd * 1.4);
            if (g.p1Y === 0 && g.p1Action !== 20) {
              g.p1Action = 20;
              g.p1FrameIdx = 0;
            }
          } else if (g.keys.left) {
            g.p1X = Math.max(70, g.p1X + charMeta.walkBack * 1.4);
            if (g.p1Y === 0 && g.p1Action !== 20) {
              g.p1Action = 20;
              g.p1FrameIdx = 0;
            }
          } else if (g.p1Y === 0 && g.p1Action === 20) {
            g.p1Action = 0;
            g.p1FrameIdx = 0;
          }
        }

        // Jump physics
        if (g.p1Y < 0 || g.p1VelY !== 0) {
          g.p1Y += g.p1VelY;
          g.p1VelY += 0.58;
          if (g.p1Y >= 0) {
            g.p1Y = 0;
            g.p1VelY = 0;
            if (g.p1Action === 40) {
              g.p1Action = 0;
              g.p1FrameIdx = 0;
            }
          }
        }

        // Advance P1 MUGEN Action Frame
        const actObj =
          actions.find((a) => a.actionId === g.p1Action) || actions[0];
        const currFrame =
          actObj.frames[g.p1FrameIdx] || actObj.frames[0];

        g.p1TickTimer++;
        const maxTicks = currFrame.ticks > 0 ? currFrame.ticks : 8;
        if (g.p1TickTimer >= maxTicks) {
          g.p1TickTimer = 0;
          if (g.p1FrameIdx + 1 < actObj.frames.length) {
            g.p1FrameIdx++;
          } else if (actObj.loop) {
            g.p1FrameIdx = 0;
          } else {
            g.p1Action = 0;
            g.p1FrameIdx = 0;
          }
        }

        // Check CLSN1 (P1 Attack Box) vs CLSN2 (P2 Hurtbox)
        const p2Hurtbox = {
          left: g.p2X - 34,
          top: groundY + g.p2Y - 178,
          right: g.p2X + 34,
          bottom: groundY + g.p2Y,
        };

        if (!g.p1HitRegisteredThisMove && currFrame.clsn1.length > 0) {
          for (const box of currFrame.clsn1) {
            const worldClsn1 = {
              left: g.p1X + currFrame.offsetX + box.left,
              top: groundY + g.p1Y + currFrame.offsetY + box.top,
              right: g.p1X + currFrame.offsetX + box.right,
              bottom: groundY + g.p1Y + currFrame.offsetY + box.bottom,
            };

            const overlaps =
              worldClsn1.left < p2Hurtbox.right &&
              worldClsn1.right > p2Hurtbox.left &&
              worldClsn1.top < p2Hurtbox.bottom &&
              worldClsn1.bottom > p2Hurtbox.top;

            if (overlaps) {
              g.p1HitRegisteredThisMove = true;
              const dmg =
                g.p1Action === 1000
                  ? 125
                  : g.p1Action === 210
                  ? 75
                  : g.p1Action === 400
                  ? 50
                  : 35;

              g.p2Hp = Math.max(0, g.p2Hp - dmg);
              if (g.p2Hp === 0) g.p2Hp = 1000; // Auto refill training dummy after KO
              g.p1Power = Math.min(3000, g.p1Power + dmg * 2);
              g.p2HurtTimer = g.p1Action === 1000 ? 26 : 16;
              g.p2VelX = g.p1Action === 1000 ? 9.5 : g.p1Action === 210 ? 6.5 : 3.8;
              if (g.p1Action === 1000 || g.p1Action === 400) {
                g.p2VelY = -5.5;
              }
              g.comboCount++;
              g.comboDamage += dmg;
              g.comboResetTimer = 75;
              g.hitstopTicks = g.p1Action === 1000 ? 8 : 5;
              g.screenShake = g.p1Action === 1000 ? 8 : 4;

              g.sparks.push({
                x: (worldClsn1.right + p2Hurtbox.left) / 2,
                y: (worldClsn1.top + worldClsn1.bottom) / 2,
                life: 0,
                maxLife: 14,
                color: g.p1Action === 1000 ? '#00E5FF' : '#FF3366',
                damage: dmg,
              });

              setHudState({
                p1Hp: g.p1Hp,
                p2Hp: g.p2Hp,
                p1Power: g.p1Power,
                comboCount: g.comboCount,
                comboDamage: g.comboDamage,
                currentActionId: g.p1Action,
                currentFrameIdx: g.p1FrameIdx,
                lastMoveName: `${actObj.viName} [HIT!]`,
              });
              break;
            }
          }
        }

        // Update P2 Dummy Physics
        if (g.p2HurtTimer > 0) {
          g.p2HurtTimer--;
        }
        g.p2X = Math.min(720, Math.max(140, g.p2X + g.p2VelX));
        g.p2VelX *= 0.82;
        if (g.p2Y < 0 || g.p2VelY !== 0) {
          g.p2Y += g.p2VelY;
          g.p2VelY += 0.55;
          if (g.p2Y >= 0) {
            g.p2Y = 0;
            g.p2VelY = 0;
          }
        }

        // Optional P2 AI Counter-attack or approach
        if (dummyAiActive && g.p2HurtTimer === 0) {
          const dist = g.p2X - g.p1X;
          if (dist > 110) {
            g.p2X -= 1.8;
          } else if (dist < 75) {
            g.p2X += 1.5;
          }
          g.p2AttackCooldown--;
          if (g.p2AttackCooldown <= 0 && Math.abs(dist) < 115) {
            g.p2AttackCooldown = 95;
            triggerP1Move(5000, 'Trúng Đòn Của P2 (ACT 5000)');
            g.p1Hp = Math.max(100, g.p1Hp - 45);
            g.sparks.push({
              x: g.p1X + 15,
              y: groundY - 110,
              life: 0,
              maxLife: 12,
              color: '#F59E0B',
              damage: 45,
            });
          }
        }

        if (g.comboResetTimer > 0) {
          g.comboResetTimer--;
          if (g.comboResetTimer === 0) {
            g.comboCount = 0;
            g.comboDamage = 0;
            setHudState((prev) => ({ ...prev, comboCount: 0, comboDamage: 0 }));
          }
        }
      }

      // Render Stage Background
      const cw = canvas.width;
      const ch = canvas.height;
      ctx.save();
      if (g.screenShake > 0) {
        const sx = (Math.random() - 0.5) * g.screenShake * 2;
        const sy = (Math.random() - 0.5) * g.screenShake * 2;
        ctx.translate(sx, sy);
        g.screenShake = Math.max(0, g.screenShake - 1);
      }

      // Cyber Arcade Dojo Stage Sky
      const skyGrad = ctx.createLinearGradient(0, 0, 0, groundY);
      skyGrad.addColorStop(0, '#090D16');
      skyGrad.addColorStop(0.6, '#131B2E');
      skyGrad.addColorStop(1, '#1E293B');
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, cw, groundY);

      // Perspective Arcade Stage Grid Floor
      const floorGrad = ctx.createLinearGradient(0, groundY, 0, ch);
      floorGrad.addColorStop(0, '#1C2539');
      floorGrad.addColorStop(1, '#0B0D13');
      ctx.fillStyle = floorGrad;
      ctx.fillRect(0, groundY, cw, ch - groundY);

      // Floor Horizon Line & Perspective Lines
      ctx.strokeStyle = '#00E5FF';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, groundY);
      ctx.lineTo(cw, groundY);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(0, 229, 255, 0.18)';
      ctx.lineWidth = 1;
      for (let i = -6; i <= 6; i++) {
        ctx.beginPath();
        ctx.moveTo(cw / 2 + i * 65, groundY);
        ctx.lineTo(cw / 2 + i * 145, ch);
        ctx.stroke();
      }

      // Draw P2 Training Dummy (Right side, facing left)
      const p2ScreenX = Math.round(g.p2X);
      const p2ScreenY = Math.round(groundY + g.p2Y);

      // P2 Ground Shadow
      ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
      ctx.beginPath();
      ctx.ellipse(p2ScreenX, groundY + 4, 34, 8, 0, 0, Math.PI * 2);
      ctx.fill();

      // P2 Sprite (Mirrored Sandbag Cyber Fighter)
      const p2Cache =
        frameCacheRef.current.get(
          g.p2HurtTimer > 0 ? '5000_1' : '0_0'
        ) || frameCacheRef.current.values().next().value;

      if (p2Cache) {
        ctx.save();
        ctx.translate(p2ScreenX, p2ScreenY);
        ctx.scale(-1, 1); // Facing left toward P1
        if (g.p2HurtTimer > 0 && g.p2HurtTimer % 2 === 0) {
          ctx.filter = 'brightness(1.8) sepia(1) hue-rotate(-30deg)';
        } else {
          ctx.filter = 'grayscale(0.55) hue-rotate(160deg)';
        }
        ctx.drawImage(
          p2Cache.canvas,
          -p2Cache.axisX,
          -p2Cache.axisY
        );
        ctx.restore();
      }

      if (showClsnBoxes) {
        // P2 Hurtbox (CLSN2 Blue)
        ctx.fillStyle = 'rgba(59, 130, 246, 0.20)';
        ctx.strokeStyle = '#3B82F6';
        ctx.lineWidth = 1.5;
        ctx.fillRect(p2ScreenX - 34, p2ScreenY - 178, 68, 178);
        ctx.strokeRect(p2ScreenX - 34, p2ScreenY - 178, 68, 178);
      }

      // Draw P1 (User's Single-Image MUGEN Character!)
      const actObj =
        actions.find((a) => a.actionId === g.p1Action) || actions[0];
      const currFrame =
        actObj.frames[g.p1FrameIdx] || actObj.frames[0];
      const p1Rendered = frameCacheRef.current.get(
        `${actObj.actionId}_${currFrame.index}`
      );

      const p1ScreenX = Math.round(g.p1X + currFrame.offsetX);
      const p1ScreenY = Math.round(groundY + g.p1Y + currFrame.offsetY);

      // P1 Ground Shadow
      ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
      ctx.beginPath();
      ctx.ellipse(g.p1X, groundY + 4, 38, 9, 0, 0, Math.PI * 2);
      ctx.fill();

      if (p1Rendered) {
        ctx.drawImage(
          p1Rendered.canvas,
          p1ScreenX - p1Rendered.axisX,
          p1ScreenY - p1Rendered.axisY
        );
      }

      // Draw P1 CLSN2 (Blue Hurtboxes) & CLSN1 (Red Attack Hitboxes) + (0,0) Axis
      if (showClsnBoxes) {
        for (const box of currFrame.clsn2) {
          const bx = p1ScreenX + box.left;
          const by = p1ScreenY + box.top;
          const bw = box.right - box.left;
          const bh = box.bottom - box.top;
          ctx.fillStyle = 'rgba(59, 130, 246, 0.22)';
          ctx.strokeStyle = '#3B82F6';
          ctx.lineWidth = 1.5;
          ctx.fillRect(bx, by, bw, bh);
          ctx.strokeRect(bx, by, bw, bh);
        }
        for (const box of currFrame.clsn1) {
          const bx = p1ScreenX + box.left;
          const by = p1ScreenY + box.top;
          const bw = box.right - box.left;
          const bh = box.bottom - box.top;
          ctx.fillStyle = 'rgba(239, 68, 68, 0.30)';
          ctx.strokeStyle = '#EF4444';
          ctx.lineWidth = 2;
          ctx.fillRect(bx, by, bw, bh);
          ctx.strokeRect(bx, by, bw, bh);
        }

        // Ground Axis Crosshair (0,0)
        ctx.strokeStyle = '#10B981';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(p1ScreenX - 8, p1ScreenY);
        ctx.lineTo(p1ScreenX + 8, p1ScreenY);
        ctx.moveTo(p1ScreenX, p1ScreenY - 8);
        ctx.lineTo(p1ScreenX, p1ScreenY + 8);
        ctx.stroke();
      }

      // Render Hit Sparks & Floating Damage Numbers
      for (let i = g.sparks.length - 1; i >= 0; i--) {
        const sp = g.sparks[i];
        sp.life++;
        const progress = sp.life / sp.maxLife;
        const radius = 12 + progress * 38;

        ctx.save();
        ctx.strokeStyle = sp.color;
        ctx.lineWidth = Math.max(1, 5 * (1 - progress));
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, radius, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 16px "Chakra Petch", sans-serif';
        ctx.fillText(`-${sp.damage}`, sp.x - 14, sp.y - 16 - progress * 24);
        ctx.restore();

        if (sp.life >= sp.maxLife) {
          g.sparks.splice(i, 1);
        }
      }

      ctx.restore();
      animId = requestAnimationFrame(tick);
    };

    animId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(animId);
  }, [actions, charMeta.walkFwd, charMeta.walkBack, showClsnBoxes, dummyAiActive]);

  return (
    <div className="relative w-full h-full flex flex-col bg-[#0B0D13] select-none overflow-hidden">
      {/* Top Arcade Lifebar & Match HUD Overlay */}
      <div className="px-4 py-2.5 bg-[#131722]/90 border-b border-[#262F42] flex items-center justify-between gap-4 z-10">
        {/* P1 Lifebar */}
        <div className="flex-1">
          <div className="flex items-center justify-between text-xs mb-1">
            <span className="font-display font-bold text-[#F3F6FA] tracking-wide uppercase flex items-center gap-1.5">
              <span className="px-1.5 py-0.5 rounded bg-[#FF3366] text-[10px] text-white font-mono-tech">
                P1
              </span>
              {charMeta.displayName}
            </span>
            <span className="font-mono-tech text-[11px] text-[#00E5FF]">
              HP {hudState.p1Hp}/{charMeta.life}
            </span>
          </div>
          <div className="h-3 w-full bg-[#0B0D13] rounded-sm border border-[#262F42] overflow-hidden p-0.5">
            <div
              className="h-full bg-gradient-to-r from-[#FF3366] to-[#F59E0B] transition-all duration-150"
              style={{
                width: `${Math.max(5, (hudState.p1Hp / charMeta.life) * 100)}%`,
              }}
            />
          </div>
        </div>

        {/* Arcade Match Timer Badge */}
        <div className="px-3 py-1 rounded bg-[#1C2230] border border-[#262F42] text-center shrink-0">
          <div className="text-[9px] font-mono-tech text-[#94A3B8] uppercase">
            TIME
          </div>
          <div className="font-display font-bold text-lg leading-none text-[#F59E0B]">
            99
          </div>
        </div>

        {/* P2 Dummy Lifebar */}
        <div className="flex-1">
          <div className="flex items-center justify-between text-xs mb-1">
            <span className="font-mono-tech text-[11px] text-[#94A3B8]">
              HP {hudState.p2Hp}/1000
            </span>
            <span className="font-display font-bold text-[#94A3B8] tracking-wide uppercase flex items-center gap-1.5">
              TRAINING SANDBAG
              <span className="px-1.5 py-0.5 rounded bg-[#3B82F6] text-[10px] text-white font-mono-tech">
                P2
              </span>
            </span>
          </div>
          <div className="h-3 w-full bg-[#0B0D13] rounded-sm border border-[#262F42] overflow-hidden p-0.5">
            <div
              className="h-full bg-gradient-to-l from-[#3B82F6] to-[#00E5FF] transition-all duration-150 ml-auto"
              style={{ width: `${(hudState.p2Hp / 1000) * 100}%` }}
            />
          </div>
        </div>
      </div>

      {/* Main Stage Canvas Container */}
      <div className="relative flex-1 flex items-center justify-center bg-[#090B10] overflow-hidden">
        <canvas
          ref={canvasRef}
          width={780}
          height={410}
          className="w-full h-full object-contain pixelated-canvas"
        />

        {/* Floating Combo Banner */}
        {hudState.comboCount > 0 && (
          <div className="absolute left-6 top-8 pointer-events-none animate-bounce">
            <div className="px-3.5 py-1.5 rounded bg-[#FF3366]/90 border border-white/30 shadow-lg">
              <div className="font-display font-bold text-2xl text-white italic leading-none">
                {hudState.comboCount} HIT{hudState.comboCount > 1 ? 'S' : ''}!
              </div>
              <div className="font-mono-tech text-[11px] text-[#FDE047]">
                {hudState.comboDamage} TOTAL DMG
              </div>
            </div>
          </div>
        )}

        {/* Top-Right Stage Controls */}
        <div className="absolute right-3 top-3 flex items-center gap-1.5">
          <button
            onClick={() => setShowClsnBoxes((v) => !v)}
            className={`px-2.5 py-1.5 rounded text-xs font-medium flex items-center gap-1.5 border transition ${
              showClsnBoxes
                ? 'bg-[#1C2230] border-[#00E5FF] text-[#00E5FF]'
                : 'bg-[#131722]/80 border-[#262F42] text-[#94A3B8]'
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            {showClsnBoxes ? 'Đang Hiện CLSN1/CLSN2' : 'Ẩn Hitbox'}
          </button>

          <button
            onClick={() => setDummyAiActive((v) => !v)}
            className={`px-2.5 py-1.5 rounded text-xs font-medium flex items-center gap-1.5 border transition ${
              dummyAiActive
                ? 'bg-[#FF3366]/20 border-[#FF3366] text-[#FF3366]'
                : 'bg-[#131722]/80 border-[#262F42] text-[#94A3B8]'
            }`}
          >
            <Cpu className="w-3.5 h-3.5" />
            {dummyAiActive ? 'P2 AI: Đánh Trả' : 'P2: Đứng Yên Tập Combo'}
          </button>

          <button
            onClick={resetMatch}
            className="px-2.5 py-1.5 rounded text-xs font-medium flex items-center gap-1 bg-[#131722]/80 border border-[#262F42] text-[#F3F6FA] hover:border-[#00E5FF] transition"
            title="Đặt lại vị trí sân đấu"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </button>
        </div>

        {/* Bottom-Left Super Power Gauge */}
        <div className="absolute left-4 bottom-3 w-56 bg-[#131722]/90 border border-[#262F42] rounded p-2">
          <div className="flex items-center justify-between text-[10px] font-mono-tech mb-1">
            <span className="text-[#F59E0B] font-bold">
              SUPER METER LV.{Math.floor(hudState.p1Power / 1000)}
            </span>
            <span className="text-[#94A3B8]">{hudState.p1Power} / 3000</span>
          </div>
          <div className="h-2 w-full bg-[#0B0D13] rounded overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-[#00E5FF] via-[#3B82F6] to-[#F59E0B] transition-all"
              style={{ width: `${(hudState.p1Power / 3000) * 100}%` }}
            />
          </div>
        </div>
      </div>

      {/* Bottom Interactive Arcade Fightstick Deck (Click or use Keyboard!) */}
      <div className="px-4 py-2.5 bg-[#131722] border-t border-[#262F42] flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <span className="text-[11px] text-[#94A3B8] flex items-center gap-1 mr-1">
            <Gamepad2 className="w-3.5 h-3.5 text-[#00E5FF]" />
            Phím / Click:
          </span>
          <button
            onMouseDown={() => (gameRef.current.keys.left = true)}
            onMouseUp={() => (gameRef.current.keys.left = false)}
            onMouseLeave={() => (gameRef.current.keys.left = false)}
            className="px-2.5 py-1 rounded bg-[#1C2230] hover:bg-[#262F42] border border-[#262F42] text-xs font-mono-tech text-[#F3F6FA]"
          >
            ← Lùi (A)
          </button>
          <button
            onClick={() => triggerP1Move(40, 'Nhảy (ACT 40)')}
            className="px-2.5 py-1 rounded bg-[#1C2230] hover:bg-[#262F42] border border-[#262F42] text-xs font-mono-tech text-[#F3F6FA]"
          >
            ↑ Nhảy (W)
          </button>
          <button
            onMouseDown={() => (gameRef.current.keys.right = true)}
            onMouseUp={() => (gameRef.current.keys.right = false)}
            onMouseLeave={() => (gameRef.current.keys.right = false)}
            className="px-2.5 py-1 rounded bg-[#1C2230] hover:bg-[#262F42] border border-[#262F42] text-xs font-mono-tech text-[#F3F6FA]"
          >
            → Tiến (D)
          </button>
        </div>

        {/* Arcade Action Buttons */}
        <div className="flex items-center gap-1.5 flex-wrap">
          <button
            onClick={() => triggerP1Move(200, 'Đấm Nhanh 5LP (ACT 200)')}
            className="px-3 py-1 rounded bg-[#00E5FF]/15 hover:bg-[#00E5FF]/25 border border-[#00E5FF]/50 text-xs font-semibold text-[#00E5FF] flex items-center gap-1 transition"
          >
            <Swords className="w-3.5 h-3.5" />
            [J] Đấm 5LP (200)
          </button>
          <button
            onClick={() => triggerP1Move(210, 'Đá Vòng Cầu 5HK (ACT 210)')}
            className="px-3 py-1 rounded bg-[#FF3366]/15 hover:bg-[#FF3366]/25 border border-[#FF3366]/50 text-xs font-semibold text-[#FF3366] flex items-center gap-1 transition"
          >
            <Flame className="w-3.5 h-3.5" />
            [K] Đá Mạnh 5HK (210)
          </button>
          <button
            onClick={() => triggerP1Move(400, 'Quét Chân Thấp 2LK (ACT 400)')}
            className="px-3 py-1 rounded bg-[#10B981]/15 hover:bg-[#10B981]/25 border border-[#10B981]/50 text-xs font-semibold text-[#10B981] flex items-center gap-1 transition"
          >
            [U] Quét Chân (400)
          </button>
          <button
            onClick={() =>
              triggerP1Move(1000, `Tuyệt Chiêu: ${charMeta.specialName} (1000)`)
            }
            className="px-3 py-1 rounded bg-[#F59E0B]/20 hover:bg-[#F59E0B]/30 border border-[#F59E0B] text-xs font-bold text-[#F59E0B] flex items-center gap-1 transition shadow-sm"
          >
            <Sparkles className="w-3.5 h-3.5" />
            [L] Tuyệt Chiêu 236P (1000)
          </button>
          <button
            onClick={() => triggerP1Move(5000, 'Thử Bị Đánh (ACT 5000)')}
            className="px-2.5 py-1 rounded bg-[#1C2230] hover:bg-[#262F42] border border-[#262F42] text-xs text-[#94A3B8] flex items-center gap-1"
          >
            <ShieldAlert className="w-3.5 h-3.5 text-[#EF4444]" />
            [H] Hurt
          </button>
        </div>
      </div>
    </div>
  );
};
