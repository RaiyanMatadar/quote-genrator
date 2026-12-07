import { useCallback, useEffect, useRef, useState } from 'react';
import type React from 'react';

interface UsePanZoomViewportOptions {
  isOpen: boolean;
  a4WidthPx?: number;
  a4HeightPx?: number;
}

const isDomNode = (target: EventTarget | null): target is Node =>
  Boolean(target && typeof target === 'object' && 'nodeType' in target);

export function usePanZoomViewport({
  isOpen,
  a4WidthPx = 794,
  a4HeightPx = 1123,
}: UsePanZoomViewportOptions) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const docRef = useRef<HTMLDivElement>(null);

  const [scale, setScale] = useState<number>(0.9);
  const [fitScale, setFitScale] = useState<number>(0.9);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [isTransitioning, setIsTransitioning] = useState(false);

  const scaleRef = useRef(scale);
  const panRef = useRef(pan);

  useEffect(() => {
    scaleRef.current = scale;
  }, [scale]);

  useEffect(() => {
    panRef.current = pan;
  }, [pan]);

  const lastWheelTimeRef = useRef(0);
  const lastSingleClickZoomTimeRef = useRef(0);

  const dragStartRef = useRef({
    pointerX: 0,
    pointerY: 0,
    panX: 0,
    panY: 0,
    hasMoved: false,
    clickedPdf: false,
    pointerType: 'mouse',
    pointerDownTime: 0,
  });

  const pinchRef = useRef({
    initialDist: 0,
    initialScale: 1,
    centerX: 0,
    centerY: 0,
  });

  const isDesktopScreen = useCallback(
    () => typeof window !== 'undefined' && window.innerWidth >= 768,
    []
  );

  const getDocHeightPx = useCallback(
    () => Math.max(a4HeightPx, docRef.current?.offsetHeight || a4HeightPx),
    [a4HeightPx]
  );

  const clampPan = useCallback(
    (
      targetX: number,
      targetY: number,
      currentScale: number,
      viewportW: number,
      viewportH: number
    ) => {
      const scaledW = a4WidthPx * currentScale;
      const scaledH = getDocHeightPx() * currentScale;

      const paddingX = viewportW < 640 ? 12 : 48;
      const paddingY = viewportW < 640 ? 24 : 48;

      let clampedX: number;
      let clampedY: number;

      if (scaledW <= viewportW) {
        clampedX = (viewportW - scaledW) / 2;
      } else {
        const minX = viewportW - scaledW - paddingX;
        clampedX = Math.min(paddingX, Math.max(minX, targetX));
      }

      if (scaledH <= viewportH) {
        clampedY = (viewportH - scaledH) / 2;
      } else {
        const minY = viewportH - scaledH - paddingY;
        clampedY = Math.min(paddingY, Math.max(minY, targetY));
      }

      return { x: clampedX, y: clampedY };
    },
    [a4WidthPx, getDocHeightPx]
  );

  const resetToFit = useCallback(() => {
    if (!viewportRef.current) return;

    const vW = viewportRef.current.clientWidth;
    const vH = viewportRef.current.clientHeight;
    const docHeightPx = getDocHeightPx();
    const isDesktop = window.innerWidth >= 768;

    const marginX = isDesktop ? 96 : 24;
    const marginY = isDesktop ? 96 : 70;
    const paddingY = isDesktop ? 48 : 24;

    const availableW = Math.max(180, vW - marginX);
    const availableH = Math.max(260, vH - marginY);

    const scaleW = availableW / a4WidthPx;
    const scaleH = availableH / docHeightPx;

    const initialFit = isDesktop
      ? Math.min(1.15, scaleW)
      : Math.min(1.2, scaleW, scaleH);

    const roundedFit = Math.max(0.25, Number(initialFit.toFixed(2)));

    setFitScale(roundedFit);
    scaleRef.current = roundedFit;
    setScale(roundedFit);

    const centered = clampPan(0, paddingY, roundedFit, vW, vH);
    panRef.current = centered;
    setPan(centered);
    setIsTransitioning(true);
  }, [a4WidthPx, clampPan, getDocHeightPx]);

  const zoomToPoint = useCallback(
    (clientX: number, clientY: number, targetScale: number) => {
      if (!viewportRef.current) return;

      const rect = viewportRef.current.getBoundingClientRect();
      const clickX = clientX - rect.left;
      const clickY = clientY - rect.top;

      const currentPan = panRef.current;
      const currentScale = scaleRef.current;

      const docX = (clickX - currentPan.x) / currentScale;
      const docY = (clickY - currentPan.y) / currentScale;

      const newPanX = clickX - docX * targetScale;
      const newPanY = clickY - docY * targetScale;

      const clamped = clampPan(newPanX, newPanY, targetScale, rect.width, rect.height);
      setIsTransitioning(true);
      scaleRef.current = targetScale;
      panRef.current = clamped;
      setScale(targetScale);
      setPan(clamped);
    },
    [clampPan]
  );

  const zoomBy = useCallback(
    (delta: number) => {
      if (!viewportRef.current) return;

      const vW = viewportRef.current.clientWidth;
      const vH = viewportRef.current.clientHeight;
      const currentScale = scaleRef.current;
      const currentPan = panRef.current;

      const nextScale = Math.max(0.25, Math.min(3.5, Number((currentScale + delta).toFixed(2))));
      const centerX = vW / 2;
      const centerY = vH / 2;

      const docX = (centerX - currentPan.x) / currentScale;
      const docY = (centerY - currentPan.y) / currentScale;

      const nextPanX = centerX - docX * nextScale;
      const nextPanY = centerY - docY * nextScale;

      const clamped = clampPan(nextPanX, nextPanY, nextScale, vW, vH);
      setIsTransitioning(true);
      scaleRef.current = nextScale;
      panRef.current = clamped;
      setScale(nextScale);
      setPan(clamped);
    },
    [clampPan]
  );

  useEffect(() => {
    if (!isOpen) return;
    const timer = setTimeout(resetToFit, 100);
    const handleResize = () => resetToFit();
    window.addEventListener('resize', handleResize);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('resize', handleResize);
    };
  }, [isOpen, resetToFit]);

  useEffect(() => {
    if (!isOpen) return;
    const viewport = viewportRef.current;
    if (!viewport) return;

    const handleWheel = (e: WheelEvent) => {
      if (!isDesktopScreen()) return;
      e.preventDefault();
      if (e.ctrlKey) return;

      const vW = viewport.clientWidth;
      const vH = viewport.clientHeight;

      const multiplier =
        e.deltaMode === WheelEvent.DOM_DELTA_LINE
          ? 32
          : e.deltaMode === WheelEvent.DOM_DELTA_PAGE
            ? vH
            : 1;

      const dx = e.deltaX * multiplier;
      const dy = e.deltaY * multiplier;
      if (dx === 0 && dy === 0) return;

      lastWheelTimeRef.current = performance.now();
      setIsTransitioning(false);

      setPan((prev) => {
        const clamped = clampPan(prev.x - dx, prev.y - dy, scaleRef.current, vW, vH);
        if (clamped.x === prev.x && clamped.y === prev.y) {
          return prev;
        }
        panRef.current = clamped;
        return clamped;
      });
    };

    viewport.addEventListener('wheel', handleWheel, { passive: false });
    return () => {
      viewport.removeEventListener('wheel', handleWheel);
    };
  }, [isOpen, clampPan, isDesktopScreen]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    if (e.pointerType === 'touch' && !e.isPrimary) return;

    dragStartRef.current = {
      pointerX: e.clientX,
      pointerY: e.clientY,
      panX: panRef.current.x,
      panY: panRef.current.y,
      hasMoved: false,
      clickedPdf: Boolean(isDomNode(e.target) && docRef.current?.contains(e.target)),
      pointerType: e.pointerType,
      pointerDownTime: performance.now(),
    };

    setIsDragging(true);
    setIsTransitioning(false);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging || !viewportRef.current) return;

    const dx = e.clientX - dragStartRef.current.pointerX;
    const dy = e.clientY - dragStartRef.current.pointerY;

    if (Math.hypot(dx, dy) > 4) {
      dragStartRef.current.hasMoved = true;
    }

    const vW = viewportRef.current.clientWidth;
    const vH = viewportRef.current.clientHeight;
    const clamped = clampPan(
      dragStartRef.current.panX + dx,
      dragStartRef.current.panY + dy,
      scaleRef.current,
      vW,
      vH
    );

    panRef.current = clamped;
    setPan(clamped);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    setIsDragging(false);

    const wheelOccurredRecently =
      lastWheelTimeRef.current >= dragStartRef.current.pointerDownTime - 150;

    if (
      isDesktopScreen() &&
      dragStartRef.current.pointerType === 'mouse' &&
      dragStartRef.current.clickedPdf &&
      !dragStartRef.current.hasMoved &&
      !wheelOccurredRecently &&
      scaleRef.current <= fitScale * 1.1
    ) {
      const targetZoom = Math.min(2.5, Math.max(1.6, Number((fitScale * 1.75).toFixed(2))));
      lastSingleClickZoomTimeRef.current = performance.now();
      zoomToPoint(e.clientX, e.clientY, targetZoom);
    }
  };

  const handlePointerCancel = () => {
    setIsDragging(false);
  };

  const handleDoubleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    e.stopPropagation();
    if (!isDesktopScreen()) return;
    if (!isDomNode(e.target) || !docRef.current?.contains(e.target)) return;

    if (performance.now() - lastSingleClickZoomTimeRef.current < 400) {
      return;
    }

    if (scaleRef.current > fitScale * 1.25) {
      resetToFit();
    } else {
      zoomToPoint(e.clientX, e.clientY, 2.0);
    }
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length === 2) {
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      pinchRef.current = {
        initialDist: Math.hypot(dx, dy),
        initialScale: scaleRef.current,
        centerX: (e.touches[0].clientX + e.touches[1].clientX) / 2,
        centerY: (e.touches[0].clientY + e.touches[1].clientY) / 2,
      };
      setIsTransitioning(false);
    }
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length === 2 && pinchRef.current.initialDist > 0 && viewportRef.current) {
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      const dist = Math.hypot(dx, dy);
      const ratio = dist / pinchRef.current.initialDist;
      const targetScale = Math.max(0.25, Math.min(3.0, Number((pinchRef.current.initialScale * ratio).toFixed(2))));

      const rect = viewportRef.current.getBoundingClientRect();
      const vW = rect.width;
      const vH = rect.height;
      const centerX = pinchRef.current.centerX - rect.left;
      const centerY = pinchRef.current.centerY - rect.top;

      const currentScale = scaleRef.current;
      const currentPan = panRef.current;
      const docX = (centerX - currentPan.x) / currentScale;
      const docY = (centerY - currentPan.y) / currentScale;

      const clamped = clampPan(
        centerX - docX * targetScale,
        centerY - docY * targetScale,
        targetScale,
        vW,
        vH
      );

      scaleRef.current = targetScale;
      panRef.current = clamped;
      setScale(targetScale);
      setPan(clamped);
    }
  };

  const handleTouchEnd = () => {
    pinchRef.current.initialDist = 0;
  };

  return {
    viewportRef,
    docRef,
    scale,
    fitScale,
    pan,
    isDragging,
    isTransitioning,
    resetToFit,
    zoomBy,
    viewportHandlers: {
      onPointerDown: handlePointerDown,
      onPointerMove: handlePointerMove,
      onPointerUp: handlePointerUp,
      onPointerCancel: handlePointerCancel,
      onDoubleClick: handleDoubleClick,
      onTouchStart: handleTouchStart,
      onTouchMove: handleTouchMove,
      onTouchEnd: handleTouchEnd,
    },
  };
}
