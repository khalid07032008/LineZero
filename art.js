export const studies = [
  {
    name: 'Contour', paper: '#e9dfc5', accent: '#d9e76c',
    outline: [[507, 450],[507, 222],[429, 140],[269, 140],[175, 239],[175, 441],[267, 542],[430, 542],[488, 484]],
    lines: [[[224, 286],[292, 311]],[[378, 311],[456, 279]],[[348, 319],[302, 400],[362, 400],[362, 442]]],
    accentShape: [[398, 197],[438, 215],[398, 233],[358, 215]],
  },
  {
    name: 'Offset', paper: '#e9ab87', accent: '#f3d7a8',
    outline: [[520, 447],[520, 242],[426, 137],[306, 137],[190, 229],[171, 419],[261, 541],[401, 557],[486, 498]],
    lines: [[[229, 285],[301, 274],[318, 305]],[[391, 304],[414, 271],[477, 267]],[[362, 311],[326, 397],[386, 397]],[[327, 458],[398, 464]]],
    accentShape: [[233, 387],[266, 373],[271, 421],[239, 433]],
  },
  {
    name: 'Aperture', paper: '#c8c9e1', accent: '#e8a872',
    outline: [[507, 421],[526, 253],[439, 152],[283, 139],[188, 223],[164, 388],[214, 502],[355, 557],[480, 504]],
    lines: [[[223, 278],[259, 310],[299, 304],[329, 271],[223, 278]],[[382, 273],[406, 305],[445, 305],[481, 272],[382, 273]],[[356, 315],[318, 394],[366, 394],[366, 419]],[[307, 462],[378, 472]]],
    accentShape: [[338, 195],[381, 218],[339, 242],[296, 220]],
  },
  {
    name: 'Knot', paper: '#d7d6bc', accent: '#e9a080',
    outline: [[511, 456],[511, 255],[450, 162],[318, 129],[208, 194],[162, 337],[183, 468],[288, 556],[426, 535],[481, 495]],
    lines: [[[221, 276],[272, 250],[310, 279]],[[385, 280],[430, 246],[473, 276]],[[353, 304],[356, 376],[317, 396],[356, 431]],[[285, 466],[357, 477],[405, 458]]],
    accentShape: [[236, 339],[274, 339],[274, 375],[236, 375]],
  },
  {
    name: 'Vector', paper: '#ded7eb', accent: '#d9e76c',
    outline: [[522, 431],[507, 242],[430, 154],[279, 130],[175, 224],[176, 446],[285, 558],[427, 538],[493, 485]],
    lines: [[[231, 288],[313, 326]],[[371, 303],[450, 274]],[[348, 324],[319, 392],[372, 402]],[[297, 469],[388, 450]]],
    accentShape: [[389, 217],[431, 202],[412, 248],[376, 258]],
  },
  {
    name: 'Fold', paper: '#e7cb81', accent: '#efad92',
    outline: [[522, 422],[489, 224],[417, 153],[274, 153],[183, 253],[183, 451],[265, 530],[401, 559],[490, 497]],
    lines: [[[228, 299],[279, 298],[306, 266]],[[381, 269],[409, 298],[465, 292]],[[343, 316],[302, 395],[350, 395],[368, 421]],[[285, 449],[327, 467],[379, 466]]],
    accentShape: [[416, 354],[462, 335],[471, 378],[427, 394]],
  },
];

function path(context, points, close = false) {
  context.beginPath();
  context.moveTo(...points[0]);
  for (const point of points.slice(1)) context.lineTo(...point);
  if (close) context.closePath();
}

function drawPaper(canvas, index, poster) {
  const { name, paper } = studies[index];
  const ctx = canvas.getContext('2d');
  const ink = '#191a14';
  ctx.setTransform(canvas.width / 720, 0, 0, canvas.height / 720, 0, 0);
  ctx.fillStyle = paper;
  ctx.fillRect(0, 0, 720, 720);

  let seed = 71 + index * 1321;
  const random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  for (let i = 0; i < 40000; i++) {
    const x = random() * 720;
    const y = random() * 720;
    ctx.fillStyle = i % 3 ? 'rgba(70,50,30,.039)' : 'rgba(255,252,230,.21)';
    ctx.fillRect(x, y, 1.5, 1.5);
  }

  if (poster) {
    ctx.strokeStyle = '#443d2866';
    ctx.lineWidth = 1;
    ctx.strokeRect(35.5, 35.5, 649, 649);
    ctx.strokeRect(35.5, 626.5, 649, 1);
    ctx.fillStyle = ink;
    ctx.font = 'bold 25px Arial';
    ctx.fillText('LINEZERO', 56, 78);
    ctx.font = 'bold 13px monospace';
    ctx.textAlign = 'right';
    ctx.fillText('GENESIS', 662, 76);
    ctx.fillText('LINE ART / ' + String(index + 1).padStart(2, '0'), 662, 663);
    ctx.textAlign = 'left';
    ctx.fillText(name.toUpperCase(), 56, 663);
  }
}

function strokeLength(points, close) {
  const ends = close ? [...points.slice(1), points[0]] : points.slice(1);
  return ends.reduce((length, [x, y], i) => length + Math.hypot(x - points[i][0], y - points[i][1]), 0);
}

export function drawStudy(canvas, index, { poster = false, transparent = false, ink = '#191a14' } = {}) {
  const { accent, outline, lines, accentShape } = studies[index];
  const paper = poster && !transparent ? document.createElement('canvas') : canvas;
  if (paper !== canvas) {
    paper.width = canvas.width;
    paper.height = canvas.height;
  }
  if (!transparent) drawPaper(paper, index, poster);

  const strokes = [
    { points: outline, width: 15 },
    { points: accentShape, width: 7, fill: accent },
    ...lines.map((points) => ({ points, width: 12 })),
  ].map((stroke) => ({ ...stroke, length: strokeLength(stroke.points, Boolean(stroke.fill)) }));
  const totalLength = strokes.reduce((sum, stroke) => sum + stroke.length, 0);
  const ctx = canvas.getContext('2d');
  const scale = Math.min(canvas.width, canvas.height) / 720;
  const left = (canvas.width - 720 * scale) / 2;
  const top = (canvas.height - 720 * scale) / 2;

  function render(progress) {
    if (poster || transparent) {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      if (transparent) ctx.clearRect(0, 0, canvas.width, canvas.height);
      else ctx.drawImage(paper, 0, 0);
    }
    ctx.setTransform(scale, 0, 0, scale, left, top);
    if (!poster) {
      ctx.translate(-13, -12);
      ctx.scale(1.04, 1.04);
    }
    drawStrokes(ctx, strokes, totalLength * progress, ink);
  }

  render(1);
  return render;
}

function drawStrokes(ctx, strokes, distance, ink) {
  ctx.strokeStyle = ink;
  ctx.lineCap = 'square';
  ctx.lineJoin = 'miter';
  for (const { points, width, fill, length } of strokes) {
    if (distance <= 0) break;
    const complete = distance >= length - 0.001;
    ctx.lineWidth = width;
    path(ctx, points, Boolean(fill));
    if (complete && fill) {
      ctx.fillStyle = fill;
      ctx.fill();
    }
    ctx.setLineDash(complete ? [] : [distance, length + 1]);
    ctx.stroke();
    distance -= length;
  }
  ctx.setLineDash([]);
}
