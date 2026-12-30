import { makeLabel, flavors } from "./art";
import { controls, animate, el } from "./motion";
import { fallback } from "./fallback";
import { mixer } from "./mixer";
controls();
async function start() {
  await document.fonts.load("40px A");
  const labels = flavors.map((_, i) => makeLabel(i));
  mixer(labels);
  const canvas = el<HTMLCanvasElement>("#art");
  const swap = animate(fallback(canvas, labels));
  const surface = document.createElement("canvas");
  const context = surface.getContext("webgl2", {
    alpha: true,
    antialias: true,
  });
  if (!context) return;
  try {
    const { studio } = await import("./studio");
    const view = await studio(surface, context, labels);
    if (context.isContextLost()) return view.dispose?.();
    surface.id = "art";
    surface.setAttribute("aria-hidden", "true");
    surface.addEventListener(
      "webglcontextlost",
      (e) => {
        e.preventDefault();
        surface.replaceWith(canvas);
        swap(fallback(canvas, labels));
      },
      { once: true },
    );
    canvas.replaceWith(surface);
    swap(view);
  } catch (error) {
    console.warn("Modo 2D", error);
  }
}
start();
