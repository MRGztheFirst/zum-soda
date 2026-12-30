import { ellipse, flavors } from "./art";
import type { Pose } from "./motion";
export function fallback(art: HTMLCanvasElement, labels: HTMLCanvasElement[]) {
  let idx = 0,
    label = labels[0],
    W = 0,
    H = 0,
    D = 1;
  const ctx = art.getContext("2d")!;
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

  return {
    resize(width: number, height: number) {
      W = width;
      H = height;
      D = Math.min(2, devicePixelRatio);
      art.width = W * D;
      art.height = H * D;
    },
    draw({ index, time: a, progress: angle, x: mouse }: Pose) {
      if (index !== idx) {
        idx = index;
        label = labels[idx];
        last = -1;
      }
      let c = ctx,
        m = W < 700,
        b = Math.min(H * 0.635, W * (m ? 0.95 : 0.52));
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
      can(c, angle * 0.5 + mouse * 0.035);
    },
  };
}
