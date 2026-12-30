import { gsap } from "gsap";
import {
  CanvasTexture,
  CylinderGeometry,
  Mesh,
  MeshBasicMaterial,
  OrthographicCamera,
  Scene,
  SRGBColorSpace,
  WebGLRenderer,
} from "three";
const rotation = { value: 0 };
const art = document.querySelector<HTMLCanvasElement>("#art")!;
const box = document.querySelector<HTMLDialogElement>("#box")!;
const info = document.getElementById("info")!;
const titleText = document.getElementById("titleText")!;
const nameText = document.getElementById("nameText")!;
const count = document.getElementById("count")!;

const flavors = [
  ["TORANJA", "Toranja rosa", "#ffe9cb", "#e63422", "#ff7761", "#ffae20"],
  ["LIMÃO", "Limão-taiti", "#e3f7c5", "#006745", "#a2d637", "#61a120"],
  ["LARANJA", "Laranja-baía", "#ffdeb4", "#d84b00", "#ffb526", "#ff7900"],
];
let idx = 0,
  W = 0,
  H = 0,
  D = 1,
  angle = 0,
  target = 0,
  mouse = 0,
  frame = 0;
const ctx = art.getContext("2d")!,
  label = document.createElement("canvas"),
  l = label.getContext("2d")!,
  reduce = matchMedia("(prefers-reduced-motion: reduce)");
label.width = 1500;
label.height = 1080;
const surface = document.createElement("canvas");
const context = surface.getContext("webgl2");
const renderer = context
  ? new WebGLRenderer({ canvas: surface, context })
  : null;
renderer?.setSize(478, 1080, false);
const scene = new Scene();
const camera = new OrthographicCamera(-239, 239, 540, -540, 1, 2000);
camera.position.z = 1000;
const texture = new CanvasTexture(label);
texture.colorSpace = SRGBColorSpace;
const cylinder = new Mesh(
  new CylinderGeometry(239, 239, 1080, 160, 1, true),
  new MeshBasicMaterial({ map: texture }),
);
scene.add(cylinder);
Object.assign(window, { go, menu });
Object.defineProperty(window, "idx", { get: () => idx });

