import React, { useEffect, useRef, useState } from 'react';
import { Eraser, Trash2, Undo2 } from 'lucide-react';
import { GarticStrokeDoc } from '../types/game';
import {
  clearGarticCanvas,
  pushGarticStroke,
  undoGarticGroup,
} from '../lib/garticService';
import { soundEngine } from '../lib/sound';

const COLORS = [
  '#111827', '#ef4444', '#f97316', '#eab308', '#22c55e',
  '#0ea5e9', '#6366f1', '#ec4899', '#92400e', '#ffffff',
];

const BRUSH_SIZES = [4, 9, 16, 26];

interface GarticCanvasProps {
  roomId: string;
  roundKey: string;
  isDrawer: boolean;
  strokes: GarticStrokeDoc[];
  undoGroupIds: string[];
  clearSeq: number;
}

export const GarticCanvas: React.FC<GarticCanvasProps> = ({
  roomId,
  roundKey,
  isDrawer,
  strokes,
  undoGroupIds,
  clearSeq,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [color, setColor] = useState('#111827');
  const [brushSize, setBrushSize] = useState(9);
  const [eraser, setEraser] = useState(false);

  const drawingRef = useRef(false);
  const currentGroupRef = useRef<string>('');
  const myGroupsRef = useRef<string[]>([]);
  const bufferPointsRef = useRef<number[]>([]);
  const seqRef = useRef<number>(0);
  const lastClearSeqRef = useRef<number>(clearSeq);

  // Sync max seq from incoming strokes
  useEffect(() => {
    const maxS = strokes.reduce((acc, s) => Math.max(acc, s.seq), 0);
    if (maxS >= seqRef.current) seqRef.current = maxS + 1;
  }, [strokes]);

  // Clear local history when round resets or clear button pressed
  useEffect(() => {
    if (clearSeq !== lastClearSeqRef.current) {
      lastClearSeqRef.current = clearSeq;
      myGroupsRef.current = [];
    }
  }, [clearSeq]);

  // Redraw canvas cleanly whenever strokes / undo / clear changes
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, w, h);

    const undone = new Set(undoGroupIds);
    // Filter strokes created after latest clearSeq (we encode clearSeq? Actually reset on new roundKey, and clearSeq empties if cleared)
    strokes.forEach((st) => {
      if (undone.has(st.groupId)) return;
      if (st.points.length < 2) return;
      ctx.save();
      ctx.strokeStyle = st.eraser ? '#ffffff' : st.color;
      ctx.lineWidth = (st.size / 420) * w;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(st.points[0] * w, st.points[1] * h);
      if (st.points.length === 2) {
        ctx.lineTo(st.points[0] * w + 0.5, st.points[1] * h + 0.5);
      } else {
        for (let i = 2; i < st.points.length; i += 2) {
          ctx.lineTo(st.points[i] * w, st.points[i + 1] * h);
        }
      }
      ctx.stroke();
      ctx.restore();
    });
  }, [strokes, undoGroupIds, clearSeq, roundKey]);

  const getNormPoint = (e: React.PointerEvent<HTMLCanvasElement>): [number, number] => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const y = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
    return [Number(x.toFixed(4)), Number(y.toFixed(4))];
  };

  const drawSegmentLocal = (x0: number, y0: number, x1: number, y1: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const w = canvas.width;
    const h = canvas.height;
    ctx.save();
    ctx.strokeStyle = eraser ? '#ffffff' : color;
    ctx.lineWidth = (brushSize / 420) * w;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(x0 * w, y0 * h);
    ctx.lineTo(x1 * w, y1 * h);
    ctx.stroke();
    ctx.restore();
  };

  const flushChunk = (keepLastPoint: boolean) => {
    const pts = bufferPointsRef.current;
    if (pts.length < 2) return;
    const seq = seqRef.current++;
    const strokeId = `s_${Date.now().toString(36)}_${seq}`;
    const payload = [...pts];
    if (keepLastPoint && pts.length >= 2) {
      bufferPointsRef.current = [pts[pts.length - 2], pts[pts.length - 1]];
    } else {
      bufferPointsRef.current = [];
    }
    void pushGarticStroke(roomId, {
      id: strokeId,
      roundKey,
      groupId: currentGroupRef.current,
      color,
      size: brushSize,
      eraser,
      points: payload,
      seq,
    });
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawer) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drawingRef.current = true;
    const gid = `g_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
    currentGroupRef.current = gid;
    myGroupsRef.current.push(gid);
    const [x, y] = getNormPoint(e);
    bufferPointsRef.current = [x, y];
    drawSegmentLocal(x, y, x + 0.001, y + 0.001);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawer || !drawingRef.current) return;
    const [x, y] = getNormPoint(e);
    const pts = bufferPointsRef.current;
    if (pts.length >= 2) {
      drawSegmentLocal(pts[pts.length - 2], pts[pts.length - 1], x, y);
    }
    pts.push(x, y);
    // Stream smooth chunks every 14 points so other phones see drawing live!
    if (pts.length >= 28) {
      flushChunk(true);
    }
  };

  const handlePointerUp = () => {
    if (!drawingRef.current) return;
    drawingRef.current = false;
    flushChunk(false);
  };

  const handleUndo = () => {
    const last = myGroupsRef.current.pop();
    if (!last) return;
    soundEngine.playClick();
    void undoGarticGroup(roomId, last);
  };

  const handleClear = () => {
    soundEngine.playClick();
    myGroupsRef.current = [];
    void clearGarticCanvas(roomId);
  };

  return (
    <div className="mx-auto w-full max-w-[480px] space-y-2.5">
      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border-[3px] border-sky-300/60 bg-white shadow-[0_10px_0_#1e1b4b,0_18px_36px_rgba(0,0,0,0.65)]">
        <canvas
          ref={canvasRef}
          width={640}
          height={480}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className={`h-full w-full touch-none ${isDrawer ? 'cursor-crosshair' : 'cursor-default'}`}
        />
      </div>

      {/* Drawing Toolbar (drawer only) */}
      {isDrawer && (
        <div className="glass-3d space-y-2.5 rounded-2xl p-3">
          {/* Colors */}
          <div className="flex flex-wrap items-center justify-between gap-1.5">
            {COLORS.map((hex) => (
              <button
                key={hex}
                type="button"
                aria-label={`Warna ${hex}`}
                onClick={() => {
                  soundEngine.playClick();
                  setEraser(false);
                  setColor(hex);
                }}
                className={`h-7 w-7 rounded-full border-2 transition-transform ${
                  !eraser && color === hex
                    ? 'scale-115 border-yellow-300 shadow-[0_0_10px_rgba(253,224,71,0.8)]'
                    : 'border-white/35'
                }`}
                style={{ backgroundColor: hex }}
              />
            ))}
          </div>

          {/* Brush sizes + Eraser + Undo + Clear */}
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              {BRUSH_SIZES.map((sz) => (
                <button
                  key={sz}
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setBrushSize(sz);
                  }}
                  className={`flex h-9 w-9 items-center justify-center rounded-xl border ${
                    brushSize === sz
                      ? 'border-pink-400 bg-pink-500/30'
                      : 'border-white/15 bg-white/5'
                  }`}
                >
                  <span
                    className="rounded-full bg-white"
                    style={{ width: Math.min(20, sz + 3), height: Math.min(20, sz + 3) }}
                  />
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setEraser((v) => !v);
                }}
                aria-label="Penghapus"
                className={`flex h-9 w-9 items-center justify-center rounded-xl border ${
                  eraser
                    ? 'border-yellow-300 bg-yellow-400/25 text-yellow-200'
                    : 'border-white/15 bg-white/5 text-purple-100'
                }`}
              >
                <Eraser className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={handleUndo}
                aria-label="Undo"
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-purple-100 hover:bg-white/15"
              >
                <Undo2 className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={handleClear}
                aria-label="Hapus semua"
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-rose-400/30 bg-rose-500/20 text-rose-200 hover:bg-rose-500/35"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
