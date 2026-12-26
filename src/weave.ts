import { orders, shapeOf } from "./orders";
type Pen = CanvasRenderingContext2D;
export function weave(c: Pen, id: number) {
  const o = orders[id];
  if (!("gold" in o)) return;
  const a = o.ink,
    b = o.gold,
    d = o.accent,
    ivory = "#ffeac7",
    P = Math.PI;
  const pick = (i: number) => [a, b, d, ivory][Math.abs(i) % 4];
  function line(color: string, w = 3) {
    c.strokeStyle = color;
    c.lineWidth = w;
    c.stroke();
  }
  function disc(x: number, y: number, r: number, color: string) {
    c.beginPath();
    c.arc(x, y, r, 0, P * 2);
    c.fillStyle = color;
    c.fill();
  }
  function poly(
    x: number,
    y: number,
    r: number,
    n: number,
    color: string,
    angle = 0,
    inset = 1,
  ) {
    c.beginPath();
    for (let j = 0; j < 2 * n; j++) {
      const t = angle + (j * P) / n,
        l = r * (j % 2 ? inset : 1);
      c.lineTo(x + l * Math.cos(t), y + l * Math.sin(t));
    }
    c.closePath();
    c.fillStyle = color;
    c.fill();
  }
  function flower(x: number, y: number, r: number, n: number, color: string) {
    c.save();
    c.translate(x, y);
    for (let j = 0; j < n; j++) {
      c.rotate((2 * P) / n);
      c.beginPath();
      c.ellipse(0, -r * 0.52, r * 0.23, r * 0.47, 0, 0, 2 * P);
      c.fillStyle = color;
      c.fill();
      line(a, 1.8);
    }
    disc(0, 0, r * 0.23, ivory);
    disc(0, 0, r * 0.12, d);
    c.restore();
  }
  function tiles(
    w: number,
    h: number,
    paint: (x: number, y: number, i: number, j: number) => void,
    shift = true,
  ) {
    for (let j = -1; j * h <= 768 + h; j++)
      for (let i = -1; i * w <= 512 + w; i++)
        paint(i * w + (shift && j % 2 ? w / 2 : 0), j * h, i, j);
  }
  c.save();
  c.lineJoin = "round";
  switch (id) {
    case 6:
      tiles(160, 80, (x, y, i, j) => {
        for (let k = 0; k < 4; k++)
          poly(x, y, 77 - k * 17, 4, pick(k + j + 1), 0, 0.707);
        poly(x, y, 17, 8, ivory, 0, 0.5);
      });
      break;
    case 7:
      tiles(96, 31, (x, y) => {
        for (let k = 0; k < 6; k++) {
          disc(x, y, 48 - k * 8, k % 2 ? a : k === 2 ? d : b);
          line(a, 3);
        }
      });
      break;
    case 8:
      for (let i = 5; i > 0; i--) {
        disc(256, 384, i * 46, i % 2 ? a : d);
        flower(256, 384, i * 45, 4 + i * 3, i % 2 ? b : ivory);
      }
      break;
    case 9:
      for (let j = 0; j < 21; j++) {
        c.beginPath();
        for (let k = -1; k <= 9; k++)
          c.lineTo(k * 64, j * 44 - (k % 2 ? 74 : 0));
        line(pick(j + 2), 42);
        line(a, 5);
        c.translate(0, 10);
        line(b, 2);
        c.translate(0, -10);
      }
      break;
    case 10:
      tiles(
        104,
        104,
        (x, y) => {
          c.save();
          c.translate(x, y);
          for (let k = 0; k < 2; k++) {
            c.rotate(P / 4);
            c.beginPath();
            c.rect(-38, -38, 76, 76);
            line(a, 15);
            line(k ? b : d, 9);
            line(a, 2);
          }
          disc(0, 0, 12, b);
          c.restore();
        },
        false,
      );
      break;
    case 11:
      tiles(96, 55.4, (x, y, i, j) => {
        poly(x, y, 53, 6, j % 3 ? b : d, P / 2, Math.cos(P / 6));
        line(a, 4);
        poly(x, y, 35, 6, a, P / 2, 0.866);
        flower(x, y, 27, 6, j % 3 ? d : b);
      });
      break;
    case 12:
      tiles(144, 105, (x, y, i, j) => {
        c.beginPath();
        c.moveTo(x - 80, y + 40);
        c.quadraticCurveTo(x - 38, y - 45, x + 72, y + 40);
        line(d, 6);
        flower(x, y, 36, 5, b);
        flower(x + 48, y + 21, 16, 5, ivory);
        flower(x - 38, y - 23, 13, 5, d);
      });
      break;
    case 13:
      tiles(128, 48, (x, y) => {
        disc(x, y, 66, a);
        line(b, 4);
        for (let i = 0; i <= 12; i++) {
          c.beginPath();
          c.moveTo(x, y);
          c.lineTo(
            x + 61 * Math.cos((i * P) / 12),
            y - 61 * Math.sin((i * P) / 12),
          );
          line(d, 4);
        }
        disc(x, y, 24, b);
      });
      break;
    case 14:
      for (let k = 0; k < 10; k++) {
        const t = (k * P) / 5;
        disc(256 + 134 * Math.cos(t), 384 + 134 * Math.sin(t), 78, d);
        line(a, 9);
        flower(256 + 154 * Math.cos(t), 384 + 154 * Math.sin(t), 48, 6, b);
      }
      disc(256, 384, 109, a);
      line(ivory, 6);
      poly(256, 384, 104, 10, b, 0, 0.64);
      flower(256, 384, 65, 10, d);
      break;
    case 15:
      tiles(128, 96, (x, y, i, j) => {
        for (let k = 0; k < 3; k++) {
          const r = 59 - k * 15;
          c.fillStyle = [b, d, ivory][k];
          c.fillRect(x - r, y - r * 0.33, 2 * r, r * 0.66);
          c.fillRect(x - r * 0.33, y - r, r * 0.66, 2 * r);
        }
        poly(x, y, 16, 4, a, 0, 0.7);
      });
      break;
    case 16:
      tiles(
        64,
        60,
        (x, y, i, j) => {
          c.beginPath();
          c.moveTo(x, y);
          c.lineTo(x + 64, y + (i % 2 ? 36 : -36));
          line((i + j) % 3 ? b : d, 32);
          line(a, 4);
        },
        false,
      );
      break;
    case 17:
      tiles(92, 90, (x, y) => {
        for (let k = 0; k < 5; k++) {
          c.beginPath();
          c.ellipse(x, y + 6 * k, 45 - 8 * k, 68 - 12 * k, 0, 0, P * 2);
          c.fillStyle = [d, b, a, d, a][k];
          c.fill();
          line(a, 3);
        }
        disc(x, y + 17, 6, ivory);
      });
      break;
    case 18:
      disc(256, 244, 128, b);
      for (let j = 0; j < 10; j++) {
        c.beginPath();
        c.moveTo(0, 800);
        for (let x = 0; x <= 512; x += 4)
          c.lineTo(
            x,
            326 +
              52 * j +
              60 * Math.sin(x * 0.011 + j * 1.3) +
              17 * Math.cos(x * 0.029),
          );
        c.lineTo(512, 800);
        c.fillStyle = [d, a, b][j % 3];
        c.fill();
        line(ivory, 4);
      }
      break;
    case 19:
      tiles(
        124,
        124,
        (x, y) => {
          poly(x, y, 76, 8, b, 0, 0.52);
          line(d, 4);
          poly(x, y, 54, 8, ivory, 0, 0.52);
          flower(x, y, 29, 8, d);
          poly(x + 62, y + 62, 44, 4, d, 0, 0.4);
        },
        false,
      );
      break;
    case 20:
      for (let j = 0; j < 3; j++) {
        disc(256, 500 - j * 112, 165, a);
        for (let k = 1; k <= 11; k++) {
          c.beginPath();
          c.arc(256, 500 - j * 112, k * 14, 0, 2 * P);
          line(k % 3 ? d : b, 6);
        }
      }
      disc(256, 276, 45, b);
      break;
    case 21:
      tiles(140, 86, (x, y, i, j) => {
        poly(x, y, 72, 4, a, 0, 0.707);
        line(b, 4);
        flower(x, y, 51, 8, j % 2 ? d : b);
        flower(x, y, 28, 6, ivory);
      });
      break;
    case 22:
      for (let i = 0; i < 5; i++)
        for (let j = 0; j < 2; j++) {
          c.beginPath();
          for (let y = 0; y < 780; y++)
            c.lineTo(106 + i * 75 + Math.sin(y * 0.046 + j * P) * 24, y);
          line(j ? b : d, 21);
          line(a, 3);
        }
      break;
    case 23:
      tiles(58, 53, (x, y, i, j) => {
        const t = Math.sin(73 * i + 28 * j);
        poly(
          x + t * 12,
          y + 12 * Math.cos(i - j),
          19 + t * 8,
          3 + (Math.abs(i + j) % 4),
          pick(i + 2 * j),
          t,
          0.76,
        );
        line(ivory, 2);
        disc(x + 22, y + 23, 5, d);
      });
      break;
    case 24:
      for (let k = 0; k < 40; k++)
        poly(
          256 + 130 * Math.cos((k * P) / 20),
          384 + 130 * Math.sin((k * P) / 20),
          98,
          2,
          k % 2 ? b : d,
          (k * P) / 20,
          0.105,
        );
      disc(256, 384, 99, a);
      line(b, 7);
      poly(256, 384, 85, 16, b, 0, 0.51);
      disc(256, 384, 32, d);
      break;
    case 25:
      tiles(180, 113, (x, y, i, j) => {
        for (let k = 0; k < 4; k++) {
          poly(x, y, 92 - 20 * k, 6, [b, d, a, ivory][k], P / 6, 0.866);
          line(a, 4);
        }
        for (let k = 0; k < 6; k++) {
          c.beginPath();
          c.moveTo(x, y);
          c.lineTo(
            x + 91 * Math.cos(P / 6 + (k * P) / 3),
            y + 91 * Math.sin(P / 6 + (k * P) / 3),
          );
          line(b, 3);
        }
      });
      break;
  }
  const shape = shapeOf(id);
  for (const pad of [10, 19, 34]) {
    c.beginPath();
    if (shape === "round" || shape === "oval")
      c.ellipse(
        256,
        384,
        252 - pad,
        (shape === "oval" ? 380 : 252) - pad,
        0,
        0,
        2 * P,
      );
    else if (shape === "runner" || shape === "rectangle") {
      const m = shape === "runner" ? 68 : 0;
      c.rect(m + pad, pad, 512 - 2 * (m + pad), 768 - 2 * pad);
    } else if (shape === "arch") {
      c.arc(256, 256, 256 - pad, P, 2 * P);
      c.lineTo(512 - pad, 768 - pad);
      c.lineTo(pad, 768 - pad);
      c.closePath();
    } else continue;
    line(a, 10);
    line(pad === 19 ? ivory : b, pad === 19 ? 3 : 5);
  }
  c.restore();
}