function go(i: number) {
  scrollTo({
    top: (((i + 3) % 3) * (document.body.offsetHeight - innerHeight)) / 2,
    behavior: reduce.matches ? "instant" : "smooth",
  });
}
function menu(list: boolean) {
  info.innerHTML = list
    ? flavors
        .map(
          (f, i) =>
            '<button onclick="box.close();go(' +
            i +
            ')">0' +
            (i + 1) +
            " " +
            f[1] +
            "</button>",
        )
        .join("")
    : '<strong>Fruta, gás e um pouco de barulho.</strong><p>ZUM! é uma marca fictícia de sodas cítricas. Cada lata tem uma cor, uma fruta e uma careta. A inspiração veio dos adesivos de feira e dos cartazes de rua.</p><button onclick="menu(true)">Ver sabores →</button>';
  box.showModal();
}
onkeydown = (e) => {
  if (!box.open && ["ArrowLeft", "ArrowRight"].includes(e.key))
    go(idx + (e.key == "ArrowRight" ? 1 : -1));
};
function ellipse(
  c: CanvasRenderingContext2D,
  x: number,
  y: number,
  a: number,
  b: number,
  col: string | CanvasGradient,
) {
  c.beginPath();
  c.ellipse(x, y, a, b, 0, 0, 7);
  c.fillStyle = col;
  c.fill();
}
function paint() {
  texture.needsUpdate = true;
  last = -1;
  const [word, name, bg, ink, pulp, rind] = flavors[idx],
    cream = "#fff6db",
    black = "#241826";
  document.querySelector("main")!.style.cssText =
    "--bg:" + bg + ";--ink:" + ink;
  titleText.textContent = word;
  nameText.textContent = name;
  count.textContent = "0" + (idx + 1) + " / 03";
  titleText.style.setProperty(
    "--x",
    String((0.925 * W) / titleText.offsetWidth),
  );
  l.fillStyle = ink;
  l.fillRect(0, 0, 1500, 1080);
  for (let x of [375, 1125]) {
    l.save();
    l.translate(x, 0);
    l.textAlign = "center";
    l.fillStyle = cream;
    l.font = "bold 27px Arial";
    l.fillText("★   SODA TROPICAL   ★", 0, 120);
    l.save();
    l.translate(0, 323);
    l.rotate(-0.135);
    l.transform(1, 0, -0.16, 1, 0, 0);
    l.font = "280px A";
    l.fillStyle = black;
    l.fillText("ZUM!", 5, 12, 535);
    l.fillStyle = cream;
    l.fillText("ZUM!", 0, 0, 535);
    l.restore();
    l.translate(0, 590);
    l.rotate(0.19);
    l.lineWidth = 10;
    l.strokeStyle = black;
    ellipse(l, 0, 0, 172, 170, rind);
    l.stroke();
    ellipse(l, 0, 0, 149, 147, cream);
    for (let i = 0; i < 10; i++) {
      l.rotate(Math.PI / 5);
      l.beginPath();
      l.arc(0, 0, 137, 0.04, 0.59);
      l.lineTo(12, 4);
      l.fillStyle = pulp;
      l.fill();
    }
    for (let j of [-1, 1]) {
      ellipse(l, j * 39, -34, 39, 58, cream);
      l.stroke();
      ellipse(l, j * 39 + 10, -28, 19, 36, black);
      ellipse(l, j * 39 + 14, -43, 6, 9, "white");
    }
    l.beginPath();
    l.moveTo(-83, 29);
    l.quadraticCurveTo(0, 66, 88, 14);
    l.bezierCurveTo(70, 130, -51, 142, -83, 29);
    l.fillStyle = black;
    l.fill();
    l.stroke();
    ellipse(l, 16, 86, 32, 12, "#ff8181");
    l.rotate(-0.19);
    l.fillStyle = cream;
    l.font = "62px A";
    l.fillText(name.toUpperCase(), 0, 299, 395);
    l.font = "bold 25px Arial";
    l.fillText("REFRIGERANTE  •  350 ml", 0, 360);
    l.restore();
  }
}
function fruit(
  c: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  rot: number,
  squish: number,
) {
  let f = flavors[idx];
  c.save();
  c.translate(x, y);
  c.rotate(rot);
  c.scale(r, r * squish);
  ellipse(c, 0, 0.12, 1, 1, f[5]);
  ellipse(c, 0, 0, 1, 1, f[5]);
  ellipse(c, 0, 0, 0.94, 0.94, "#fff4cc");
  for (let j = 0; j < 10; j++) {
    c.rotate(Math.PI / 5);
    c.beginPath();
    c.arc(0, 0, 0.85, 0.024, 0.6);
    c.lineTo(0.09, 0.03);
    c.fillStyle = f[4];
    c.fill();
    for (let k = 1; k < 35; k++) {
      let a = 0.06 + ((k * 0.153) % 0.5),
        b = 0.17 + ((k * 0.127) % 0.61);
      ellipse(
        c,
        b * Math.cos(a),
        b * Math.sin(a),
        0.037,
        0.011,
        k % 2 ? "#fff9ba66" : "#96231328",
      );
    }
  }
  c.restore();
}
function leaf(
  c: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  a: number,
) {
  c.save();
  c.translate(x, y);
  c.rotate(a);
  c.scale(r, r);
  for (let j of [1, -1]) {
    c.beginPath();
    c.moveTo(-1, 0);
    c.quadraticCurveTo(0, j * 0.94, 1, 0);
    c.fillStyle = j == 1 ? "#104f28" : "#61a132";
    c.fill();
  }
  c.restore();
}
const wrap = document.createElement("canvas"),
  wctx = wrap.getContext("2d")!;
