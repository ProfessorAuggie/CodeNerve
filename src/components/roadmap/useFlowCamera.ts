import { useCallback, useLayoutEffect, useRef, useState, type PointerEvent, type MouseEvent, type KeyboardEvent } from 'react';

type Point = { x: number; y: number };
type Camera = Point & { scale: number };
const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

function gesture(points: Map<number, Point>) {
  const [a,b] = points.values();
  if (!b) return { ...a, distance: 0 };
  return { x:(a.x+b.x)/2, y:(a.y+b.y)/2, distance:Math.hypot(a.x-b.x, a.y-b.y) };
}

export function useFlowCamera(width:number, height:number, rootX:number) {
  const viewport = useRef<HTMLDivElement>(null);
  const [camera, setCamera] = useState<Camera>({x:0, y:0, scale:1});
  const current = useRef(camera);
  const fitRequested = useRef(false);
  const pointers = useRef(new Map<number, Point>());
  const dragged = useRef(false);

  // Limit panning so that the diagram cannot get lost outside the viewport.
  const move = useCallback(({x,y,scale}: Camera) => {
    const pane = viewport.current!;
    const bound = (offset:number, gap:number) =>
      gap >= 0 ? gap/2 : clamp(offset, gap, 0);
    const next = {
      x:bound(x, pane.clientWidth-width*scale),
      y:bound(y, pane.clientHeight-height*scale),
      scale,
    };
    current.current = next;
    setCamera(next);
  }, [height, width]);

  const reset = useCallback((mode:'initial' | 'fit' | 'actual') => {
    const pane = viewport.current!;
    fitRequested.current = mode === 'fit';
    const fit = Math.min(pane.clientWidth/width, pane.clientHeight/height, 1.2);
    // On phones, keep the first topic readable and offer a full overview via Fit.
    const scale = mode === 'fit' ? fit : mode === 'actual' ? 1 : clamp(fit, pane.clientWidth < 680 ? .82 : .65, 1.1);
    move({scale, x:pane.clientWidth/2-rootX*scale, y:0});
  }, [height, width, rootX, move]);

  const zoom = useCallback((scale:number, anchor?:Point, deltaX=0, deltaY=0) => {
    const pane = viewport.current!;
    fitRequested.current = false;
    const at = anchor ?? {x:pane.clientWidth/2, y:pane.clientHeight/2};
    const prev = current.current;
    const next = clamp(scale, .25, 2);
    move({
      scale:next,
      x:at.x-(at.x-prev.x)*next/prev.scale+deltaX,
      y:at.y-(at.y-prev.y)*next/prev.scale+deltaY,
    });
  }, [move]);

  useLayoutEffect(() => {
    const pane = viewport.current!;
    const observer = new ResizeObserver(() => reset(fitRequested.current ? 'fit' : 'initial'));
    observer.observe(pane);
    reset('initial');
    function onWheel(e: WheelEvent) {
      if (!e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      const rect = pane.getBoundingClientRect();
      zoom(current.current.scale*Math.exp(-e.deltaY*.005), {x:e.clientX-rect.left, y:e.clientY-rect.top});
    }
    pane.addEventListener('wheel', onWheel, {passive:false});
    return () => {
      observer.disconnect();
      pane.removeEventListener('wheel', onWheel);
    };
  }, [reset,zoom]);

  function pointerEnd(e:PointerEvent) {
    pointers.current.delete(e.pointerId);
  }
  const events = {
    onPointerDown(e:PointerEvent<HTMLDivElement>) {
      if (e.button !== 0) return;
      const points = pointers.current;
      dragged.current = points.size > 0;
      points.set(e.pointerId, {x:e.clientX, y:e.clientY});
      (e.target as Element).setPointerCapture(e.pointerId);
    },
    onPointerMove(e:PointerEvent<HTMLDivElement>) {
      const points = pointers.current;
      if (!points.has(e.pointerId)) return;
      const before = gesture(points);
      if (!dragged.current && Math.hypot(e.clientX-before.x, e.clientY-before.y)<5) return;
      dragged.current = true;
      points.set(e.pointerId,{x:e.clientX, y:e.clientY});
      const after = gesture(points);
      const rect = e.currentTarget.getBoundingClientRect();
      const ratio = before.distance ? after.distance/before.distance : 1;
      zoom(current.current.scale*ratio, {x:before.x-rect.left, y:before.y-rect.top},
        after.x-before.x, after.y-before.y);
    },
    onPointerUp:pointerEnd,
    onPointerCancel:pointerEnd,
    onLostPointerCapture:pointerEnd,
    onClickCapture(e:MouseEvent) {
      if (dragged.current && e.detail) e.stopPropagation();
    },
    onKeyDown(e:KeyboardEvent<HTMLDivElement>) {
      const {x,y,scale} = current.current;
      switch(e.key) {
        case 'ArrowLeft': move({x:x+60,y,scale}); break;
        case 'ArrowRight': move({x:x-60,y,scale}); break;
        case 'ArrowUp': move({x,y:y+60,scale}); break;
        case 'ArrowDown': move({x,y:y-60,scale}); break;
        case '+': case '=': zoom(scale+.15); break;
        case '-': zoom(scale-.15); break;
        case '0': reset('fit'); break;
        default: return;
      }
      e.preventDefault();
    },
  };

  function reveal(element:HTMLElement) {
    const bounds = viewport.current!.getBoundingClientRect();
    const box = element.getBoundingClientRect();
    const {x,y,scale} = current.current;
    const dx = clamp(box.left, bounds.left+8, bounds.right-box.width-8)-box.left;
    const dy = clamp(box.top, bounds.top+24, bounds.bottom-box.height-24)-box.top;
    if (dx || dy) move({x:x+dx,y:y+dy,scale});
  }
  return {viewport, camera, reset, zoom, reveal, events};
}
