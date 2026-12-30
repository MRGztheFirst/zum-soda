import * as T from "three";
import { flavors, ellipse } from "./art";
import { random } from "./can";
function texture(size: number, paint: (c: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  paint(canvas.getContext("2d")!);
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  return map;
}
function flesh(i: number) {
  const rand = random(78 + i);
  return texture(768, (c) => {
    c.translate(384, 384);
    const [, , , , pulp, rind] = flavors[i];
    ellipse(c, 0, 0, 385, 385, rind);
    ellipse(c, 0, 0, 361, 361, "#fff4cd");
    for (let j = 0; j < 11; j++) {
      c.rotate((Math.PI * 2) / 11);
      c.save();
      c.beginPath();
      c.moveTo(25, 2);
      c.lineTo(308, 4);
      c.quadraticCurveTo(339, 2, 336, 40);
      c.arc(0, 0, 338, 0.12, 0.47);
      c.quadraticCurveTo(297, 184, 271, 168);
      c.closePath();
      c.fillStyle = pulp;
      c.fill();
      c.clip();
      for (let k = 0; k < 620; k++) {
        const t = rand() * 0.58,
          r = 25 + rand() * 320;
        c.save();
        c.rotate(t);
        c.translate(r, 0);
        c.rotate((rand() - 0.5) * 0.65);
        const a = 5 + rand() * 17,
          b = 2 + rand() * 3.5;
        ellipse(c, 0, 0, a, b, rand() < 0.55 ? "#fffbaa35" : "#87210123");
        ellipse(c, -1, -b * 0.6, a * 0.7, b * 0.26, "#fffed859");
        c.restore();
      }
      c.restore();
      if (j % 3 === 1) {
        const x = 66 + rand() * 64;
        c.save();
        c.rotate(0.26);
        ellipse(c, x, 0, 21, 10, "#88411166");
        ellipse(c, x, -3, 19, 9, "#fff5cb");
        c.restore();
      }
    }
    ellipse(c, 0, 0, 33, 33, "#fff4cd");
  });
}
export function fruits() {
  const rand = random(42);
  const peel = texture(512, (c) => {
    c.fillStyle = "#fada99";
    c.fillRect(0, 0, 512, 512);
    for (let j = 0; j < 23000; j++) {
      const x = rand() * 512,
        y = rand() * 512;
      ellipse(c, x, y, rand() * 2 + 0.5, 1.4, "#9a48033d");
      ellipse(c, x, y + 1, 1, 0.6, "#ffffff88");
    }
  });
  const skin = new T.MeshStandardMaterial({
    map: peel,
    bumpMap: peel,
    bumpScale: 0.16,
    roughness: 0.49,
  });
  const maps = flavors.map((_, i) => flesh(i));
  const pulp = new T.MeshStandardMaterial({
    map: maps[0],
    bumpMap: maps[0],
    bumpScale: 0.1,
    roughness: 0.34,
  });
  const face = new T.CircleGeometry(1, 64);
  const whole = new T.Mesh(new T.SphereGeometry(1, 40, 28), skin);
  const half = new T.Group(),
    slice = new T.Group();
  const dome = new T.Mesh(
    new T.SphereGeometry(1, 48, 20, 0, Math.PI * 2, 0, Math.PI / 2),
    skin,
  );
  dome.rotation.x = -Math.PI / 2;
  half.add(dome, new T.Mesh(face, pulp));
  const edge = new T.Mesh(
    new T.CylinderGeometry(1, 1, 0.24, 64, 1, true),
    skin,
  );
  edge.rotation.x = Math.PI / 2;
  slice.add(edge);
  for (const d of [-1, 1]) {
    const disc = new T.Mesh(face, pulp);
    disc.position.z = d * 0.12;
    disc.rotation.y = d === 1 ? 0 : Math.PI;
    slice.add(disc);
  }
  const blade = new T.PlaneGeometry(2, 2, 20, 10);
  const pos = blade.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i),
      y = pos.getY(i),
      w = Math.cos((x * Math.PI) / 2);
    pos.setXYZ(
      i,
      x,
      y * w * 0.42,
      0.4 * x * x + 0.23 * Math.abs(y) * w + 0.18 * x * y,
    );
  }
  blade.computeVertexNormals();
  const veins = texture(256, (c) => {
    c.fillStyle = "#42841a";
    c.fillRect(0, 0, 256, 256);
    c.fillStyle = "#e9ef7788";
    c.fillRect(0, 126, 256, 4);
    for (let i = 0; i < 12; i++)
      for (let d of [-1, 1]) {
        c.beginPath();
        c.moveTo(i * 23 - 24, 128);
        c.quadraticCurveTo(
          i * 23 + 16,
          128 + d * 18,
          i * 23 + 30,
          128 + d * 128,
        );
        c.strokeStyle = "#c4eb7844";
        c.lineWidth = 2;
        c.stroke();
      }
  });
  const leaf = new T.Mesh(
    blade,
    new T.MeshStandardMaterial({
      map: veins,
      side: T.DoubleSide,
      roughness: 0.41,
    }),
  );
  const sprig = leaf.clone();
  sprig.scale.setScalar(0.56);
  sprig.position.set(0.28, 0.95, 0.35);
  sprig.rotation.z = 0.43;
  whole.add(sprig);
  const items = [half, slice, whole, leaf, leaf.clone()];
  const colors = [0xffaa30, 0x86c218, 0xff7900].map((c) => new T.Color(c));
  return {
    items,
    maps,
    change(p: number) {
      const i = Math.floor(p);
      skin.color.copy(colors[i]).lerp(colors[Math.ceil(p)], p - i);
      pulp.map = pulp.bumpMap = maps[Math.round(p)];
    },
  };
}
