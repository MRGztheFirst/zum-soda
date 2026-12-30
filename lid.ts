import * as T from "three";
export function makeLid(
  metal: T.MeshStandardMaterial,
  groove: T.MeshStandardMaterial,
) {
  const lid = new T.Group();
  lid.position.y = 2.17;
  const opening = new T.Path();
  opening.absellipse(0, -0.336, 0.232, 0.302, 0, Math.PI * 2, true, 0);
  const plate = new T.Shape();
  plate.absarc(0, 0, 0.702, 0, Math.PI * 2, false);
  plate.holes.push(opening);
  function stamp(shape: T.Shape, thickness: number, material: T.Material) {
    const mesh = new T.Mesh(
      new T.ExtrudeGeometry(shape, {
        depth: thickness,
        curveSegments: 48,
        bevelSegments: 2,
        bevelSize: 0.002,
        bevelThickness: 0.002,
      }),
      material,
    );
    mesh.rotation.x = -Math.PI / 2;
    return mesh;
  }
  const deck = stamp(plate, 0.012, metal);
  deck.position.y = -0.012;
  lid.add(deck);
  const cavity = new T.Mesh(
    new T.CylinderGeometry(0.79, 0.79, 0.83, 64),
    new T.MeshBasicMaterial({ color: 0x29120c, side: T.BackSide }),
  );
  cavity.position.y = -0.44;
  lid.add(cavity);
  const hinge = new T.Group();
  hinge.position.z = 0.63;
  const panel = new T.Shape();
  panel.absellipse(0, 0, 0.224, 0.294, 0, Math.PI * 2, false, 0);
  const flap = stamp(panel, 0.008, metal);
  flap.position.set(0, -0.01, -0.294);
  hinge.add(flap);
  const score = new T.Mesh(new T.TorusGeometry(0.196, 0.006, 6, 64), groove);
  score.rotation.x = Math.PI / 2;
  score.scale.y = 1.34;
  score.position.z = -0.294;
  hinge.add(score);
  lid.add(hinge);
  const pivot = new T.Group();
  pivot.position.set(0, 0.067, 0.041);
  const tab = new T.Shape();
  tab.moveTo(-0.166, 0.335);
  tab.bezierCurveTo(-0.16, 0.59, 0.16, 0.59, 0.166, 0.335);
  tab.lineTo(0.124, 0.06);
  tab.quadraticCurveTo(0.117, -0.211, 0, -0.213);
  tab.quadraticCurveTo(-0.117, -0.211, -0.124, 0.06);
  tab.closePath();
  for (const [y, w, h] of [
    [0.337, 0.113, 0.127],
    [0, 0.074, 0.105],
  ]) {
    const hole = new T.Path();
    hole.absellipse(0, y, w, h, 0, Math.PI * 2, true, 0);
    tab.holes.push(hole);
  }
  const lever = stamp(tab, 0.025, metal);
  lever.position.y = -0.012;
  pivot.add(lever);
  const lip = new T.Mesh(new T.TorusGeometry(0.117, 0.012, 8, 48), metal);
  lip.rotation.x = Math.PI / 2;
  lip.scale.y = 1.12;
  lip.position.set(0, 0.015, -0.337);
  pivot.add(lip);
  lid.add(pivot);
  const anchor = new T.Mesh(
    new T.CylinderGeometry(0.047, 0.052, 0.08, 32),
    groove,
  );
  anchor.position.y = 0.04;
  const rivet = new T.Mesh(new T.SphereGeometry(0.063, 32, 12), metal);
  rivet.scale.y = 0.36;
  rivet.position.y = 0.082;
  lid.add(anchor, rivet);
  const outlet = new T.Object3D();
  outlet.position.set(0, 0.004, 0.41);
  lid.add(outlet);
  return {
    lid,
    outlet,
    update(t: number) {
      const ease = T.MathUtils.smoothstep;
      const lift = 0.84 * ease(t, 0.18, 0.354) - 0.84 * ease(t, 0.374, 0.49);
      pivot.rotation.x = lift;
      const depth = 0.213 * Math.sin(lift) + 0.014 * Math.cos(lift) - 0.067;
      const contact = Math.atan2(
        Math.max(0, depth),
        0.589 - 0.213 * Math.cos(lift),
      );
      const release = ease(t, 0.288, 0.372);
      hinge.rotation.x =
        -(contact * (1 - release) + 1.37 * release) *
        (1 - ease(t, 0.872, 0.993));
    },
  };
}
