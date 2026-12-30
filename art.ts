export const flavors = [
  ["TORANJA", "Toranja rosa", "#ffe9cb", "#e63422", "#ff7761", "#ffae20"],
  ["LIMÃO", "Limão-taiti", "#e3f7c5", "#006745", "#a2d637", "#61a120"],
  ["LARANJA", "Laranja-baía", "#ffdeb4", "#d84b00", "#ffb526", "#ff7900"],
];
export function ellipse(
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

export function makeLabel(idx: number) {
  const label = document.createElement("canvas");
  label.width = 1500;
  label.height = 1080;
  const l = label.getContext("2d")!;
  const [, , , ink, pulp, rind] = flavors[idx];
  const name = flavors[idx][1],
    cream = "#fff6db",
    black = "#241826";
  l.fillStyle = ink;
  l.fillRect(0, 0, 1500, 1080);
  for (let x of [375, 1125]) {
    l.save();
    l.translate(x, 0);
    l.textAlign = "center";
    l.fillStyle = cream;
    l.font = "bold 27px Arial";
    l.fillText("★   SODA TROPICAL   ★", 0, 112);
    l.save();
    l.translate(0, 363);
    l.rotate(-0.135);
    l.transform(1, 0, -0.16, 1, 0, 0);
    l.font = "245px A";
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
  return label;
}