wrap.width = 478;
wrap.height = 1080;
let last = -1;
function can(c: CanvasRenderingContext2D, t: number) {
  c.save();
  c.scale(1 / 1080, 1 / 1080);
  function metal(y: number, w: number, h: number, colors: string[]) {
    let g = c.createLinearGradient(-w, 0, w, 0);
    colors.forEach((v, i) => g.addColorStop(i / (colors.length - 1), v));
    c.fillStyle = g;
    c.beginPath();
    c.roundRect(-w, y, w * 2, h, 12);
    c.fill();
  }
  let silver = [
    "#635f59",
    "#fff",
    "#a9a9a6",
    "#eee",
    "#888",
    "#4b4a47",
    "#ddd",
    "#68635e",
  ];
  metal(-540, 212, 1080, silver);
  c.save();
  c.beginPath();
  c.moveTo(-199, -518);
  c.bezierCurveTo(-201, -491, -239, -483, -239, -443);
  c.lineTo(-239, 453);
  c.quadraticCurveTo(-239, 488, -207, 521);
  c.lineTo(207, 521);
  c.quadraticCurveTo(239, 488, 239, 453);
  c.lineTo(239, -443);
  c.bezierCurveTo(239, -483, 201, -491, 199, -518);
  c.closePath();
  c.clip();
  if (last !== t) {
    last = t;
    if (renderer) {
      cylinder.rotation.y = -2 * Math.PI * (t + 0.25);
      renderer.render(scene, camera);
      wctx.drawImage(renderer.domElement, 0, 0);
    } else
      for (let i = -239; i < 239; i++) {
        let u = (375 + 1500 * (t + Math.asin(i / 239) / 6.283) + 15000) % 1500;
        wctx.drawImage(label, Math.floor(u), 0, 1, 1080, i + 239, 0, 1, 1080);
      }
  }
  c.drawImage(wrap, -239, -540);
  metal(-540, 240, 1080, [
    "#13071888",
    "#fff1",
    "#fff5",
    "#fff1",
    "#fff0",
    "#fff0",
    "#10051524",
    "#15081855",
    "#15070299",
    "#fff3",
  ]);
  let g = c.createLinearGradient(0, -520, 0, 520);
  for (let [n, v] of [
    [0, "#0006"],
    [0.04, "#fff3"],
    [0.08, "#fff0"],
    [0.92, "#0000"],
    [0.98, "#0006"],
    [1, "#fff5"],
  ] as const)
    g.addColorStop(n, v);
  c.fillStyle = g;
  c.fillRect(-240, -520, 480, 1040);
  for (let i = 1; i < 230; i++) {
    let x = Math.sin(i * 354.21) * 229,
      y = ((i * 117.32) % 992) - 492,
      r = 1 + (i % 7) ** 2 * 0.13;
    ellipse(c, x, y, r, r * 1.18, "#30061631");
    ellipse(c, x - r * 0.3, y - r * 0.55, r * 0.45, r * 0.29, "#ffffff99");
  }
  c.restore();
  metal(-540, 214, 23, silver);
  metal(517, 211, 22, silver);
  c.restore();
}
function draw(ms: number) {
  frame = 0;
  let c = ctx,
    m = W < 700,
    b = Math.min(H * 0.61, W * (m ? 0.92 : 0.52)),
    a = reduce.matches ? 0 : ms * 0.001;
  if (reduce.matches) angle = target;
  if (Math.abs(target - angle) < 0.0001) angle = target;
  let v = Math.sin(angle * Math.PI),
    z = Math.sin(a * 1.7) * b * 0.014;
  c.setTransform(D, 0, 0, D, 0, 0);
  c.clearRect(0, 0, W, H);
  c.translate(W / 2, H * 0.47);
  leaf(c, -W * 0.28 + z, -b * 0.46, b * 0.113, -0.61 + v);
  leaf(c, W * 0.34 - z, b * 0.39, b * 0.097, -0.84 + v);
  fruit(
    c,
    W * (m ? 0.33 : 0.29) + z,
    -b * 0.396,
    b * 0.159,
    a * 0.14 + v - 0.6,
    0.79,
  );
  fruit(
    c,
    -W * (m ? 0.33 : 0.296) - z,
    b * 0.35,
    b * 0.172,
    -0.55 - a * 0.13 - v,
    0.66,
  );
  c.save();
  c.translate(0, b * 0.56);
  c.scale(1, 0.11);
  let g = c.createRadialGradient(0, 0, 0, 0, 0, b * 0.32);
  g.addColorStop(0, "#52210044");
  g.addColorStop(1, "#52210000");
  ellipse(c, 0, 0, b * 0.32, b * 0.32, g);
  c.restore();
  c.translate(0, z);
  c.rotate(0.205 + v * 0.32 + mouse * 0.06);
  c.scale(b, b);
  can(c, angle + mouse * 0.035);
  if (!reduce.matches) frame = requestAnimationFrame(draw);
}
function update() {
  let f = (scrollY * 2) / (document.body.offsetHeight - innerHeight),
    n = Math.min(2, Math.max(0, Math.round(f)));
  target = reduce.matches ? n : f;
  gsap.to(rotation, {
    value: target,
    duration: reduce.matches ? 0 : 0.42,
    ease: "power3.out",
    overwrite: true,
    onUpdate: () => {
      angle = rotation.value;
    },
  });
  if (n !== idx) {
    idx = n;
    paint();
  }
  if (!frame) frame = requestAnimationFrame(draw);
}
function size() {
  W = innerWidth;
  H = innerHeight;
  D = Math.min(2, devicePixelRatio);
  art.width = W * D;
  art.height = H * D;
  titleText.style.fontSize =
    Math.min(W * (W < 700 ? 0.48 : 0.3), H * 0.44) + "px";
  paint();
  update();
}
document.fonts.load("40px A").then(() => {
  size();
  onresize = size;
  onscroll = update;
  reduce.onchange = update;
  onpointermove = (e) => {
    mouse = reduce.matches ? 0 : e.clientX / W - 0.5;
  };
});
