import React, { useEffect, useRef, useState } from 'react';
import {
  ClsnBox,
  MugenAction,
  MugenCharMeta,
  MugenFrame,
  PalettePreset,
  PipelineStep,
  RigNode,
  RigNodeId,
  SpriteProcessConfig,
} from '../types/mugen';
import { renderAnimatedMugenFrame } from '../utils/spriteEngine';
import { MugenStageSandbox } from './MugenStageSandbox';
import {
  Bone,
  Crosshair,
  Eraser,
  Eye,
  Gamepad2,
  Layers,
  Move,
  Pipette,
  RotateCcw,
  Shield,
  Sparkles,
  Swords,
  Upload,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';

export type CanvasToolMode =
  | 'pan-offset'
  | 'eyedropper'
  | 'eraser'
  | 'rig-pin'
  | 'draw-clsn1'
  | 'draw-clsn2';

interface StudioCanvasViewportProps {
  activeStep: PipelineStep;
  sourceImage: HTMLImageElement | null;
  processedSprite: HTMLCanvasElement | null;
  processConfig: SpriteProcessConfig;
  onUpdateProcessConfig: (partial: Partial<SpriteProcessConfig>) => void;
  manualMaskCanvas: HTMLCanvasElement | null;
  onClearManualMask: () => void;
  onMaskUpdated: () => void;
  rigNodes: RigNode[];
  onUpdateRigNodes: (nodes: RigNode[]) => void;
  onAutoFitRig: () => void;
  currentAction: MugenAction;
  currentFrame: MugenFrame;
  prevFrame: MugenFrame | null;
  onUpdateCurrentFrame: (updater: (f: MugenFrame) => MugenFrame) => void;
  isPlayingAnim: boolean;
  activePalette: PalettePreset;
  charMeta: MugenCharMeta;
  allActions: MugenAction[];
  onUploadFileTrigger: () => void;
  onFileDropped: (file: File) => void;
  sandboxActive: boolean;
  onToggleSandbox: (active: boolean) => void;
}

export const StudioCanvasViewport: React.FC<StudioCanvasViewportProps> = ({
  activeStep,
  sourceImage,
  processedSprite,
  onUpdateProcessConfig,
  manualMaskCanvas,
  onClearManualMask,
  onMaskUpdated,
  rigNodes,
  onUpdateRigNodes,
  onAutoFitRig,
  currentAction,
  currentFrame,
  prevFrame,
  onUpdateCurrentFrame,
  isPlayingAnim,
  activePalette,
  charMeta,
  allActions,
  onUploadFileTrigger,
  onFileDropped,
  sandboxActive,
  onToggleSandbox,
}) => {
  const displayCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const [zoom, setZoom] = useState<number>(1.45);
  const [showOnionSkin, setShowOnionSkin] = useState<boolean>(true);
  const [showRigOverlay, setShowRigOverlay] = useState<boolean>(true);
  const [showOriginalCompare, setShowOriginalCompare] = useState<boolean>(false);
  const [isDraggingOver, setIsDraggingOver] = useState<boolean>(false);
  const [activeTool, setActiveTool] = useState<CanvasToolMode>('pan-offset');
  const [cursorCoords, setCursorCoords] = useState<{ x: number; y: number }>({
    x: 0,
    y: 0,
  });
  const [draggingRigId, setDraggingRigId] = useState<RigNodeId | null>(null);
  const [isErasing, setIsErasing] = useState<boolean>(false);
  const [eraserSize, setEraserSize] = useState<number>(14);

  // Box drawing state for CLSN1 / CLSN2
  const [boxDragStart, setBoxDragStart] = useState<{ x: number; y: number } | null>(
    null
  );
  const [boxDragCurr, setBoxDragCurr] = useState<{ x: number; y: number } | null>(
    null
  );
  const [offsetDragStart, setOffsetDragStart] = useState<{
    mouseX: number;
    mouseY: number;
    origX: number;
    origY: number;
  } | null>(null);

  // Automatically pick most helpful default tool when changing pipeline step
  useEffect(() => {
    if (activeStep === 'import') {
      setActiveTool('eyedropper');
    } else if (activeStep === 'rig') {
      setActiveTool('rig-pin');
      setShowRigOverlay(true);
    } else if (activeStep === 'hitbox') {
      setActiveTool(
        currentAction.actionId >= 200 && currentAction.actionId < 5000
          ? 'draw-clsn1'
          : 'draw-clsn2'
      );
    } else {
      setActiveTool('pan-offset');
    }
  }, [activeStep, currentAction.actionId]);

  const CW = 680;
  const CH = 440;
  const originX = Math.round(CW / 2);
  const originY = Math.round(CH - 68);

  // Render the main studio canvas
  useEffect(() => {
    if (sandboxActive) return;
    const canvas = displayCanvasRef.current;
    if (!canvas || !processedSprite) return;
    const ctx = canvas.getContext('2d')!;
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, CW, CH);

    // 1. Draw Ground Plane Grid & Axis (0,0) Crosshair
    ctx.save();
    // Subtle coordinate grid lines
    ctx.strokeStyle = 'rgba(38, 47, 66, 0.55)';
    ctx.lineWidth = 1;
    const gridStep = Math.round(25 * zoom);
    for (let x = originX % gridStep; x < CW; x += gridStep) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, CH);
      ctx.stroke();
    }
    for (let y = originY % gridStep; y < CH; y += gridStep) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(CW, y);
      ctx.stroke();
    }

    // Ground Floor Shadow Line (Y = 0)
    ctx.strokeStyle = 'rgba(16, 185, 129, 0.55)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, originY);
    ctx.lineTo(CW, originY);
    ctx.stroke();

    // Vertical Center Axis Line (X = 0)
    ctx.strokeStyle = 'rgba(16, 185, 129, 0.35)';
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(originX, 0);
    ctx.lineTo(originX, CH);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    // If user is in Step 1 (Import) or Rig Pin Editing mode (not playing animation), show the static cleaned sprite so pins/eyedropper align 1:1
    const showStaticBase =
      activeStep === 'import' ||
      (activeStep === 'rig' && activeTool === 'rig-pin' && !isPlayingAnim);

    if (showStaticBase) {
      const sw = processedSprite.width * zoom;
      const sh = processedSprite.height * zoom;
      const drawX = Math.round(originX - sw / 2);
      const drawY = Math.round(originY - sh);

      if (showOriginalCompare && sourceImage) {
        ctx.save();
        ctx.globalAlpha = 0.95;
        ctx.drawImage(sourceImage, drawX, drawY, sw, sh);
        ctx.restore();
      } else {
        ctx.drawImage(processedSprite, drawX, drawY, sw, sh);
      }

      // If in Rig step and showRigOverlay is true, draw 2D Skeleton Bones & Draggable Joints
      if (activeStep === 'rig' && showRigOverlay) {
        ctx.save();
        // Draw parent-child bone connections
        for (const node of rigNodes) {
          if (node.parent) {
            const parent = rigNodes.find((n) => n.id === node.parent);
            if (parent) {
              const x1 = drawX + parent.x * sw;
              const y1 = drawY + parent.y * sh;
              const x2 = drawX + node.x * sw;
              const y2 = drawY + node.y * sh;

              ctx.strokeStyle = 'rgba(0, 229, 255, 0.85)';
              ctx.lineWidth = 2.5;
              ctx.beginPath();
              ctx.moveTo(x1, y1);
              ctx.lineTo(x2, y2);
              ctx.stroke();
            }
          }
        }

        // Draw joint handles
        for (const node of rigNodes) {
          const jx = drawX + node.x * sw;
          const jy = drawY + node.y * sh;

          ctx.fillStyle = '#0B0D13';
          ctx.beginPath();
          ctx.arc(jx, jy, 8, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = node.color;
          ctx.beginPath();
          ctx.arc(jx, jy, 5.5, 0, Math.PI * 2);
          ctx.fill();

          ctx.strokeStyle = '#FFFFFF';
          ctx.lineWidth = 1.5;
          ctx.stroke();

          // Joint technical label pill
          ctx.fillStyle = 'rgba(11, 13, 19, 0.85)';
          ctx.fillRect(jx + 9, jy - 8, 44, 15);
          ctx.fillStyle = '#F3F6FA';
          ctx.font = 'bold 9px "JetBrains Mono", monospace';
          ctx.fillText(node.shortLabel, jx + 12, jy + 3);
        }
        ctx.restore();
      }
    } else {
      // Render Animated MUGEN Frame (with Onion Skinning & CLSN1/CLSN2 boxes!)
      if (showOnionSkin && prevFrame && !isPlayingAnim) {
        const prevRendered = renderAnimatedMugenFrame(
          processedSprite,
          rigNodes,
          prevFrame.pose,
          activePalette
        );
        const pw = prevRendered.canvas.width * zoom;
        const ph = prevRendered.canvas.height * zoom;
        const px = Math.round(
          originX + (prevFrame.offsetX - prevRendered.axisX) * zoom
        );
        const py = Math.round(
          originY + (prevFrame.offsetY - prevRendered.axisY) * zoom
        );

        ctx.save();
        ctx.globalAlpha = 0.25;
        ctx.filter = 'hue-rotate(150deg) brightness(1.3)';
        ctx.drawImage(prevRendered.canvas, px, py, pw, ph);
        ctx.restore();
      }

      const rendered = renderAnimatedMugenFrame(
        processedSprite,
        rigNodes,
        currentFrame.pose,
        activePalette
      );
      const rw = rendered.canvas.width * zoom;
      const rh = rendered.canvas.height * zoom;
      const rx = Math.round(
        originX + (currentFrame.offsetX - rendered.axisX) * zoom
      );
      const ry = Math.round(
        originY + (currentFrame.offsetY - rendered.axisY) * zoom
      );

      // Ground character shadow oval
      ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
      ctx.beginPath();
      ctx.ellipse(
        originX + currentFrame.offsetX * zoom,
        originY + 3,
        42 * zoom,
        9 * zoom,
        0,
        0,
        Math.PI * 2
      );
      ctx.fill();

      ctx.drawImage(rendered.canvas, rx, ry, rw, rh);

      // Draw CLSN2 (Blue Body Hurtboxes) and CLSN1 (Red Attack Hitboxes) in Step 3 & Step 4
      if (activeStep === 'hitbox' || activeStep === 'export') {
        const frameAxisScreenX = originX + currentFrame.offsetX * zoom;
        const frameAxisScreenY = originY + currentFrame.offsetY * zoom;

        // CLSN2 Hurtboxes (Blue)
        currentFrame.clsn2.forEach((box, idx) => {
          const bx = frameAxisScreenX + box.left * zoom;
          const by = frameAxisScreenY + box.top * zoom;
          const bw = (box.right - box.left) * zoom;
          const bh = (box.bottom - box.top) * zoom;

          ctx.fillStyle = 'rgba(59, 130, 246, 0.20)';
          ctx.strokeStyle = '#3B82F6';
          ctx.lineWidth = 1.75;
          ctx.fillRect(bx, by, bw, bh);
          ctx.strokeRect(bx, by, bw, bh);

          ctx.fillStyle = '#3B82F6';
          ctx.font = 'bold 10px "JetBrains Mono", monospace';
          ctx.fillText(`CLSN2[${idx}]`, bx + 4, by + 12);
        });

        // CLSN1 Attack Hitboxes (Crimson Red)
        currentFrame.clsn1.forEach((box, idx) => {
          const bx = frameAxisScreenX + box.left * zoom;
          const by = frameAxisScreenY + box.top * zoom;
          const bw = (box.right - box.left) * zoom;
          const bh = (box.bottom - box.top) * zoom;

          ctx.fillStyle = 'rgba(239, 68, 68, 0.26)';
          ctx.strokeStyle = '#EF4444';
          ctx.lineWidth = 2;
          ctx.fillRect(bx, by, bw, bh);
          ctx.strokeRect(bx, by, bw, bh);

          ctx.fillStyle = '#EF4444';
          ctx.font = 'bold 10px "JetBrains Mono", monospace';
          ctx.fillText(`CLSN1[${idx}] ATK`, bx + 4, by + 12);
        });

        // Active rubber-band box being drawn by user right now
        if (boxDragStart && boxDragCurr) {
          const isClsn1 = activeTool === 'draw-clsn1';
          const left = Math.min(boxDragStart.x, boxDragCurr.x);
          const top = Math.min(boxDragStart.y, boxDragCurr.y);
          const w = Math.abs(boxDragCurr.x - boxDragStart.x);
          const h = Math.abs(boxDragCurr.y - boxDragStart.y);

          ctx.fillStyle = isClsn1
            ? 'rgba(239, 68, 68, 0.32)'
            : 'rgba(59, 130, 246, 0.30)';
          ctx.strokeStyle = isClsn1 ? '#EF4444' : '#3B82F6';
          ctx.lineWidth = 2;
          ctx.setLineDash([4, 3]);
          ctx.fillRect(left, top, w, h);
          ctx.strokeRect(left, top, w, h);
          ctx.setLineDash([]);
        }
      }
    }

    // Draw Bright Emerald Ground Origin Crosshair (0,0) on top
    ctx.save();
    ctx.strokeStyle = '#10B981';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(originX - 10, originY);
    ctx.lineTo(originX + 10, originY);
    ctx.moveTo(originX, originY - 10);
    ctx.lineTo(originX, originY + 10);
    ctx.stroke();

    ctx.fillStyle = '#10B981';
    ctx.font = 'bold 10px "JetBrains Mono", monospace';
    ctx.fillText('AXIS (0,0)', originX + 8, originY + 14);
    ctx.restore();
  }, [
    sandboxActive,
    activeStep,
    sourceImage,
    processedSprite,
    zoom,
    showOnionSkin,
    showRigOverlay,
    showOriginalCompare,
    rigNodes,
    currentFrame,
    prevFrame,
    isPlayingAnim,
    activePalette,
    activeTool,
    boxDragStart,
    boxDragCurr,
    originX,
    originY,
  ]);

  // Convert client mouse event to canvas pixel coordinates
  const getCanvasPoint = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = displayCanvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  };

  const paintEraserAt = (cx: number, cy: number) => {
    if (!processedSprite || !manualMaskCanvas) return;
    const sw = processedSprite.width * zoom;
    const sh = processedSprite.height * zoom;
    const drawX = Math.round(originX - sw / 2);
    const drawY = Math.round(originY - sh);

    const normX = (cx - drawX) / sw;
    const normY = (cy - drawY) / sh;
    if (normX < 0 || normX > 1 || normY < 0 || normY > 1) return;

    const mCtx = manualMaskCanvas.getContext('2d')!;
    mCtx.fillStyle = 'rgba(255, 0, 0, 1)';
    mCtx.beginPath();
    mCtx.arc(
      normX * manualMaskCanvas.width,
      normY * manualMaskCanvas.height,
      eraserSize / zoom,
      0,
      Math.PI * 2
    );
    mCtx.fill();
    onMaskUpdated();
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!processedSprite) return;
    const pt = getCanvasPoint(e);

    const sw = processedSprite.width * zoom;
    const sh = processedSprite.height * zoom;
    const drawX = Math.round(originX - sw / 2);
    const drawY = Math.round(originY - sh);

    if (activeStep === 'import' && activeTool === 'eyedropper' && sourceImage) {
      // Sample color from original source image at clicked position
      const normX = (pt.x - drawX) / sw;
      const normY = (pt.y - drawY) / sh;
      if (normX >= 0 && normX <= 1 && normY >= 0 && normY <= 1) {
        const temp = document.createElement('canvas');
        temp.width = sourceImage.width;
        temp.height = sourceImage.height;
        const tCtx = temp.getContext('2d')!;
        tCtx.drawImage(sourceImage, 0, 0);
        const px = tCtx.getImageData(
          Math.floor(normX * sourceImage.width),
          Math.floor(normY * sourceImage.height),
          1,
          1
        ).data;
        const hex =
          '#' +
          [px[0], px[1], px[2]]
            .map((v) => v.toString(16).padStart(2, '0'))
            .join('')
            .toUpperCase();
        onUpdateProcessConfig({ bgKeyColor: hex });
      }
      return;
    }

    if (activeStep === 'import' && activeTool === 'eraser') {
      setIsErasing(true);
      paintEraserAt(pt.x, pt.y);
      return;
    }

    if (activeStep === 'rig' && activeTool === 'rig-pin') {
      // Find closest rig pin within 18px radius
      let closestId: RigNodeId | null = null;
      let minDist = 20;
      for (const node of rigNodes) {
        const jx = drawX + node.x * sw;
        const jy = drawY + node.y * sh;
        const d = Math.hypot(pt.x - jx, pt.y - jy);
        if (d < minDist) {
          minDist = d;
          closestId = node.id;
        }
      }
      if (closestId) {
        setDraggingRigId(closestId);
      }
      return;
    }

    if (
      activeStep === 'hitbox' &&
      (activeTool === 'draw-clsn1' || activeTool === 'draw-clsn2')
    ) {
      setBoxDragStart(pt);
      setBoxDragCurr(pt);
      return;
    }

    if (activeTool === 'pan-offset') {
      setOffsetDragStart({
        mouseX: pt.x,
        mouseY: pt.y,
        origX: currentFrame.offsetX,
        origY: currentFrame.offsetY,
      });
    }
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const pt = getCanvasPoint(e);
    // Update technical MUGEN axis relative coordinates
    const relX = Math.round((pt.x - originX) / zoom);
    const relY = Math.round((pt.y - originY) / zoom);
    setCursorCoords({ x: relX, y: relY });

    if (!processedSprite) return;

    if (isErasing && activeStep === 'import' && activeTool === 'eraser') {
      paintEraserAt(pt.x, pt.y);
      return;
    }

    if (draggingRigId && activeStep === 'rig') {
      const sw = processedSprite.width * zoom;
      const sh = processedSprite.height * zoom;
      const drawX = Math.round(originX - sw / 2);
      const drawY = Math.round(originY - sh);
      const nx = Math.max(0.03, Math.min(0.97, (pt.x - drawX) / sw));
      const ny = Math.max(0.03, Math.min(0.97, (pt.y - drawY) / sh));
      onUpdateRigNodes(
        rigNodes.map((n) =>
          n.id === draggingRigId
            ? { ...n, x: Number(nx.toFixed(3)), y: Number(ny.toFixed(3)) }
            : n
        )
      );
      return;
    }

    if (boxDragStart) {
      setBoxDragCurr(pt);
      return;
    }

    if (offsetDragStart) {
      const dx = Math.round((pt.x - offsetDragStart.mouseX) / zoom);
      const dy = Math.round((pt.y - offsetDragStart.mouseY) / zoom);
      onUpdateCurrentFrame((f) => ({
        ...f,
        offsetX: offsetDragStart.origX + dx,
        offsetY: offsetDragStart.origY + dy,
      }));
    }
  };

  const handleMouseUp = () => {
    setIsErasing(false);
    setDraggingRigId(null);
    setOffsetDragStart(null);

    if (boxDragStart && boxDragCurr && activeStep === 'hitbox') {
      const frameAxisScreenX = originX + currentFrame.offsetX * zoom;
      const frameAxisScreenY = originY + currentFrame.offsetY * zoom;

      const x1 = Math.round((boxDragStart.x - frameAxisScreenX) / zoom);
      const y1 = Math.round((boxDragStart.y - frameAxisScreenY) / zoom);
      const x2 = Math.round((boxDragCurr.x - frameAxisScreenX) / zoom);
      const y2 = Math.round((boxDragCurr.y - frameAxisScreenY) / zoom);

      const left = Math.min(x1, x2);
      const right = Math.max(x1, x2);
      const top = Math.min(y1, y2);
      const bottom = Math.max(y1, y2);

      if (right - left >= 8 && bottom - top >= 8) {
        const isClsn1 = activeTool === 'draw-clsn1';
        const newBox: ClsnBox = {
          id: `${isClsn1 ? 'c1' : 'c2'}_${Date.now()}`,
          type: isClsn1 ? 'clsn1' : 'clsn2',
          left,
          top,
          right,
          bottom,
        };
        onUpdateCurrentFrame((f) => ({
          ...f,
          clsn1: isClsn1 ? [...f.clsn1, newBox] : f.clsn1,
          clsn2: !isClsn1 ? [...f.clsn2, newBox] : f.clsn2,
        }));
      }
    }
    setBoxDragStart(null);
    setBoxDragCurr(null);
  };

  return (
    <div
      className="relative flex-1 h-full flex flex-col bg-[#0B0D13] overflow-hidden"
      onDragOver={(e) => {
        e.preventDefault();
        setIsDraggingOver(true);
      }}
      onDragLeave={() => setIsDraggingOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setIsDraggingOver(false);
        const file = e.dataTransfer.files?.[0];
        if (file) onFileDropped(file);
      }}
    >
      {/* Top Canvas Context Sub-Toolbar */}
      <div className="h-11 px-3 bg-[#131722] border-b border-[#262F42] flex items-center justify-between gap-2 shrink-0">
        {/* Left: Mode Toggle (Studio Canvas vs Live MUGEN Fight Sandbox) */}
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => onToggleSandbox(false)}
            className={`px-3 py-1.5 rounded text-xs font-semibold flex items-center gap-1.5 transition border ${
              !sandboxActive
                ? 'bg-[#1C2230] border-[#00E5FF] text-[#F3F6FA] shadow-sm'
                : 'bg-transparent border-transparent text-[#94A3B8] hover:text-white'
            }`}
          >
            <Crosshair className="w-3.5 h-3.5 text-[#00E5FF]" />
            Khung Vẽ Sprite Studio
          </button>

          <button
            onClick={() => onToggleSandbox(true)}
            className={`px-3 py-1.5 rounded text-xs font-semibold flex items-center gap-1.5 transition border ${
              sandboxActive
                ? 'bg-[#FF3366]/20 border-[#FF3366] text-[#FF3366] shadow-sm'
                : 'bg-[#1C2230]/60 border-[#262F42] text-[#94A3B8] hover:text-white hover:border-[#FF3366]/50'
            }`}
          >
            <Gamepad2 className="w-3.5 h-3.5" />
            🎮 Đấu Trường MUGEN (Chơi Thử)
          </button>
        </div>

        {/* Center Contextual Tools for Current Step */}
        {!sandboxActive && (
          <div className="flex items-center gap-1.5">
            {activeStep === 'import' && (
              <>
                <button
                  onClick={() => setActiveTool('eyedropper')}
                  className={`px-2.5 py-1 rounded text-xs font-medium flex items-center gap-1 border transition ${
                    activeTool === 'eyedropper'
                      ? 'bg-[#00E5FF]/15 border-[#00E5FF] text-[#00E5FF]'
                      : 'bg-[#1C2230] border-[#262F42] text-[#94A3B8]'
                  }`}
                  title="Click vào nền bức ảnh để chọn màu nền cần xóa"
                >
                  <Pipette className="w-3.5 h-3.5" />
                  Chấm Màu Nền
                </button>

                <button
                  onClick={() => setActiveTool('eraser')}
                  className={`px-2.5 py-1 rounded text-xs font-medium flex items-center gap-1 border transition ${
                    activeTool === 'eraser'
                      ? 'bg-[#FF3366]/20 border-[#FF3366] text-[#FF3366]'
                      : 'bg-[#1C2230] border-[#262F42] text-[#94A3B8]'
                  }`}
                  title="Dùng chuột tô xóa các chi tiết thừa quanh nhân vật"
                >
                  <Eraser className="w-3.5 h-3.5" />
                  Bút Tẩy ({eraserSize}px)
                </button>

                {activeTool === 'eraser' && (
                  <input
                    type="range"
                    min={4}
                    max={36}
                    value={eraserSize}
                    onChange={(e) => setEraserSize(Number(e.target.value))}
                    className="w-16 studio-slider"
                    title="Kích thước cọ tẩy"
                  />
                )}

                <button
                  onClick={onClearManualMask}
                  className="px-2 py-1 rounded text-[11px] bg-[#1C2230] hover:bg-[#262F42] border border-[#262F42] text-[#94A3B8] flex items-center gap-1"
                  title="Khôi phục vùng đã tẩy thủ công"
                >
                  <RotateCcw className="w-3 h-3" />
                  Hoàn Tác Tẩy
                </button>

                <button
                  onMouseDown={() => setShowOriginalCompare(true)}
                  onMouseUp={() => setShowOriginalCompare(false)}
                  onMouseLeave={() => setShowOriginalCompare(false)}
                  className="px-2.5 py-1 rounded text-xs bg-[#1C2230] hover:bg-[#262F42] border border-[#262F42] text-[#F3F6FA] flex items-center gap-1"
                >
                  <Eye className="w-3.5 h-3.5 text-[#F59E0B]" />
                  Giữ Xem Ảnh Gốc
                </button>
              </>
            )}

            {activeStep === 'rig' && (
              <>
                <button
                  onClick={() => {
                    setActiveTool('rig-pin');
                    setShowRigOverlay(true);
                  }}
                  className={`px-2.5 py-1 rounded text-xs font-medium flex items-center gap-1 border transition ${
                    activeTool === 'rig-pin'
                      ? 'bg-[#00E5FF]/15 border-[#00E5FF] text-[#00E5FF]'
                      : 'bg-[#1C2230] border-[#262F42] text-[#94A3B8]'
                  }`}
                >
                  <Bone className="w-3.5 h-3.5" />
                  Kéo Khớp Xương (9 Pins)
                </button>

                <button
                  onClick={() => setActiveTool('pan-offset')}
                  className={`px-2.5 py-1 rounded text-xs font-medium flex items-center gap-1 border transition ${
                    activeTool === 'pan-offset'
                      ? 'bg-[#FF3366]/15 border-[#FF3366] text-[#FF3366]'
                      : 'bg-[#1C2230] border-[#262F42] text-[#94A3B8]'
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  Xem Biến Đổi Tư Thế Động
                </button>

                <button
                  onClick={onAutoFitRig}
                  className="px-2.5 py-1 rounded text-xs bg-[#10B981]/15 hover:bg-[#10B981]/25 border border-[#10B981]/50 text-[#10B981] font-medium flex items-center gap-1"
                >
                  ✨ Tự Bắt Khớp Chuẩn
                </button>
              </>
            )}

            {activeStep === 'hitbox' && (
              <>
                <button
                  onClick={() => setActiveTool('draw-clsn1')}
                  className={`px-2.5 py-1 rounded text-xs font-semibold flex items-center gap-1 border transition ${
                    activeTool === 'draw-clsn1'
                      ? 'bg-[#EF4444]/20 border-[#EF4444] text-[#EF4444]'
                      : 'bg-[#1C2230] border-[#262F42] text-[#94A3B8]'
                  }`}
                >
                  <Swords className="w-3.5 h-3.5" />
                  + Vẽ CLSN1 (Đòn Đánh Đỏ)
                </button>

                <button
                  onClick={() => setActiveTool('draw-clsn2')}
                  className={`px-2.5 py-1 rounded text-xs font-semibold flex items-center gap-1 border transition ${
                    activeTool === 'draw-clsn2'
                      ? 'bg-[#3B82F6]/20 border-[#3B82F6] text-[#3B82F6]'
                      : 'bg-[#1C2230] border-[#262F42] text-[#94A3B8]'
                  }`}
                >
                  <Shield className="w-3.5 h-3.5" />
                  + Vẽ CLSN2 (Cơ Thể Xanh)
                </button>

                <button
                  onClick={() => setActiveTool('pan-offset')}
                  className={`px-2.5 py-1 rounded text-xs font-medium flex items-center gap-1 border transition ${
                    activeTool === 'pan-offset'
                      ? 'bg-[#00E5FF]/15 border-[#00E5FF] text-[#00E5FF]'
                      : 'bg-[#1C2230] border-[#262F42] text-[#94A3B8]'
                  }`}
                >
                  <Move className="w-3.5 h-3.5" />
                  Kéo Lệch Tâm (Offset)
                </button>

                <button
                  onClick={() => setShowOnionSkin((v) => !v)}
                  className={`px-2.5 py-1 rounded text-xs font-medium flex items-center gap-1 border transition ${
                    showOnionSkin
                      ? 'bg-[#1C2230] border-[#F59E0B] text-[#F59E0B]'
                      : 'bg-[#1C2230] border-[#262F42] text-[#94A3B8]'
                  }`}
                  title="Bật/tắt bóng mờ của Frame trước đó (Onion Skin)"
                >
                  <Layers className="w-3.5 h-3.5" />
                  Onion Skin
                </button>
              </>
            )}
          </div>
        )}

        {/* Right: Zoom Controls */}
        {!sandboxActive && (
          <div className="flex items-center gap-1">
            <button
              onClick={() => setZoom((z) => Math.max(0.75, +(z - 0.25).toFixed(2)))}
              className="p-1.5 rounded bg-[#1C2230] hover:bg-[#262F42] border border-[#262F42] text-[#94A3B8] hover:text-white"
              title="Thu nhỏ"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <span className="w-12 text-center font-mono-tech text-xs text-[#F3F6FA]">
              {Math.round(zoom * 100)}%
            </span>
            <button
              onClick={() => setZoom((z) => Math.min(3.0, +(z + 0.25).toFixed(2)))}
              className="p-1.5 rounded bg-[#1C2230] hover:bg-[#262F42] border border-[#262F42] text-[#94A3B8] hover:text-white"
              title="Phóng to"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>

      {/* Main Canvas Area or Live MUGEN Stage Sandbox */}
      {sandboxActive ? (
        <MugenStageSandbox
          baseSprite={processedSprite}
          rigNodes={rigNodes}
          actions={allActions}
          charMeta={charMeta}
          activePalette={activePalette}
        />
      ) : (
        <div className="relative flex-1 flex items-center justify-center mugen-checkerboard overflow-hidden">
          <canvas
            ref={displayCanvasRef}
            width={CW}
            height={CH}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
            className={`w-full h-full object-contain pixelated-canvas ${
              activeTool === 'eyedropper' ||
              activeTool === 'draw-clsn1' ||
              activeTool === 'draw-clsn2'
                ? 'cursor-crosshair'
                : activeTool === 'eraser'
                ? 'cursor-cell'
                : 'cursor-grab active:cursor-grabbing'
            }`}
          />

          {/* Floating Status Pill (Top-Left of Canvas) */}
          <div className="absolute left-3 top-3 px-3 py-1.5 rounded bg-[#131722]/90 backdrop-blur-md border border-[#262F42] flex items-center gap-3 pointer-events-none">
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[#10B981] animate-pulse" />
              <span className="font-mono-tech text-[11px] font-bold text-[#F3F6FA]">
                {currentAction.codeLabel}: {currentAction.viName}
              </span>
            </div>
            <span className="text-[#262F42]">|</span>
            <span className="font-mono-tech text-[11px] text-[#00E5FF]">
              SPRITE {currentFrame.group},{currentFrame.index}
            </span>
            <span className="text-[#262F42]">|</span>
            <span className="font-mono-tech text-[11px] text-[#94A3B8]">
              CURSOR X:{cursorCoords.x} Y:{cursorCoords.y}
            </span>
          </div>

          {/* Floating Quick Upload / Drop Reminder (Top-Right of Canvas) */}
          <div className="absolute right-3 top-3 flex items-center gap-2">
            <button
              onClick={onUploadFileTrigger}
              className="px-3 py-1.5 rounded bg-[#131722]/90 hover:bg-[#1C2230] border border-[#262F42] hover:border-[#00E5FF] text-xs font-medium text-[#F3F6FA] flex items-center gap-1.5 shadow-md transition"
            >
              <Upload className="w-3.5 h-3.5 text-[#00E5FF]" />
              Đổi Ảnh Nhân Vật Khác (Kéo Thả / Ctrl+V)
            </button>
          </div>

          {/* Helpful Contextual Instruction Toast at Bottom of Canvas */}
          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 px-3.5 py-1.5 rounded-full bg-[#131722]/90 backdrop-blur-md border border-[#262F42] text-[11px] text-[#94A3B8] flex items-center gap-2 pointer-events-none whitespace-nowrap">
            {activeStep === 'import' && (
              <>
                <span className="text-[#00E5FF] font-semibold">Mẹo Bước 1:</span>
                Click lên nền ảnh để xóa màu nền tự động, hoặc dùng Bút Tẩy để làm sạch chi tiết thừa.
              </>
            )}
            {activeStep === 'rig' && (
              <>
                <span className="text-[#00E5FF] font-semibold">Mẹo Bước 2:</span>
                Kéo 9 khớp xương khớp với Đầu, Vai, Tay, Hông, Chân rồi bấm Play ở dưới để xem 36 frame hoạt ảnh tự sinh!
              </>
            )}
            {activeStep === 'hitbox' && (
              <>
                <span className="text-[#EF4444] font-semibold">Mẹo Bước 3:</span>
                Kéo chuột trên nhân vật để vẽ khung Đỏ CLSN1 (vùng gây sát thương) và khung Xanh CLSN2 (vùng nhận đòn).
              </>
            )}
            {activeStep === 'export' && (
              <>
                <span className="text-[#F59E0B] font-semibold">Sẵn sàng xuất xưởng:</span>
                Chọn bảng màu .ACT yêu thích hoặc nhấn "Đấu Trường MUGEN" để đánh thử trước khi tải gói .ZIP!
              </>
            )}
          </div>

          {/* Drag-and-Drop Full Overlay */}
          {isDraggingOver && (
            <div className="absolute inset-0 bg-[#0B0D13]/90 backdrop-blur-sm border-2 border-dashed border-[#00E5FF] flex flex-col items-center justify-center z-30">
              <Upload className="w-12 h-12 text-[#00E5FF] mb-2 animate-bounce" />
              <div className="font-display font-bold text-xl text-white uppercase">
                Thả Bức Ảnh Nhân Vật Vào Đây Để Tạo Sprite MUGEN
              </div>
              <div className="text-xs text-[#94A3B8] mt-1 font-mono-tech">
                Hỗ trợ mọi định dạng: PNG, JPG, JPEG, WEBP, GIF, BMP, SVG, AVIF
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
