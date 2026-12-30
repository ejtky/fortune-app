'use client';
import * as React from 'react';

import {
  clampLeftColumnWidth,
  DEFAULT_LEFT_COLUMN_WIDTH,
  MAX_LEFT_COLUMN_WIDTH,
  MIN_LEFT_COLUMN_WIDTH,
} from '@/lib/stores/leftColumnWidth';

const KEY_STEP_PX = 16;

interface ColumnResizerProps {
  width: number;
  containerWidth: number;
  // 引いている間の幅。引き終わったら null
  onDrag: (width: number | null) => void;
  onCommit: (width: number) => void;
}

interface DragState {
  pointerId: number;
  startX: number;
  startWidth: number;
  width: number;
}

export default function ColumnResizer({ width, containerWidth, onDrag, onCommit }: ColumnResizerProps) {
  const dragRef = React.useRef<DragState | null>(null);
  const [dragging, setDragging] = React.useState(false);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    // 引いている間に文字が選ばれないようにする。focus は移さない（自分で focus() すると、離した後も選んだ色が残る）
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = { pointerId: e.pointerId, startX: e.clientX, startWidth: width, width };
    setDragging(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;
    drag.width = clampLeftColumnWidth(drag.startWidth + e.clientX - drag.startX, containerWidth);
    onDrag(drag.width);
  };

  const handlePointerEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;
    dragRef.current = null;
    setDragging(false);
    // 押して離しただけのときは覚え直さない（狭い窓で縮めて見せている幅が、覚えた幅に上書きされるため）
    if (drag.width !== drag.startWidth) onCommit(drag.width);
    onDrag(null);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const next = {
      ArrowLeft: width - KEY_STEP_PX,
      ArrowRight: width + KEY_STEP_PX,
      Home: MIN_LEFT_COLUMN_WIDTH,
      End: MAX_LEFT_COLUMN_WIDTH,
    }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    const clamped = clampLeftColumnWidth(next, containerWidth);
    if (clamped !== width) onCommit(clamped);
  };

  return (
    <div
      role="separator"
      aria-orientation="vertical"
      aria-label="左カラムの幅"
      aria-valuenow={width}
      aria-valuemin={MIN_LEFT_COLUMN_WIDTH}
      aria-valuemax={clampLeftColumnWidth(MAX_LEFT_COLUMN_WIDTH, containerWidth)}
      tabIndex={0}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerEnd}
      onPointerCancel={handlePointerEnd}
      onKeyDown={handleKeyDown}
      onDoubleClick={() => onCommit(DEFAULT_LEFT_COLUMN_WIDTH)}
      className={`group hidden lg:flex w-2 flex-shrink-0 items-center justify-center cursor-col-resize touch-none select-none outline-none transition-colors ${
        dragging ? 'bg-indigo-200' : 'bg-slate-100 hover:bg-indigo-100 focus-visible:bg-indigo-200'
      }`}
    >
      <span
        aria-hidden
        className={`h-8 w-0.5 rounded-full transition-colors ${
          dragging ? 'bg-indigo-600' : 'bg-slate-400 group-hover:bg-indigo-500 group-focus-visible:bg-indigo-600'
        }`}
      />
    </div>
  );
}
