import * as T from "three";
import { random } from "./can";
import { flavors } from "./art";
export function splash() {
  const group = new T.Group(),
    rand = random(116);
  const tint = new T.Color();
  const palette = flavors.map((f) => new T.Color(f[4]));
  const progress = { value: 0 },
    strength = { value: 0 };
  const ribbon = new T.Mesh(
    new T.PlaneGeometry(1, 1, 150, 12),
    new T.ShaderMaterial({
      transparent: true,
      side: T.DoubleSide,
      depthWrite: false,
      uniforms: { phase: progress, strength, tint: { value: tint } },
      vertexShader: `
 uniform float phase;
 varying vec2 coord;
 varying vec3 point;
 void main(){
 coord=uv;
 float a=uv.x*8.4+phase*3.;
 float ripple=sin(a*6.+phase*4.)*.08+sin(a*11.)*.045;
 float r=1.09+sin(uv.x*3.14159)*(.48+phase*.83)+uv.y*(.24+ripple);
 vec3 p=vec3(cos(a)*r,(uv.x-.5)*3.1+sin(3.*a+phase)*.22+(uv.y-.5)*(.65+ripple)+ripple,sin(a)*r);
 point=(modelViewMatrix*vec4(p,1.)).xyz;
 gl_Position=projectionMatrix*vec4(point,1.);
 }`,
      fragmentShader: `
 varying vec3 point;
 varying vec2 coord;
 uniform vec3 tint; uniform float strength;
 void main(){
 vec3 n=normalize(cross(dFdx(point),dFdy(point)));
 float rim=pow(1.-abs(dot(n,normalize(point))),2.);
 float shine=pow(abs(dot(n,normalize(vec3(.4,.7,.5)))),12.);
 float edge=pow(abs(coord.y*2.-1.),8.);
 float mask=smoothstep(0.,.16,min(coord.x,1.-coord.x));
 gl_FragColor=vec4(tint+vec3(.75*rim+.64*edge+shine),strength*mask*(.42+rim*.36+.18*edge));
 #include <colorspace_fragment>
 }`,
    }),
  );
  const spray = new T.InstancedMesh(
    new T.SphereGeometry(1, 8, 5),
    new T.MeshStandardMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.78,
      roughness: 0.08,
      metalness: 0.23,
    }),
    140,
  );
  const drops = Array.from({ length: 140 }, () => [
    rand() * 6.28,
    1.5 + rand() * 2.3,
    rand() * 3,
    rand() ** 3 * 0.066 + 0.012,
  ]);
  const obj = new T.Object3D();
  group.add(ribbon, spray);
  return {
    group,
    update(p: number, b: number, low: boolean) {
      group.visible = b > 0.004;
      if (!group.visible) return;
      const t = p % 1;
      tint.copy(palette[Math.floor(p)]).lerp(palette[Math.ceil(p)], t);
      progress.value = t;
      strength.value = b;
      ribbon.scale.set(0.91 + b * 0.09, b ** 0.4, 0.91 + b * 0.09);
      ribbon.rotation.z = 0.3;
      spray.material.color.copy(tint).lerp(new T.Color(0xffffff), 0.32);
      spray.count = low ? 64 : 140;
      for (let i = 0; i < spray.count; i++) {
        const [a, r, v, size] = drops[i],
          radius = 0.92 + r * t;
        obj.position.set(
          Math.cos(a) * radius,
          Math.sin(a * 4) * 1.25 + v * t - 3 * t * t,
          Math.sin(a) * radius,
        );
        obj.scale.set(size * b, size * b * (1 + v * 0.6), size * b);
        obj.rotation.z = -Math.cos(a) * 1.2;
        obj.updateMatrix();
        spray.setMatrixAt(i, obj.matrix);
      }
      spray.instanceMatrix.needsUpdate = true;
    },
  };
}
