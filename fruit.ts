import * as T from "three";
const sources = [
  new URL("./textures/peel.webp", import.meta.url),
  new URL("./textures/leaf.webp", import.meta.url),
  new URL("./textures/grapefruit.webp", import.meta.url),
  new URL("./textures/lime.webp", import.meta.url),
  new URL("./textures/orange.webp", import.meta.url),
];
async function texture(source: URL) {
  const image = new Image();
  image.src = source.href;
  await image.decode();
  const map = new T.Texture(image);
  map.colorSpace = T.SRGBColorSpace;
  map.needsUpdate = true;
  return map;
}
export async function fruits() {
  const [peel, veins, ...maps] = await Promise.all(sources.map(texture));
  const skin = new T.MeshStandardMaterial({
    map: peel,
    bumpMap: peel,
    bumpScale: 0.16,
    roughness: 0.49,
  });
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
