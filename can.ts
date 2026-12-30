import * as T from "three";
export function random(seed: number) {
  return () =>
    (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
}
export function can(labels: HTMLCanvasElement[]) {
  const group = new T.Group();
  const metal = new T.MeshStandardMaterial({
    color: 0xe1e1df,
    metalness: 0.96,
    roughness: 0.23,
    side: T.DoubleSide,
  });
  const groove = metal.clone();
  groove.color.set(0x686666);
  const maps = labels.map((label) => {
    const t = new T.CanvasTexture(label);
    t.wrapS = T.RepeatWrapping;
    t.offset.x = 0.25;
    t.colorSpace = T.SRGBColorSpace;
    t.anisotropy = 4;
    return t;
  });
  const print = new T.MeshPhysicalMaterial({
    map: maps[0],
    metalness: 0.32,
    roughness: 0.29,
    clearcoat: 0.53,
    clearcoatRoughness: 0.235,
  });
  const blend = { value: 0 },
    other = { value: maps[1] };
  print.onBeforeCompile = (s) => {
    s.uniforms.mixLabel = blend;
    s.uniforms.nextLabel = other;
    s.fragmentShader =
      "uniform sampler2D nextLabel; uniform float mixLabel;\n" +
      s.fragmentShader.replace(
        "#include <map_fragment>",
        "diffuseColor *= mix(texture2D(map,vMapUv),texture2D(nextLabel,vMapUv),mixLabel);",
      );
  };
  function lathe(points: number[][], material: T.Material) {
    const g = new T.LatheGeometry(
      points.map(([r, y]) => new T.Vector2(r, y)),
      96,
    );
    const uv = g.attributes.uv;
    for (let i = 0; i < uv.count; i++)
      uv.setY(i, 0.5 + g.attributes.position.getY(i) / 4.52);
    group.add(new T.Mesh(g, material));
  }
  lathe(
    [
      [0.852, -2.18],
      [0.877, -2.15],
      [0.966, -2.035],
      [0.99, -1.988],
      [1, -1.91],
      [1, 1.84],
      [0.995, 1.89],
      [0.978, 1.93],
      [0.936, 1.986],
      [0.862, 2.09],
      [0.844, 2.125],
      [0.844, 2.185],
    ],
    print,
  );
  lathe(
    [
      [0, -2.02],
      [0.53, -2.05],
      [0.7, -2.135],
      [0.758, -2.233],
      [0.78, -2.254],
      [0.84, -2.254],
      [0.86, -2.23],
      [0.87, -2.164],
    ],
    metal,
  );
  lathe(
    [
      [0.84, 2.155],
      [0.882, 2.167],
      [0.892, 2.19],
      [0.892, 2.23],
      [0.877, 2.253],
      [0.854, 2.259],
      [0.825, 2.25],
      [0.805, 2.21],
      [0.765, 2.123],
      [0.73, 2.125],
      [0.7, 2.17],
      [0, 2.17],
    ],
    metal,
  );
  function ring(
    radius: number,
    tube: number,
    y: number,
    z = 0,
    aspect = 1,
    mat = metal,
  ) {
    const mesh = new T.Mesh(new T.TorusGeometry(radius, tube, 8, 56), mat);
    mesh.rotation.x = -Math.PI / 2;
    mesh.scale.x = aspect;
    mesh.position.set(0, y, z);
    group.add(mesh);
    return mesh;
  }
  ring(0.86, 0.021, 2.236);
  ring(0.75, 0.012, 2.139, 0, 1, groove);
  ring(0.265, 0.012, 2.171, 0.34, 0.83, groove);
  ring(0.807, 0.033, -2.223);
  ring(0.217, 0.06, 2.213, -0.226, 0.73);
  ring(0.125, 0.049, 2.207, 0.08, 1.35);
  const stud = new T.Mesh(
    new T.CylinderGeometry(0.072, 0.08, 0.065, 24),
    metal,
  );
  stud.position.y = 2.21;
  group.add(stud);
  const rand = random(12),
    obj = new T.Object3D();
  const drops = new T.InstancedMesh(
    new T.SphereGeometry(1, 8, 6),
    new T.MeshPhysicalMaterial({
      roughness: 0.12,
      metalness: 0.12,
      transparent: true,
      opacity: 0.48,
      color: 0xfffaff,
      envMapIntensity: 1.6,
    }),
    750,
  );
  for (let i = 0; i < drops.count; i++) {
    const a = rand() * Math.PI * 2,
      r = 0.004 + 0.031 * rand() ** 4;
    obj.position.set(
      Math.sin(a) * 0.997,
      rand() * 3.74 - 1.88,
      Math.cos(a) * 0.997,
    );
    obj.rotation.y = a;
    obj.scale.set(r, r * (1 + rand() * 0.5), r * 0.7);
    obj.updateMatrix();
    drops.setMatrixAt(i, obj.matrix);
  }
  group.add(drops);
  return {
    group,
    maps,
    change(p: number) {
      const i = Math.min(1, Math.floor(p));
      print.map = maps[i];
      other.value = maps[i + 1];
      blend.value = T.MathUtils.smoothstep(p - i, 0.32, 0.68);
    },
  };
}
