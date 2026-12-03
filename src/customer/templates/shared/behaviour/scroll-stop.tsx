"use client";

import { useEffect } from "react";

// A gentle stop at the end of the section with this id (How I build).
// The browser scrolls natively; this only tracks where a scroll is heading.
// If it would carry past the end, it blocks it and makes ONE smooth glide to
// the end. A new scroll after a short pause carries on. Scrolling up, in-page
// links, scrollbar drags and Find are never stopped.
export function ScrollStop({ sectionId }: { sectionId: string }) {
  useEffect(() => {
    const section = document.getElementById(sectionId);
    if (!section) return;
    let passed = false;
    let ready = false;
    let holding = false;
    let navigating = true;
    let heading: number | null = null;
    let last = 0;
    let input = -1e9;
    let holdTimer: ReturnType<typeof setTimeout> | undefined;
    let navTimer: ReturnType<typeof setTimeout> | undefined;

    const stopPoint = () => Math.round(section.offsetTop + section.offsetHeight - innerHeight);
    const hold = () => {
      holding = true;
      ready = false;
      clearTimeout(holdTimer);
      holdTimer = setTimeout(() => {
        holding = false;
        ready = true;
      }, 450);
    };
    const navigateFor = (ms: number) => {
      navigating = true;
      clearTimeout(navTimer);
      navTimer = setTimeout(() => {
        navigating = false;
      }, ms);
    };
    const glideTo = (top: number) => scrollTo({ top, behavior: "smooth" });

    function onClick(event: MouseEvent) {
      if ((event.target as Element).closest('a[href^="#"]')) navigateFor(1500);
    }

    function onWheel(event: WheelEvent) {
      const delta = event.deltaY * (event.deltaMode === 1 ? 40 : event.deltaMode === 2 ? innerHeight : 1);
      if (delta <= 0) {
        heading = null;
        return;
      }
      if (passed || navigating) return;
      const stop = stopPoint();
      const y = scrollY;
      const now = performance.now();
      input = now;
      if (y > stop + 1) return;
      if (heading === null || now - last > 250 || heading < y) heading = y;
      last = now;
      if (y >= stop - 2) {
        if (ready && !holding) {
          passed = true;
          heading = null;
          return;
        }
        event.preventDefault();
        hold();
        return;
      }
      if (heading + delta >= stop) {
        event.preventDefault();
        if (!holding) glideTo(stop);
        heading = stop;
        hold();
        return;
      }
      heading += delta;
    }

    const keySteps: Record<string, number> = { ArrowDown: 40, PageDown: innerHeight, " ": innerHeight, End: 1e6 };
    function onKey(event: KeyboardEvent) {
      const delta = keySteps[event.key];
      if (!delta || (event.key === " " && event.shiftKey) || passed || navigating) return;
      input = performance.now();
      const stop = stopPoint();
      const y = scrollY;
      if (y > stop + 1 || y + delta < stop) return;
      if (y >= stop - 2 && ready && !holding) {
        passed = true;
        return;
      }
      event.preventDefault();
      if (y < stop - 2) glideTo(stop);
      hold();
    }

    function onScroll() {
      const stop = stopPoint();
      const y = scrollY;
      if (y < stop - 80) {
        passed = false;
        ready = false;
      }
      if (navigating && y > stop) passed = true;
      // Safety catch for wheel and keyboard scrolls only
      if (!passed && y > stop + 1) {
        if (!navigating && performance.now() - input < 400) {
          scrollTo({ top: stop, behavior: "instant" });
          hold();
        } else passed = true;
      }
    }

    navigateFor(900);
    document.addEventListener("click", onClick);
    addEventListener("wheel", onWheel, { passive: false });
    addEventListener("keydown", onKey);
    addEventListener("scroll", onScroll, { passive: true });
    return () => {
      clearTimeout(holdTimer);
      clearTimeout(navTimer);
      document.removeEventListener("click", onClick);
      removeEventListener("wheel", onWheel);
      removeEventListener("keydown", onKey);
      removeEventListener("scroll", onScroll);
    };
  }, [sectionId]);

  return null;
}
