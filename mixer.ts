import { gsap } from "gsap";
import { flavors, ellipse } from "./art";
import { el, reduce } from "./motion";
type Fruit = {
  icon: number;
  x: number;
  y: number;
  size: number;
  turn: number;
  squash: number;
};
type Drop = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
};
const WIDTH = 660,
  HEIGHT = 760,
  SKY = 150,
  SCALE = 1.5;
const SURFACE = 207,
  LEFT = 128,
  RIGHT = 532,
  COLUMNS = 28;
const FLOATING = { x: 330, y: 433, size: 274 },
  GARNISH = { x: 480, y: 111, size: 206 };
export function mixer(labels: HTMLCanvasElement[]) {
  const icons = labels.map((label) => {
    const icon = document.createElement("canvas");
    icon.width = icon.height = 380;
    const c = icon.getContext("2d")!;
    c.beginPath();
    c.arc(190, 190, 176, 0, Math.PI * 2);
    c.clip();
    c.drawImage(label, 185, 400, 380, 380, 0, 0, 380, 380);
    el(".faces").append(icon);
    return icon;
  });
  const ratio = el<HTMLInputElement>("#ratio"),
    canvas = el<HTMLCanvasElement>("#drink"),
    figure = el("#mistura figure"),
    word = el("#mistura h2 span"),
    c = canvas.getContext("2d")!;
  canvas.width = WIDTH * SCALE;
  canvas.height = (HEIGHT + SKY) * SCALE;
  const choices = [0, 1];
  const groups = [el("#base"), el("#extra")];
  const floating: Fruit = { icon: 0, ...FLOATING, turn: 0, squash: 0 },
    garnish: Fruit = { icon: 1, ...GARNISH, turn: 0, squash: 0 };
  const shown = [-1, -1];
  const moves: (gsap.core.Timeline | undefined)[] = [];
  const liquid = [
    { from: flavors[1][4], to: flavors[1][4], mix: 1 },
    { from: flavors[0][4], to: flavors[0][4], mix: 1 },
  ];
  const state = { cut: 0.35, lean: 0, fizz: 0 };
  const heights = new Float32Array(COLUMNS),
    speeds = new Float32Array(COLUMNS);
  const bubbles = Array.from({ length: 64 }, (_, j) => ({
    x: 150 + ((j * 51) % 365),
    y: 213 + ((j * 113) % 413),
    size: 2 + (j % 6),
    phase: j * 1.7,
  }));
  let drops: Drop[] = [],
    time = 0,
    running = false,
    arrived = false,
    pointer = 0;
  const column = (x: number) =>
    gsap.utils.clamp(
      0,
      COLUMNS - 1,
      Math.round(((x - LEFT) / (RIGHT - LEFT)) * (COLUMNS - 1)),
    );
  const tone = (k: number): string =>
    gsap.utils.interpolate(liquid[k].from, liquid[k].to, liquid[k].mix);
  function wave(x: number, force: number, reach = 3) {
    const center = column(x);
    for (let i = -reach; i <= reach; i++)
      if (heights[center + i] !== undefined)
        speeds[center + i] += force * Math.cos((i / (reach + 1)) * 1.57);
  }
  function burst(x: number, y: number, count: number, color: string) {
    for (let i = 0; i < count; i++) {
      const side = Math.random() * 2 - 1;
      drops.push({
        x: x + side * 90,
        y,
        vx: side * (90 + Math.random() * 230),
        vy: -(260 + Math.random() * 520) * (1.1 - Math.abs(side) * 0.45),
        size: 5 + Math.random() * 11,
        color: Math.random() < 0.18 ? "#fff6db" : color,
      });
    }
  }
  function recolor() {
    const [a, b] = choices,
      r = Number(ratio.value);
    [flavors[r === 100 ? a : b][4], flavors[r === 0 ? b : a][4]].forEach(
      (color, k) => {
        const band = liquid[k];
        if (band.to === color) return;
        band.from = tone(k);
        band.to = color;
        band.mix = 0;
        gsap.to(band, { mix: 1, duration: 0.55, ease: "sine.out" });
      },
    );
  }
  function land(k: number, fruit: Fruit) {
    const color = flavors[fruit.icon][4];
    recolor();
    state.fizz = 1;
    if (k === 0) {
      wave(330, 620, 4);
      burst(330, 190, 30, color);
    } else {
      wave(470, 300);
      burst(450, 150, 12, color);
    }
    gsap.fromTo(
      state,
      { lean: k === 0 ? -0.035 : 0.05 },
      { lean: 0, duration: 1.5, ease: "elastic.out(1,.3)" },
    );
    gsap.fromTo(
      fruit,
      { squash: 0.24 },
      { squash: 0, duration: 0.9, ease: "elastic.out(1,.35)" },
    );
    gsap.fromTo(
      word,
      { scaleX: 1.07, scaleY: 0.86, rotation: k === 0 ? -2 : 2 },
      {
        scaleX: 1,
        scaleY: 1,
        rotation: 0,
        duration: 1,
        ease: "elastic.out(1,.35)",
        overwrite: true,
        clearProps: "transform",
      },
    );
  }
  function dive(k: number, icon: number, delay: number) {
    const fruit = k === 0 ? floating : garnish,
      rest = k === 0 ? FLOATING : GARNISH;
    moves[k]?.kill();
    const move = gsap.timeline({ delay });
    moves[k] = move;
    move
      .to(fruit, { size: 0, duration: 0.16, ease: "back.in(2)" })
      .call(() => {
        fruit.icon = icon;
      })
      .set(fruit, { x: rest.x - 14, y: 4, turn: -1.5, squash: 0 })
      .to(fruit, { size: rest.size, duration: 0.3, ease: "back.out(2)" })
      .to(fruit, {
        x: rest.x,
        y: k === 0 ? 215 : rest.y,
        turn: 0.12,
        duration: 0.26,
        ease: "power2.in",
      })
      .call(() => land(k, fruit));
    if (k === 0)
      move
        .to(fruit, { y: rest.y + 74, duration: 0.3, ease: "power2.out" })
        .to(fruit, {
          y: rest.y,
          turn: 0,
          duration: 1.3,
          ease: "elastic.out(1,.45)",
        });
    else move.to(fruit, { turn: 0, duration: 1.1, ease: "elastic.out(1,.3)" });
  }
  function flip(k: number, icon: number) {
    const fruit = k === 0 ? floating : garnish,
      rest = k === 0 ? FLOATING : GARNISH;
    moves[k]?.kill();
    fruit.x = rest.x;
    moves[k] = gsap
      .timeline()
      .to(fruit, { size: 0, y: rest.y, duration: 0.12, ease: "power2.in" })
      .call(() => {
        fruit.icon = icon;
      })
      .to(fruit, {
        size: rest.size,
        turn: 0,
        squash: 0,
        duration: 0.45,
        ease: "back.out(2.4)",
      });
  }
  function settle() {
    [floating, garnish].forEach((fruit, k) => {
      moves[k]?.kill();
      gsap.killTweensOf(fruit);
      Object.assign(fruit, k === 0 ? FLOATING : GARNISH, {
        icon: shown[k],
        turn: 0,
        squash: 0,
      });
    });
    gsap.killTweensOf(state);
    state.cut = 1 - Number(ratio.value) / 100;
    state.lean = state.fizz = 0;
    recolor();
    liquid.forEach((band) => {
      gsap.killTweensOf(band);
      band.mix = 1;
    });
    heights.fill(0);
    speeds.fill(0);
    drops = [];
    paint();
  }
  function update(falling: boolean) {
    const [a, b] = choices,
      r = Number(ratio.value);
    groups.forEach((g, k) =>
      Array.from(g.children).forEach((button, i) =>
        button.setAttribute("aria-pressed", String(i === choices[k])),
      ),
    );
    const name = (i: number) => flavors[i][1];
    el("#amount").textContent = r + "% / " + (100 - r) + "%";
    el("figcaption").textContent =
      (r ? name(a) : "") +
      (r && r < 100 ? " + " : "") +
      (r < 100 ? name(b) : "");
    ratio.setAttribute(
      "aria-valuetext",
      r + "% " + name(a) + ", " + (100 - r) + "% " + name(b),
    );
    ratio.style.setProperty("--first", flavors[a][4]);
    ratio.style.setProperty("--second", flavors[b][4]);
    ratio.style.setProperty("--amount", String(r / 100));
    el("#mistura").style.setProperty(
      "--paper",
      "color-mix(in srgb," +
        flavors[a][2] +
        " " +
        r +
        "%," +
        flavors[b][2] +
        ")",
    );
    const next = [r >= 50 ? a : b, r === 100 ? a : b],
      changed = next.map((icon, k) => icon !== shown[k]);
    next.forEach((icon, k) => (shown[k] = icon));
    if (reduce.matches || !arrived) return settle();
    gsap.to(state, {
      cut: 1 - r / 100,
      duration: 0.5,
      ease: "power2.out",
      overwrite: "auto",
    });
    if (!falling) {
      recolor();
      changed.forEach((yes, k) => yes && flip(k, next[k]));
      return;
    }
    let delay = 0;
    changed.forEach((yes, k) => {
      if (!yes) return;
      dive(k, next[k], delay);
      delay += 0.2;
    });
    if (!delay) {
      recolor();
      stir(330, 260);
    }
  }
  function stir(x: number, force: number) {
    wave(x, force);
    state.fizz = 1;
  }
  function step(dt: number) {
    time += dt;
    state.fizz *= Math.exp(-dt * 1.1);
    for (let n = 0; n < 2; n++) {
      const t = dt / 2;
      for (let i = 0; i < COLUMNS; i++) {
        const near =
          (heights[Math.max(0, i - 1)] +
            heights[Math.min(COLUMNS - 1, i + 1)]) /
            2 -
          heights[i];
        speeds[i] += (near * 620 - heights[i] * 46) * t;
        speeds[i] *= Math.exp(-2.1 * t);
      }
      for (let i = 0; i < COLUMNS; i++)
        heights[i] = gsap.utils.clamp(-46, 58, heights[i] + speeds[i] * t);
    }
    for (const bubble of bubbles) {
      bubble.y -= (18 + bubble.size * 9) * (1 + state.fizz * 5) * dt;
      if (bubble.y < SURFACE + 14 + heights[column(bubble.x)]) bubble.y = 640;
    }
    drops = drops.filter((drop) => {
      drop.vy += 1750 * dt;
      drop.x += drop.vx * dt;
      drop.y += drop.vy * dt;
      if (drop.vy > 0 && drop.y > SURFACE && drop.x > 150 && drop.x < 510) {
        wave(drop.x, drop.size * 2, 1);
        return false;
      }
      return drop.y < 690;
    });
  }
  function draw(fruit: Fruit, bob = 0, sway = 0) {
    if (fruit.size < 1) return;
    c.save();
    c.translate(fruit.x, fruit.y + bob);
    c.rotate(fruit.turn + sway);
    c.scale(1 + fruit.squash, 1 - fruit.squash);
    c.drawImage(
      icons[fruit.icon],
      -fruit.size / 2,
      -fruit.size / 2,
      fruit.size,
      fruit.size,
    );
    c.restore();
  }
  function surface(edge: number, calm: number) {
    for (let i = 0; i < COLUMNS; i++) {
      const u = (i / (COLUMNS - 1)) * 2 - 1;
      c.lineTo(
        LEFT + ((u + 1) / 2) * (RIGHT - LEFT),
        SURFACE + edge * 24 * Math.sqrt(1 - u * u) + heights[i] * calm,
      );
    }
  }
  function glass() {
    c.beginPath();
    c.moveTo(133, 138);
    c.lineTo(175, 652);
    c.quadraticCurveTo(330, 705, 485, 652);
    c.lineTo(527, 138);
  }
  function paint() {
    const still = reduce.matches;
    c.setTransform(SCALE, 0, 0, SCALE, 0, SKY * SCALE);
    c.clearRect(0, -SKY, WIDTH, HEIGHT + SKY);
    ellipse(c, 330, 686, 204, 24, "#35140a24");
    c.translate(330, 652);
    c.rotate(0.09 + state.lean);
    c.translate(-330, -652);
    c.lineWidth = 10;
    c.lineJoin = c.lineCap = "round";
    c.strokeStyle = "#231813";
    glass();
    c.closePath();
    c.fillStyle = "#fff9";
    c.fill();
    ellipse(c, 330, 138, 197, 32, "#fff6db");
    c.stroke();
    c.save();
    glass();
    c.closePath();
    c.clip();
    const top = tone(0),
      bottom = tone(1);
    c.beginPath();
    surface(1, 1);
    c.lineTo(RIGHT, 634);
    c.lineTo(LEFT, 634);
    c.closePath();
    c.fillStyle = top;
    c.fill();
    c.save();
    c.clip();
    const line = 204 + 428 * state.cut;
    for (const [offset, alpha] of [
      [-20, 0.34],
      [0, 0.52],
      [20, 1],
    ]) {
      c.beginPath();
      for (let x = LEFT; x <= RIGHT; x += 12)
        c.lineTo(
          x,
          line +
            offset +
            7 * Math.sin(x * 0.026 + time * 1.3 + offset * 0.05) +
            heights[column(x)] * 0.45,
        );
      c.lineTo(RIGHT + 12, 640);
      c.lineTo(LEFT, 640);
      c.closePath();
      c.globalAlpha = alpha;
      c.fillStyle = bottom;
      c.fill();
    }
    c.globalAlpha = 1;
    for (const { x, y, size, phase } of bubbles)
      ellipse(
        c,
        x + (still ? 0 : Math.sin(time * 2 + phase) * 4),
        y,
        size,
        size,
        "#fff7",
      );
    c.restore();
    c.beginPath();
    surface(-1, 0.55);
    for (let i = COLUMNS - 1; i >= 0; i--) {
      const u = (i / (COLUMNS - 1)) * 2 - 1;
      c.lineTo(
        LEFT + ((u + 1) / 2) * (RIGHT - LEFT),
        SURFACE + 24 * Math.sqrt(1 - u * u) + heights[i],
      );
    }
    c.closePath();
    c.fillStyle = gsap.utils.interpolate(top, "#ffffff", 0.3);
    c.fill();
    c.fillStyle = "#fff5";
    c.transform(1, 0, 0.08, 1, 0, 0);
    c.fillRect(145, 160, 18, 480);
    c.restore();
    const slope = (heights[column(400)] - heights[column(260)]) / 140;
    draw(
      floating,
      still ? 0 : Math.sin(time * 1.7) * 6,
      still ? 0 : Math.sin(time * 1.1) * 0.05 + slope * 0.6,
    );
    glass();
    c.stroke();
    c.beginPath();
    c.ellipse(330, 138, 197, 32, 0, 0, Math.PI);
    c.stroke();
    draw(garnish, 0, still ? 0 : Math.sin(time * 1.4 + 1) * 0.03);
    for (const drop of drops)
      ellipse(c, drop.x, drop.y, drop.size, drop.size, drop.color);
  }
  function frame(_: number, ms: number) {
    step(Math.min(ms, 40) / 1000);
    paint();
  }
  function run(on: boolean) {
    if (on === running) return;
    running = on;
    if (on) gsap.ticker.add(frame);
    else gsap.ticker.remove(frame);
  }
  groups.forEach((group, k) =>
    flavors.forEach((f, i) => {
      const button = document.createElement("button");
      const face = document.createElement("canvas");
      face.width = face.height = 112;
      face.getContext("2d")!.drawImage(icons[i], 0, 0, 112, 112);
      face.setAttribute("aria-hidden", "true");
      button.className = "fruit";
      button.style.setProperty("--flavor", f[4]);
      button.append(face, f[0][0] + f[0].slice(1).toLowerCase());
      button.onclick = () => {
        if (choices[1 - k] === i) choices[1 - k] = choices[k];
        choices[k] = i;
        update(true);
      };
      group.append(button);
    }),
  );
  ratio.oninput = () => update(false);
  figure.onpointermove = (e) => {
    if (!running) return;
    const box = figure.getBoundingClientRect(),
      x = ((e.clientX - box.left) / box.width) * WIDTH;
    if (pointer) wave(x, gsap.utils.clamp(-90, 90, (x - pointer) * 3.2), 2);
    pointer = x;
  };
  figure.onpointerleave = () => {
    pointer = 0;
  };
  figure.onpointerdown = (e) => {
    if (!running) return;
    const box = figure.getBoundingClientRect(),
      x = ((e.clientX - box.left) / box.width) * WIDTH;
    stir(x, 420);
    burst(330, 190, 8, tone(0));
    gsap.fromTo(
      floating,
      { squash: 0.16 },
      { squash: 0, duration: 0.8, ease: "elastic.out(1,.35)" },
    );
  };
  reduce.addEventListener("change", () => {
    if (!reduce.matches) return;
    run(false);
    settle();
  });
  update(false);
  if (!reduce.matches) {
    floating.size = garnish.size = 0;
    paint();
  }
  new IntersectionObserver(
    ([entry]) => {
      if (reduce.matches) {
        if (!arrived) settle();
        arrived = true;
        return;
      }
      run(entry.isIntersecting);
      if (arrived || entry.intersectionRatio < 0.45) return;
      arrived = true;
      dive(0, shown[0], 0.1);
      dive(1, shown[1], 0.45);
    },
    { threshold: [0, 0.45] },
  ).observe(figure);
}
