import React, { useEffect, useState } from 'react';
import {
  MugenAction,
  MugenFrame,
  PalettePreset,
  RigNode,
} from '../types/mugen';
import { renderAnimatedMugenFrame } from '../utils/spriteEngine';
import {
  Clock,
  Copy,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Sparkles,
  Trash2,
} from 'lucide-react';

interface AnimationTimelineDockProps {
  baseSprite: HTMLCanvasElement | null;
  rigNodes: RigNode[];
  activePalette: PalettePreset;
  currentAction: MugenAction;
  selectedFrameIdx: number;
  onSelectFrameIdx: (idx: number) => void;
  isPlaying: boolean;
  onTogglePlay: () => void;
  onDuplicateFrame: (idx: number) => void;
  onDeleteFrame: (idx: number) => void;
  onUpdateFrameTicks: (idx: number, ticks: number) => void;
}

export const AnimationTimelineDock: React.FC<AnimationTimelineDockProps> = ({
  baseSprite,
  rigNodes,
  activePalette,
  currentAction,
  selectedFrameIdx,
  onSelectFrameIdx,
  isPlaying,
  onTogglePlay,
  onDuplicateFrame,
  onDeleteFrame,
  onUpdateFrameTicks,
}) => {
  const [thumbUrls, setThumbUrls] = useState<Record<string, string>>({});

  // Render thumbnails for current action frames
  useEffect(() => {
    if (!baseSprite) return;
    const nextThumbs: Record<string, string> = {};
    for (const f of currentAction.frames) {
      const rendered = renderAnimatedMugenFrame(
        baseSprite,
        rigNodes,
        f.pose,
        activePalette
      );
      nextThumbs[f.id] = rendered.canvas.toDataURL('image/png');
    }
    setThumbUrls(nextThumbs);
  }, [baseSprite, rigNodes, currentAction, activePalette]);

  const currentFrame: MugenFrame =
    currentAction.frames[selectedFrameIdx] || currentAction.frames[0];

  return (
    <div className="h-[172px] bg-[#131722] border-t border-[#262F42] flex flex-col shrink-0 select-none">
      {/* Timeline Header Bar */}
      <div className="h-9 px-3 bg-[#0B0D13]/60 border-b border-[#262F42] flex items-center justify-between gap-4">
        {/* Left: Playback Transport */}
        <div className="flex items-center gap-1.5">
          <button
            onClick={onTogglePlay}
            className={`px-3 py-1 rounded text-xs font-bold flex items-center gap-1.5 transition ${
              isPlaying
                ? 'bg-[#FF3366] text-white shadow-[0_0_10px_rgba(255,51,102,0.5)]'
                : 'bg-[#00E5FF] text-[#0B0D13] hover:bg-[#00E5FF]/90'
            }`}
          >
            {isPlaying ? (
              <>
                <Pause className="w-3.5 h-3.5 fill-current" />
                Tạm Dừng
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5 fill-current" />
                Chạy Thử Animation
              </>
            )}
          </button>

          <button
            onClick={() =>
              onSelectFrameIdx(
                (selectedFrameIdx - 1 + currentAction.frames.length) %
                  currentAction.frames.length
              )
            }
            className="p-1.5 rounded bg-[#1C2230] hover:bg-[#262F42] border border-[#262F42] text-[#94A3B8] hover:text-white"
            title="Frame trước"
          >
            <SkipBack className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={() =>
              onSelectFrameIdx(
                (selectedFrameIdx + 1) % currentAction.frames.length
              )
            }
            className="p-1.5 rounded bg-[#1C2230] hover:bg-[#262F42] border border-[#262F42] text-[#94A3B8] hover:text-white"
            title="Frame kế tiếp"
          >
            <SkipForward className="w-3.5 h-3.5" />
          </button>

          <div className="ml-2 px-2 py-0.5 rounded bg-[#1C2230] border border-[#262F42] font-mono-tech text-[11px] text-[#F3F6FA]">
            FRAME {selectedFrameIdx + 1}/{currentAction.frames.length} •{' '}
            <span className="text-[#00E5FF]">
              [{currentFrame.group},{currentFrame.index}]
            </span>
          </div>
        </div>

        {/* Center: Active Frame Timing (MUGEN Ticks) */}
        <div className="flex items-center gap-2">
          <span className="text-[11px] text-[#94A3B8] flex items-center gap-1">
            <Clock className="w-3.5 h-3.5 text-[#F59E0B]" />
            Thời lượng Frame (MUGEN Ticks 1/60s):
          </span>
          <div className="flex items-center gap-1">
            <button
              onClick={() =>
                onUpdateFrameTicks(
                  selectedFrameIdx,
                  Math.max(1, currentFrame.ticks - 1)
                )
              }
              className="w-6 h-6 rounded bg-[#1C2230] hover:bg-[#262F42] border border-[#262F42] font-mono-tech text-xs text-white"
            >
              -
            </button>
            <span className="w-16 text-center font-mono-tech text-xs font-bold text-[#F59E0B]">
              {currentFrame.ticks} ticks
            </span>
            <button
              onClick={() =>
                onUpdateFrameTicks(
                  selectedFrameIdx,
                  Math.min(60, currentFrame.ticks + 1)
                )
              }
              className="w-6 h-6 rounded bg-[#1C2230] hover:bg-[#262F42] border border-[#262F42] font-mono-tech text-xs text-white"
            >
              +
            </button>
          </div>
        </div>

        {/* Right: Duplicate / Remove Frame */}
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => onDuplicateFrame(selectedFrameIdx)}
            className="px-2.5 py-1 rounded bg-[#1C2230] hover:bg-[#262F42] border border-[#262F42] text-xs font-medium text-[#F3F6FA] flex items-center gap-1 transition"
            title="Nhân bản Frame hiện tại để thêm cử động mới"
          >
            <Copy className="w-3.5 h-3.5 text-[#00E5FF]" />
            + Nhân Bản Frame
          </button>

          <button
            onClick={() => onDeleteFrame(selectedFrameIdx)}
            disabled={currentAction.frames.length <= 1}
            className="px-2 py-1 rounded bg-[#1C2230] hover:bg-[#EF4444]/20 disabled:opacity-40 border border-[#262F42] hover:border-[#EF4444] text-xs text-[#94A3B8] hover:text-[#EF4444] flex items-center gap-1 transition"
            title="Xóa Frame hiện tại"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Horizontal Frame Thumbnail Strip */}
      <div className="flex-1 px-3 py-2 flex items-center gap-2.5 overflow-x-auto">
        {currentAction.frames.map((frame, idx) => {
          const isSelected = idx === selectedFrameIdx;
          const hasClsn1 = frame.clsn1.length > 0;
          const hasClsn2 = frame.clsn2.length > 0;
          const hasVfx = frame.pose.vfxType !== 'none';

          return (
            <div
              key={frame.id}
              onClick={() => onSelectFrameIdx(idx)}
              className={`group relative w-28 h-full rounded-md border transition cursor-pointer flex flex-col overflow-hidden shrink-0 ${
                isSelected
                  ? 'bg-[#1C2230] border-[#00E5FF] shadow-[0_0_12px_rgba(0,229,255,0.22)]'
                  : 'bg-[#0B0D13] border-[#262F42] hover:border-[#526077]'
              }`}
            >
              {/* Top Mini Metadata */}
              <div className="px-2 py-1 bg-[#131722]/90 border-b border-[#262F42] flex items-center justify-between">
                <span
                  className={`font-mono-tech text-[10px] font-bold ${
                    isSelected ? 'text-[#00E5FF]' : 'text-[#94A3B8]'
                  }`}
                >
                  {frame.group},{frame.index}
                </span>
                <span className="font-mono-tech text-[10px] text-[#F59E0B]">
                  {frame.ticks}T
                </span>
              </div>

              {/* Thumbnail Preview */}
              <div className="flex-1 mugen-checkerboard-sm flex items-center justify-center overflow-hidden p-1">
                {thumbUrls[frame.id] && (
                  <img
                    src={thumbUrls[frame.id]}
                    alt={`Frame ${frame.group}_${frame.index}`}
                    className="w-full h-full object-contain pixelated-canvas"
                  />
                )}
              </div>

              {/* Bottom Status Indicators (CLSN1 / CLSN2 / VFX) */}
              <div className="px-1.5 py-0.5 bg-[#131722] border-t border-[#262F42] flex items-center justify-between">
                <div className="flex items-center gap-1">
                  {hasClsn2 && (
                    <span
                      className="w-2 h-2 rounded-full bg-[#3B82F6]"
                      title={`${frame.clsn2.length} Hurtbox (CLSN2)`}
                    />
                  )}
                  {hasClsn1 && (
                    <span
                      className="w-2 h-2 rounded-full bg-[#EF4444]"
                      title={`${frame.clsn1.length} Attack Hitbox (CLSN1)`}
                    />
                  )}
                  {hasVfx && (
                    <span title={`Hiệu ứng: ${frame.pose.vfxType}`}>
                      <Sparkles className="w-2.5 h-2.5 text-[#00E5FF]" />
                    </span>
                  )}
                </div>
                <span className="font-mono-tech text-[9px] text-[#526077]">
                  #{idx + 1}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
