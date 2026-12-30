import * as T from "three";
import { can } from "./can";
import { fruits } from "./fruit";
import { splash } from "./splash";
import type { View } from "./motion";
function environment() {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 512;
  const c = canvas.getContext("2d")!;
  c.fillStyle = "#161519";
  c.fillRect(0, 0, 1024, 512);
  c.fillStyle = "#fff9ef";
  for (const [x, y, w, h] of [
    [0, 10, 1024, 94],
    [36, 146, 120, 225],
    [250, 110, 32, 310],
    [482, 142, 176, 270],
    [750, 116, 46, 280],
    [904, 165, 75, 182],
    [0, 440, 1024, 64],
  ])
    c.fillRect(x, y, w, h);
  const map = new T.CanvasTexture(canvas);
  map.mapping = T.EquirectangularReflectionMapping;
  map.colorSpace = T.SRGBColorSpace;
  return map;
}
export function studio(
  canvas: HTMLCanvasElement,
  context: WebGL2RenderingContext,
  labels: HTMLCanvasElement[],
): View {
  const renderer = new T.WebGLRenderer({
    canvas,
    context,
    alpha: true,
    antialias: true,
  });
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(35, 1, 0.1, 60);
  scene.environment = environment();
  scene.environmentIntensity = 0.7;
  const key = new T.DirectionalLight(0xfff4ea, 2.05),
    rim = new T.DirectionalLight(0xfffbeb, 3);
  rim.position.set(4, 3, -4);
  const product = can(labels),
    fruit = fruits(),
    juice = splash();
  scene.add(
    product.group,
    ...fruit.items,
    key,
    rim,
    juice.group,
    new T.HemisphereLight(0xffffff, 0xffcca6, 0.86),
  );
  let W = 0,
    H = 0,
    height = 0,
    width = 0,
    low = false,
    slow = 0,
    last = 0,
    lag = 0;
  function resize(w: number, h: number) {
    W = w;
    H = h;
    const ratio = Math.min(
      low ? 1 : 1.7,
      devicePixelRatio,
      Math.sqrt((low ? 950000 : 2350000) / (w * h)),
    );
    renderer.setPixelRatio(ratio);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    height = 4.52 / Math.min(0.635, (w / h) * (w < 740 ? 0.955 : 0.52));
    width = height * camera.aspect;
    camera.updateProjectionMatrix();
  }
  return {
    resize,
    draw({ progress: p, time, x, y, burst: b }) {
      const dt = time - last;
      last = time;
      slow = dt > 0.036 ? slow + 1 : Math.max(0, slow - 1);
      if (!low && slow > 16) {
        low = true;
        resize(W, H);
      }
      lag += (x - lag) * (1 - Math.exp(-dt * 3));
      const mobile = W < 740,
        wave = Math.sin(p * Math.PI),
        bob = 0.065 * Math.sin(time * 1.48);
      camera.position.set(
        0.26 * x,
        0.13 + 0.22 * y,
        (height / (2 * Math.tan((35 * Math.PI) / 360))) * (1 + b * 0.14),
      );
      camera.lookAt(0, -height * 0.013, 0);
      key.position.set(-4 + 3 * x + wave * 4, 4.7, 4);
      rim.intensity = 2.65 + b * 1.5;
      scene.environmentRotation.y = -0.04 + 0.48 * x + 0.47 * wave;
      const body = product.group;
      body.position.set(x * 0.23, bob - y * 0.18, 0);
      body.rotation.set(
        0.12 + y * 0.22 + wave * 0.56,
        -p * Math.PI + x * 0.62,
        -0.21 + 0.46 * wave + x * 0.13,
        "ZXY",
      );
      product.change(p);
      juice.update(p, b, low || mobile);
      fruit.change(p);
      const locations = [
        [-0.282, 0.286, 0.46, 0.78],
        [0.258, -0.293, 0.15, 0.74],
        [0.357, 0.205, -1.32, 0.56],
        [-0.295, -0.258, -0.44, 0.5],
        [0.162, 0.328, 0.35, 0.46],
      ];
      fruit.items.forEach((item, i) => {
        const [dx, dy, z, size] = locations[i],
          sign = dx < 0 ? -1 : 1;
        const phase = time * (0.92 + i * 0.11) + i * 2.4;
        const offset = mobile
          ? Math.sign(dx) * [0.33, 0.33, 0.364, 0.34, 0.166][i]
          : dx;
        item.position.set(
          width * offset +
            (0.1 + lag * 0.44) * Math.cos(phase) +
            sign * b * 0.56,
          height * (mobile ? (i === 2 ? 0.255 : dy * 0.94) : dy) +
            Math.sin(phase) * 0.105 +
            wave * Math.cos(i) * 0.64 -
            y * 0.38,
          z + Math.sin(phase) * 0.24 + wave * (i % 2 ? 1.4 : -1.4),
        );
        item.rotation.set(
          [0.41, -0.69, 0.07, 0.22, 0.16][i] +
            Math.sin(phase) * 0.14 +
            wave * (i > 1 ? 0.55 : 1.44),
          sign * 0.34 + lag * 0.58 + wave * (i > 1 ? 0.62 : 1.8),
          [-0.44, 0.51, 0.16, 0.66, -0.65][i] +
            Math.cos(phase) * 0.16 +
            p * Math.PI * (i < 2 ? 1 : 0.09),
        );
        item.scale.setScalar(size * (mobile ? 0.78 : 1));
      });
      renderer.render(scene, camera);
    },
    dispose() {
      const resources = new Set<{ dispose: () => void }>([
        ...product.maps,
        ...fruit.maps,
        scene.environment!,
      ]);
      scene.traverse((node) => {
        if (node instanceof T.Mesh) {
          resources.add(node.geometry);
          resources.add(node.material);
          if (node.material.map) resources.add(node.material.map);
        }
      });
      resources.forEach((resource) => resource.dispose());
      renderer.dispose();
    },
  };
}
