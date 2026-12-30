import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ScrollToPlugin } from "gsap/ScrollToPlugin";
import { flavors } from "./art";
gsap.registerPlugin(ScrollTrigger, ScrollToPlugin);
export type Pose = {
  progress: number;
  index: number;
  x: number;
  y: number;
  time: number;
  burst: number;
};
export type View = {
  draw: (p: Pose) => void;
  resize: (width: number, height: number) => void;
  dispose?: () => void;
};
export const el = <T extends HTMLElement = HTMLElement>(selector: string) =>
  document.querySelector<T>(selector)!;
export const reduce = matchMedia("(prefers-reduced-motion: reduce)");
const stage = el(".stage"),
  section = el("#sabores"),
  title = el("h1");
const state: Pose = { progress: 0, index: 0, x: 0, y: 0, time: 0, burst: 0 };
const distance = () => section.offsetHeight - stage.offsetHeight;
let arrowTween: gsap.core.Tween | undefined;
let arrowIndex = 0;
function changeByArrow(step: number) {
  const current = arrowTween?.isActive() ? arrowIndex : state.index;
  const index = (current + step + 3) % 3;
  arrowIndex = index;
  if (reduce.matches) return go(index);
  const top = (distance() * index) / 3;
  const spans = (Math.abs(top - scrollY) * 3) / distance();
  arrowTween?.kill();
  arrowTween = gsap.to(window, {
    scrollTo: { y: top, autoKill: true },
    duration: 5 * gsap.utils.clamp(0.5, 1, spans),
    ease: "sine.inOut",
  });
}
export function go(index: number) {
  arrowTween?.kill();
  window.scrollTo({
    top: (distance() * ((index + 3) % 3)) / 3,
    behavior: reduce.matches ? "instant" : "smooth",
  });
}
export function controls() {
  const modal = el<HTMLDialogElement>("dialog"),
    info = el("#info");
  function menu(list: boolean) {
    info.innerHTML = list
      ? flavors
          .map(
            (f, i) =>
              '<button data-go="' +
              i +
              '">0' +
              (i + 1) +
              " " +
              f[1] +
              "</button>",
          )
          .join("")
      : '<strong>Fruta, gás e um pouco de barulho.</strong><p>ZUM! é uma marca fictícia de sodas cítricas. Cada lata tem uma cor, uma fruta e uma careta.</p><a href="#historia">Nossa história ↓</a><button id="list">Ver sabores →</button>';
    if (!list) el("#list").onclick = () => menu(true);
    if (!modal.open) modal.showModal();
  }
  el("#menu").onclick = () => menu(true);
  el("#about").onclick = () => menu(false);
  el("#close").onclick = () => modal.close();
  document.addEventListener("click", (e) => {
    const button = (e.target as Element).closest<HTMLElement>("[data-go]");
    if (button) {
      modal.close();
      go(Number(button.dataset.go));
    }
    if ((e.target as Element).closest("dialog a")) modal.close();
  });
  el("#prev").onclick = () => changeByArrow(-1);
  el("#next").onclick = () => changeByArrow(1);
  el("#hint").onclick = () =>
    state.index < 2
      ? go(state.index + 1)
      : el("#ingredientes").scrollIntoView({
          behavior: reduce.matches ? "instant" : "smooth",
        });
  window.addEventListener("keydown", (e) => {
    if (
      modal.open ||
      scrollY > distance() + 2 ||
      e.target instanceof HTMLInputElement
    )
      return;
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      e.preventDefault();
      go(state.index + (e.key === "ArrowRight" ? 1 : -1));
    }
  });
}
export function animate(initial: View) {
  let backgroundProgress = -1,
    view = initial,
    visible = true,
    dirty = true,
    previous = -1,
    px = 0,
    py = 0;
  const scroll = { value: 0 };
  const fit = () =>
    title.style.setProperty(
      "--fit",
      String((0.926 * stage.clientWidth) / title.offsetWidth),
    );
  function resize() {
    fit();
    view.resize(el("#art").clientWidth, el("#art").clientHeight);
    dirty = true;
  }
  const timeline = gsap.fromTo(
    scroll,
    { value: 0 },
    {
      value: 3,
      ease: "none",
      onUpdate: () => {
        dirty = true;
      },
      scrollTrigger: {
        trigger: section,
        start: "top top",
        end: () => "+=" + distance(),
        scrub: true,
        snap: {
          snapTo: (progress: number, trigger?: ScrollTrigger) => {
            const position = progress * 3;
            const phase = position % 1;
            if (
              arrowTween?.isActive() ||
              reduce.matches ||
              position >= 3 ||
              phase < 0.22 ||
              phase > 0.84
            )
              return progress;
            return (
              (trigger?.direction === -1
                ? Math.floor(position)
                : Math.ceil(position)) / 3
            );
          },
          inertia: false,
          delay: 0.4,
          duration: 0.85,
          ease: "power2.inOut",
        },
        invalidateOnRefresh: true,
      },
    },
  );
  function tick(_: number, ms: number) {
    if (!visible || document.hidden || (!dirty && reduce.matches)) return;
    dirty = false;
    const still = reduce.matches,
      raw = Math.min(3, scroll.value),
      i = Math.min(2, Math.floor(raw + (still ? 0.5 : 0.232))),
      fraction = raw % 1,
      p = Math.floor(raw) + fraction * fraction * (3 - 2 * fraction),
      dt = Math.min(ms, 65) * 0.001;
    state.index = i;
    state.progress = still ? i : p;
    state.burst = still ? 0 : Math.sin(Math.PI * p) ** 2;
    if (backgroundProgress !== state.progress)
      stage.style.setProperty(
        "--focus",
        String(still ? 0 : Math.min(1, state.burst * 3)),
      );
    state.time = still ? 0 : state.time + dt;
    const damping = 1 - Math.exp(-6 * dt);
    state.x = still ? 0 : state.x + (px - state.x) * damping;
    state.y = still ? 0 : state.y + (py - state.y) * damping;
    if (previous !== i) {
      const [word, name, , ink] = flavors[i];
      title.innerHTML = Array.from(word, (c) => "<span>" + c + "</span>").join(
        "",
      );
      title.setAttribute("aria-label", word);
      el("#nameText").textContent = name;
      el("#count").textContent = "0" + (i + 1) + " / 03";
      stage.style.setProperty("--ink", ink);
      fit();
      if (previous >= 0 && !still)
        gsap.from(title.children, {
          yPercent: i > previous ? 42 : -42,
          rotate: 6,
          duration: 0.46,
          stagger: 0.035,
          ease: "power3.out",
        });
      previous = i;
    }
    if (backgroundProgress !== state.progress) {
      backgroundProgress = state.progress;
      const low = Math.min(2, Math.floor(state.progress));
      stage.style.setProperty(
        "--bg",
        gsap.utils.interpolate(
          flavors[low][2],
          flavors[Math.min(2, low + 1)][2],
          state.progress - low,
        ),
      );
      title.style.opacity = String(1 - 0.78 * state.burst ** 4);
    }
    view.draw(state);
  }
  stage.onpointermove = (e) => {
    if (e.pointerType === "touch") return;
    const rect = stage.getBoundingClientRect();
    px = (e.clientX - rect.left) / rect.width - 0.5;
    py = (e.clientY - rect.top) / rect.height - 0.5;
  };
  stage.onpointerleave = () => {
    px = py = 0;
  };
  reduce.onchange = () => {
    gsap.killTweensOf(title.children);
    gsap.set(title.children, { clearProps: "transform" });
    dirty = true;
  };
  const effects = gsap.matchMedia();
  effects.add("(prefers-reduced-motion: no-preference)", () => {
    for (const [selector, tilt] of [
      [".poster", -14],
      [".word", -4],
      ["#drink", -8],
      [".faces", 6],
    ] as const) {
      const target = el(selector);
      gsap.from(target, {
        rotation: tilt,
        y: 45,
        scale: 0.91,
        ease: "power2.out",
        scrollTrigger: {
          trigger: target,
          start: "top bottom",
          end: "center 70%",
          scrub: true,
        },
      });
    }
  });
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    dirty = true;
  });
  observer.observe(stage);
  const sizes = new ResizeObserver(resize);
  sizes.observe(stage);
  resize();
  gsap.ticker.add(tick);
  addEventListener("pagehide", (e) => {
    if (!e.persisted) {
      effects.revert();
      observer.disconnect();
      sizes.disconnect();
      timeline.scrollTrigger?.kill();
      gsap.ticker.remove(tick);
      view.dispose?.();
    }
  });
  return (next: View) => {
    view.dispose?.();
    view = next;
    resize();
  };
}
