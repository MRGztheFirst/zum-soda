import * as T from "three";
import { random } from "./can";
import { flavors } from "./art";
export function splash() {
  const group = new T.Group(),
    rand = random(123),
    dummy = new T.Object3D();
  const gravity = new T.Vector3(),
    rotation = new T.Quaternion();
  const palette = flavors.map((f) => new T.Color(f[4]));
  const water = new T.MeshPhysicalMaterial({
    transparent: true,
    opacity: 0.77,
    roughness: 0.09,
    clearcoat: 1,
    side: T.DoubleSide,
    depthWrite: false,
  });
  const foam = new T.MeshStandardMaterial({ color: 0xfff9e2, roughness: 0.26 });
  const bubbles = new T.MeshStandardMaterial({
    transparent: true,
    opacity: 0.55,
    roughness: 0.06,
    metalness: 0.35,
  });
  const mist = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    vertexShader: `
 varying vec2 v;
 void main(){
 v=uv;
 vec4 p=modelViewMatrix*instanceMatrix*vec4(0.,0.,0.,1.);
 p.xy+=position.xy*length(instanceMatrix[0].xyz);
 gl_Position=projectionMatrix*p;
 }`,
    fragmentShader: `
 varying vec2 v;
 void main(){gl_FragColor=vec4(1.,.985,.94,.082*pow(max(0.,1.-length(v-.5)*2.),2.));}
 `,
  });
  const sphere = new T.SphereGeometry(1, 10, 7);
  const streams = [water, foam, bubbles, mist].map((mat, k) => {
    const count = [155, 135, 80, 48][k];
    const mesh = new T.InstancedMesh(
      k === 3 ? new T.PlaneGeometry(2, 2) : sphere,
      mat,
      count,
    );
    mesh.frustumCulled = false;
    group.add(mesh);
    const particles = Array.from({ length: count }, () => {
      const a = rand() * 6.283;
      const radial = (0.08 + rand() * 0.86) * (k === 1 ? 0.45 : 1);
      return {
        birth: (k > 1 ? 0.354 : 0.376) + rand() * (k > 1 ? 0.16 : 0.19),
        life: [0.155, 0.092, 0.135, 0.14][k] * (0.65 + rand() * 0.35),
        size: [0.057, 0.039, 0.024, 0.32][k] * (0.25 + 0.75 * rand()),
        vx: Math.cos(a) * radial,
        vz: Math.sin(a) * radial,
        speed: 0.55 + rand() * 0.75,
      };
    });
    return { mesh, particles };
  });
  const jet = new T.CylinderGeometry(1, 1, 1, 22, 46, true);
  const pos = jet.attributes.position,
    base = pos.clone();
  const column = new T.Mesh(jet, water);
  column.frustumCulled = false;
  group.add(column);
  const ease = T.MathUtils.smoothstep;
  function pressure(t: number) {
    return ease(t, 0.37, 0.402) * (1 - ease(t, 0.44, 0.57));
  }
  return {
    group,
    update(t: number, index: number, low: boolean) {
      group.visible = t > 0.35 && t < 0.73;
      if (!group.visible) return;
      group.getWorldQuaternion(rotation);
      gravity.set(0, -1, 0).applyQuaternion(rotation.invert());
      water.color.copy(palette[index]);
      streams.forEach(({ mesh, particles }, k) => {
        let n = 0;
        for (let i = 0; i < particles.length * (low ? 0.64 : 1); i++) {
          const d = particles[i],
            age = t - d.birth,
            u = age / d.life;
          if (u <= 0 || u >= 1) continue;
          const speed =
            (k === 1 ? 3.4 : k === 3 ? 6 : 10) *
            d.speed *
            (0.48 + 0.68 * pressure(d.birth));
          const drag = k === 3 ? 7 : 1.7 + 0.045 / d.size;
          const travel = (speed * -Math.expm1(-drag * age)) / drag;
          const radius = d.size * ease(u, 0, 0.1) * (1 - ease(u, 0.58, 1));
          dummy.position.set(
            d.vx * (0.068 + travel),
            travel,
            d.vz * (0.064 + travel * 0.36) - travel * 0.12,
          );
          const g = k > 1 ? -3 : 58;
          dummy.position.addScaledVector(
            gravity,
            (g * (age - travel / speed)) / drag,
          );
          if (dummy.position.y < radius) continue;
          dummy.scale.set(
            radius,
            radius * (k === 0 ? 1 + 0.95 * Math.exp(-5 * u) : 1),
            radius,
          );
          dummy.rotation.z = -Math.atan2(
            d.vx * speed,
            speed + gravity.y * g * age,
          );
          dummy.updateMatrix();
          mesh.setMatrixAt(n++, dummy.matrix);
        }
        mesh.count = n;
        mesh.instanceMatrix.needsUpdate = true;
      });
      column.visible = t > 0.37 && t < 0.676;
      if (!column.visible) return;
      for (let j = 0; j < pos.count; j++) {
        const u = base.getY(j) + 0.5,
          age = u * Math.min(0.106, t - 0.37),
          birth = t - age;
        const h = (11.4 * -Math.expm1(-2 * age)) / 2,
          r =
            (0.096 + 0.09 * u) *
            pressure(birth) *
            (1 - ease(u, 0.7, 1)) *
            (1 + 0.16 * Math.sin((((j % 23) * 6.283) / 23) * 4 + age * 156));
        pos.setXYZ(
          j,
          base.getX(j) * r +
            0.055 * u * Math.sin(birth * 90) +
            gravity.x * age * age * 29,
          h + gravity.y * age * age * 29,
          base.getZ(j) * r - h * 0.12 + gravity.z * age * age * 29,
        );
      }
      pos.needsUpdate = true;
      jet.computeVertexNormals();
    },
  };
}
