"use client";

import { useEffect } from "react";

const confettiPieces = 40;
/** Below this width the story becomes a plain list (the templates' CSS uses the same width) */
const LIST_QUERY = "(max-width: 900px)";

// The How I build scroll story: whichever step card is in the middle of the
// screen drives the stage (layers, address bar, caption, badges, confetti).
// On phones and small tablets there's no story: the stage shows the finished
// app once and every card stays lit. Works on the markup of
// shared/sections/how.tsx; colours come from the template's --conf-1 … --conf-6
// variables.
export function HowStory({ urls, captions }: { urls: string[]; captions: string[] }) {
  useEffect(() => {
    const section = document.getElementById("how");
    if (!section) return;
    const stage = section.querySelector<HTMLElement>(".stage")!;
    const url = section.querySelector<HTMLElement>(".url")!;
    const caption = section.querySelector<HTMLElement>(".cap")!;
    const confetti = section.querySelector<HTMLElement>(".conf")!;
    const cards = Array.from(section.querySelectorAll<HTMLElement>(".step"));
    const badges = Array.from(section.querySelectorAll<HTMLElement>(".hb[data-k]"));

    // Confetti pieces, each with its own direction, spin and shape
    const styles = getComputedStyle(document.documentElement);
    const colours = [1, 2, 3, 4, 5, 6].map((n) => styles.getPropertyValue(`--conf-${n}`).trim() || "#888");
    confetti.replaceChildren();
    for (let i = 0; i < confettiPieces; i++) {
      const piece = document.createElement("i");
      const angle = Math.PI * (0.45 + Math.random() * 1.25);
      const distance = 90 + Math.random() * 230;
      piece.style.background = colours[i % colours.length];
      piece.style.animationDelay = `${Math.random() * 0.6}s`;
      piece.style.setProperty("--dx", `${(Math.cos(angle) * distance).toFixed(0)}px`);
      piece.style.setProperty("--dy", `${(-Math.sin(angle) * distance * 0.8 + 40).toFixed(0)}px`);
      piece.style.setProperty("--r", `${(360 + Math.random() * 540).toFixed(0)}deg`);
      if (i % 3 === 0) {
        piece.style.setProperty("--w", "9px");
        piece.style.setProperty("--h", "9px");
        piece.style.setProperty("--br", "50%");
      } else if (i % 3 === 1) {
        piece.style.setProperty("--w", "5px");
        piece.style.setProperty("--h", "15px");
      }
      confetti.appendChild(piece);
    }

    let currentStep = 0;
    let currentCard: HTMLElement | null = null;

    function show(step: number, card: HTMLElement) {
      if (card === currentCard) return;
      currentCard = card;
      if (step !== currentStep) {
        currentStep = step;
        stage.className = `stage s${step}`;
        url.textContent = urls[step - 1];
        if (step === urls.length) {
          // Restart the confetti burst
          confetti.querySelectorAll("i").forEach((piece) => {
            piece.style.animation = "none";
            void piece.offsetWidth;
            piece.style.animation = "";
          });
        }
      }
      caption.textContent = card.dataset.cap || captions[step - 1];
      cards.forEach((other) => other.classList.toggle("on", other === card));
      const index = cards.indexOf(card);
      for (const badge of badges) {
        const owner = section!.querySelector<HTMLElement>(`.step.mini[data-k="${badge.dataset.k}"]`);
        badge.classList.toggle("got", !!owner && cards.indexOf(owner) <= index);
        badge.classList.toggle("now", owner === card);
      }
    }

    // The finished app, everything lit, no confetti
    function showAll() {
      currentStep = 0;
      currentCard = null;
      stage.className = `stage s${urls.length} still`;
      url.textContent = urls[urls.length - 1];
      cards.forEach((card) => card.classList.add("on"));
      badges.forEach((badge) => { badge.classList.add("got"); badge.classList.remove("now"); });
    }

    const list = matchMedia(LIST_QUERY);
    let observer: IntersectionObserver | null = null;
    function start() {
      observer?.disconnect();
      observer = null;
      if (list.matches) return showAll();
      observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) show(Number((entry.target as HTMLElement).dataset.s), entry.target as HTMLElement);
          }
        },
        { rootMargin: "-45% 0px -45% 0px" },
      );
      cards.forEach((card) => observer!.observe(card));
      show(1, cards[0]);
    }
    start();
    list.addEventListener("change", start);
    return () => {
      observer?.disconnect();
      list.removeEventListener("change", start);
    };
  }, [urls, captions]);

  return null;
}
