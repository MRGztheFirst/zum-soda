import { flavors, ellipse } from "./art";
import { el } from "./motion";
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
    c = el<HTMLCanvasElement>("#drink").getContext("2d")!;
  const choices = [0, 1];
  const groups = [el("#base"), el("#extra")];
  groups.forEach((group, k) =>
    flavors.forEach((f, i) => {
      const button = document.createElement("button");
      button.textContent = f[0][0] + f[0].slice(1).toLowerCase();
      button.onclick = () => {
        if (choices[1 - k] === i) choices[1 - k] = choices[k];
        choices[k] = i;
        draw();
      };
      group.append(button);
    }),
  );
  function draw() {
    const [a, b] = choices,
      r = Number(ratio.value);
    groups.forEach((g, k) =>
      Array.from(g.children).forEach((button, i) =>
        button.setAttribute("aria-pressed", String(i === choices[k])),
      ),
    );
    const name = (i: number) => flavors[i][1];
    el("#amount").textContent = r + "% / " + (100 - r) + "%";
    const caption =
      (r ? name(a) : "") +
      (r && r < 100 ? " + " : "") +
      (r < 100 ? name(b) : "");
    el("figcaption").textContent = caption;
    ratio.setAttribute(
      "aria-valuetext",
      r + "% " + name(a) + ", " + (100 - r) + "% " + name(b),
    );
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
    c.clearRect(0, 0, 660, 760);
    c.save();
    ellipse(c, 330, 686, 204, 24, "#35140a24");
    c.translate(330, 375);
    c.rotate(0.09);
    c.translate(-330, -375);
    c.lineWidth = 10;
    c.strokeStyle = "#231813";
    c.beginPath();
    c.moveTo(133, 138);
    c.lineTo(175, 652);
    c.quadraticCurveTo(330, 705, 485, 652);
    c.lineTo(527, 138);
    c.closePath();
    c.fillStyle = "#fff9";
    c.fill();
    c.stroke();
    c.save();
    c.clip();
    const grad = c.createLinearGradient(0, 200, 0, 632);
    grad.addColorStop(0, flavors[r === 100 ? a : b][4]);
    grad.addColorStop(1, flavors[r === 0 ? b : a][4]);
    const cut = 1 - r / 100;
    if (r > 0 && r < 100) {
      grad.addColorStop(Math.max(0, cut - 0.06), flavors[b][4]);
      grad.addColorStop(Math.min(1, cut + 0.06), flavors[a][4]);
    }
    c.fillStyle = grad;
    c.fillRect(140, 204, 380, 430);
    for (let j = 0; j < 70; j++)
      ellipse(
        c,
        150 + ((j * 51) % 365),
        213 + ((j * 113) % 413),
        2 + (j % 6),
        2 + (j % 6),
        "#fff7",
      );
    c.fillStyle = "#fff5";
    c.transform(1, 0, 0.08, 1, 0, 0);
    c.fillRect(145, 160, 18, 480);
    c.restore();
    ellipse(c, 330, 138, 197, 32, "#fff6db");
    c.stroke();
    ellipse(c, 330, 207, 186, 27, flavors[r === 100 ? a : b][4]);
    c.drawImage(icons[r >= 50 ? a : b], 193, 296, 274, 274);
    c.drawImage(icons[r === 100 ? a : b], 377, 8, 206, 206);
    c.restore();
  }
  ratio.oninput = draw;
  draw();
}
