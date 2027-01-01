const $ = (s) => document.querySelector(s),
  cv = $("#view"),
  g = cv.getContext("2d"),
  sin = Math.sin,
  cos = Math.cos,
  pi = Math.PI,
  tau = 2 * pi;
let en = localStorage.cosmos === "en",
  mode = 0,
  t = new Date(),
  run = false,
  speed = 86400,
  zone = 0,
  idx = 3,
  other = 5,
  star = 1,
  sky = 0,
  lab = 0,
  tourIndex = 0,
  dest = 1,
  v = 17,
  real = false,
  flat = false,
  night = true,
  zoom = 1,
  yaw = 1.15,
  pitch = 0.68,
  W,
  H,
  R,
  X,
  Y,
  hits = [],
  drag,
  city = +(localStorage.place || 0);
const cities = [
  ["Funchal", 32.65, -16.91],
  ["Luanda", -8.84, 13.23],
  ["Lisboa", 38.72, -9.14],
  ["Luxor", 25.69, 32.64],
  ["Tanger", 35.76, -5.83],
  ["Sydney", -33.87, 151.21],
  ["London", 51.51, -0.13],
  ["GPS", 0, 0],
];
let lat = cities[city][1],
  lon = cities[city][2];
const L = (a, b) => (en ? b : a),
  n = (i) =>
    en
      ? bodies[i][0]
      : "Sol Mercúrio Vénus Terra Marte Júpiter Saturno Urano Neptuno Plutão Lua Io Europa Ganimedes Calisto".split(
          " ",
        )[i],
  sn = (i) => (i ? near[i][0] : n(0)),
  fmt = (x) =>
    Number(x.toPrecision(5)).toLocaleString(en ? "en-US" : "pt-PT", {
      maximumSignificantDigits: 5,
    }),
  iso = (d) => new Date(+d + zone * 36e5).toISOString().slice(0, 16),
  obs = () => new A.Observer(lat, lon, 0);
const btn = (a, b, cl = "") =>
    `<button class="${cl}" onclick="${b}">${a}</button>`,
  select = (arr, i, b) =>
    `<select aria-label="${arr[i]}" onchange="${b};ui()">${arr.map((a, j) => `<option value="${j}" ${j === i ? "selected" : ""}>${a}</option>`).join("")}</select>`,
  rows = (arr) =>
    "<dl>" +
    arr.map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join("") +
    "</dl>",
  num = (s, x, b, min, max) =>
    `<label>${s}<input type=number step=any min="${min}" max="${max}" value="${x}" onchange="if(value&&validity.valid){${b}}ui()"></label>`;
function locationUI() {
  return (
    select(
      cities.map((a, i) => (i === 7 ? L("Coordenadas", "Coordinates") : a[0])),
      city,
      "city=+value;lat=cities[city][1];lon=cities[city][2];localStorage.place=city",
    ) +
    "<div class=row>" +
    num("Lat °", lat, "lat=+value;city=7", -90, 90) +
    num("Lon °", lon, "lon=+value;city=7", -180, 180) +
    "</div>"
  );
}
function go(i) {
  mode = i;
  run = false;
  zoom = 1;
  ui();
}
function ui() {
  document.documentElement.lang = en ? "en" : "pt-PT";
  let modes = L(
    [
      "Sistema Solar",
      "Planetário",
      "Laboratório",
      "Estrelas",
      "Escalas",
      "Viagem",
      "Comparar",
    ],
    [
      "Solar system",
      "Planetarium",
      "Laboratory",
      "Stars",
      "Scales",
      "Travel",
      "Compare",
    ],
  );
  $("nav").innerHTML = modes
    .map((m, i) => btn(m, "go(" + i + ")", i === mode ? "active" : ""))
    .join("");
  $("#lang").textContent = en ? "PT" : "EN";
  $("#info").ariaLabel = L("Fontes", "Sources");
  $("small").textContent =
    "0" +
    (mode + 1) +
    " / 07   ·   " +
    L("Explorar o universo", "Explore the universe");
  $("h1").textContent = modes[mode];
  let names = bodies.map((_, i) => n(i)),
    a = "",
    tools = "",
    portrait = '<canvas id="portrait"></canvas>';
  if (mode === 0 || mode === 6) {
    a =
      "<small>" +
      L("Corpo celeste", "Celestial body") +
      "</small>" +
      select(names, idx, "idx=+value;zoom=1") +
      (mode ? select(names, other, "other=+value") : portrait);
    if (!mode)
      tools =
        btn(
          real
            ? L("Escala real", "True scale")
            : L("Escala ajustada", "Adjusted scale"),
          "real=!real;zoom=1;ui()",
        ) + btn(flat ? "2D" : "3D", "flat=!flat;ui()");
  }
  if (mode === 1) {
    a =
      locationUI() +
      select(
        names.slice(0, 11).filter((_, i) => i !== 3),
        sky > 3 ? sky - 1 : sky,
        "picked=String();sky=+value>=3?+value+1:+value",
      );
    tools = btn(
      night ? L("Noite", "Night") : L("Dia", "Day"),
      "night=!night;ui()",
    );
  }
  if (mode === 2) {
    a = select(
      L(
        [
          "Eclipse · 02/08/2027",
          "Fases da Lua",
          "Eclipse lunar",
          "Estações",
          "Conjunção",
          "Trânsito de Vénus",
          "Marte retrógrado",
        ],
        [
          "Eclipse · 2027-08-02",
          "Moon phases",
          "Lunar eclipse",
          "Seasons",
          "Conjunction",
          "Venus transit",
          "Mars retrograde",
        ],
      ),
      lab,
      'lab=+value;run=false;t=new Date([Date.parse("2027-08-02T08:35Z"),Date.now(),Date.parse("2025-03-14T06:59Z"),Date.now(),Date.parse("2020-12-21T18:00Z"),Date.parse("2012-06-06T01:30Z"),Date.parse("2025-01-16")][lab])'.replaceAll(
        '"',
        "'",
      ),
    );
    if (!lab) a += locationUI() + num("UTC", zone, "zone=+value", -12, 14);
  }
  if (mode === 3)
    a =
      select(
        near.map((_, i) => sn(i)),
        star,
        "star=+value",
      ) + portrait;
  if (mode === 4)
    a =
      select(scales(), tourIndex, "tourIndex=+value") +
      `<input style="width:100%" type=range aria-label="Zoom" min=0 max=7 value=${tourIndex} onchange="tourIndex=+value;ui()">` +
      "<div class=row>" +
      btn("←", "tourIndex=(tourIndex+7)%8;ui()") +
      btn("→", "tourIndex=(tourIndex+1)%8;ui()") +
      "</div>";
  if (mode === 5)
    a =
      select(targets(), dest, "dest=+value") +
      num("km/s", v, "v=+value", 0.001, 299792.457) +
      "<p>" +
      [17, 190, 0.1 * c, 0.9 * c, 0.999 * c]
        .map((x, i) =>
          btn(
            ["Voyager 1", "Parker", "0.1c", "0.9c", "0.999c"][i],
            "v=" + x + ";ui()",
          ),
        )
        .join(" ") +
      "</p>";
  if ([0, 3].includes(mode))
    tools +=
      btn("−", "zoom=Math.max(.4,zoom/1.35);draw()") +
      btn("+", "zoom=Math.min(50000,zoom*1.35);draw()") +
      btn("↺", "zoom=1;yaw=1.15;pitch=.68;draw()");
  $("#tools").innerHTML = tools;
  $("aside").innerHTML = a + '<div id="data"></div>';
  let rates = [1, 60, 3600, 86400, 864000];
  $("footer").innerHTML =
    [3, 4].includes(mode) || (mode === 2 && !lab)
      ? ""
      : `<button id="play" aria-label="Play / Pause" onclick="run=!run;ui()">${run ? "Ⅱ" : "▶"}</button>` +
        select(
          ["1×", "1 min/s", "1 h/s", "1 d/s", "10 d/s"],
          rates.indexOf(speed),
          "speed=[1,60,3600,86400,864000][value]",
        ) +
        `<input aria-label="UTC" type=datetime-local min="1900-01-01T00:00" max="2100-12-31T23:59" value="${iso(t)}" onfocus="run=false;$('#play').textContent='▶'" onchange="if(value&&validity.valid)t=new Date(Date.parse(value+'Z')-zone*36e5);ui()">` +
        select(
          Array.from({ length: 105 }, (_, i) => "UTC " + (i / 4 - 12)),
          (zone + 12) * 4,
          "zone=value/4-12",
        ) +
        btn(L("Agora", "Now"), "t=new Date();ui()");
  draw();
}
const scales = () =>
  L(
    [
      "Terra",
      "Terra – Lua",
      "Terra – Sol",
      "Proxima Centauri",
      "Via Láctea",
      "Grupo Local",
      "Laniakea",
      "Universo observável",
    ],
    [
      "Earth",
      "Earth – Moon",
      "Earth – Sun",
      "Proxima Centauri",
      "Milky Way",
      "Local Group",
      "Laniakea",
      "Observable universe",
    ],
  );
const lengths = [
    12742,
    384400,
    AU,
    4.246 * ly,
    1e5 * ly,
    1e7 * ly,
    5.2e8 * ly,
    93e9 * ly,
  ],
  ids = [10, 4, 5, 6, 7, 8, 9],
  targets = () => ids.map(n).concat(near.slice(1).map((_, i) => sn(i + 1)));
$("#lang").onclick = () => {
  en = !en;
  localStorage.cosmos = en ? "en" : "pt";
  ui();
};
function dot(x, y, r, color, ctx = g) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, tau);
  ctx.fillStyle = color;
  ctx.fill();
}
function line(points, color = "#8caac755") {
  g.strokeStyle = color;
  g.beginPath();
  points.forEach(([x, y]) => g.lineTo(x, y));
  g.stroke();
}
function label(s, x, y, color = "#e0ebff") {
  g.fillStyle = color;
  g.fillText(s, x, y);
}
const earth = document.createElement("canvas");
earth.width = 720;
earth.height = 360;
const pen = earth.getContext("2d");
pen.fillStyle = "#185ac0";
pen.fillRect(0, 0, 720, 360);
for (let p of land) {
  pen.beginPath();
  for (let [a, b] of p) pen.lineTo(360 + 2 * a, 180 - 2 * b);
  pen.fillStyle = "#75ad87";
  pen.fill();
}
const pixels = pen.getImageData(0, 0, 720, 360).data;
function texture(h, i, r, angle) {
  let res = Math.min(200, Math.ceil(2 * r)),
    k = (r * 2) / res;
  for (let j = 0; j < res; j++)
    for (let m = 0; m < res; m++) {
      let a = ((m + 0.5) * 2) / res - 1,
        b = ((j + 0.5) * 2) / res - 1,
        z = Math.sqrt(1 - a * a - b * b);
      if (!(z > 0)) continue;
      let u = Math.atan2(a, z) + angle,
        v = Math.asin(b),
        noise =
          sin(13 * u + 7 * v) +
          cos(23 * v - 4 * u) +
          sin(40 * u + cos(v * 21) * 2) * 0.4 +
          sin(78 * v + 57 * u) * 0.3;
      if (i === 3) {
        let q =
          4 *
          ((Math.floor(360 + ((u / D) % 360) * 2 + 720) % 720) +
            720 * Math.floor(180 + (v / D) * 2));
        h.fillStyle =
          pixels[q] > 60
            ? Math.abs(b) < 0.36 && noise > 0
              ? "#c8b47c"
              : "#73ad87"
            : "#1868bf";
        if (Math.abs(b) > 0.94 || noise > 1.42) h.fillStyle = "#e3eeff";
      } else if (!i)
        h.fillStyle = "rgba(255,253,115," + (0.25 + 0.18 * noise) + ")";
      else
        h.fillStyle =
          "rgba(255,245,222," +
          (0.13 +
            0.09 * noise +
            (i === 5 || i === 6 ? 0.14 * cos(34 * v + noise * 0.45) : 0)) +
          ")";
      h.fillRect(a * r - k / 2, b * r - k / 2, k + 0.3, k + 0.3);
    }
}
function ball(x, y, r, i, h = g) {
  let col = "#" + bodies[i][8],
    grad = h.createRadialGradient(x - r * 0.38, y - r * 0.45, 0, x, y, r);
  grad.addColorStop(0, i ? "#fff8ec" : "#ffffcb");
  grad.addColorStop(0.34, col);
  grad.addColorStop(1, i ? "#060918" : "#ff650b");
  h.save();
  h.shadowColor = col;
  h.shadowBlur = i ? 9 : r * 0.8;
  dot(x, y, r, grad, h);
  h.shadowBlur = 0;
  if (r > 5) {
    h.save();
    h.clip();
    h.translate(x, y);
    h.rotate(bodies[i][6] * D);
    let angle = (+t / 36e5 / bodies[i][7]) * tau;
    texture(h, i, r, angle);
    if (i) {
      let shade = h.createRadialGradient(-r * 0.38, -r * 0.38, 0, 0, 0, r);
      shade.addColorStop(0, "#ffffff40");
      shade.addColorStop(0.48, "#11173311");
      shade.addColorStop(0.95, "#010414ea");
      shade.addColorStop(1, "#639bcb88");
      dot(0, 0, r, shade, h);
    }
    h.restore();
  }
  if (i === 6) {
    h.beginPath();
    h.ellipse(x, y, 1.65 * r, 0.32 * r, -0.32, 0, tau);
    h.strokeStyle = "#e7cca9bb";
    h.lineWidth = 0.16 * r;
    h.stroke();
  }
  h.restore();
}
function project(x, y, z) {
  let b = x * sin(yaw) + y * cos(yaw),
    p = flat && mode === 0 ? pi / 2 : pitch;
  return [
    X + zoom * R * (x * cos(yaw) - y * sin(yaw)),
    Y - zoom * R * (b * sin(p) + z * cos(p)),
  ];
}
function background() {
  let seed = 19,
    rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let j = 0; j < (W * H) / 400; j++)
    dot(
      rand() * W,
      rand() * H,
      rand() ** 4 + 0.2,
      "rgba(191,218,255," + rand() * 0.8 + ")",
    );
}
let labels = [];
function mark(x, y, r, s, i) {
  let w = g.measureText(s).width + 7,
    b = y + r + 16;
  for (let a of [b, y - r - 12, b + 16, y - r - 28, b + 32]) {
    if (
      a > 5 &&
      a < H - 5 &&
      !labels.some(
        ([u, v, l]) => Math.abs(x - u) < (w + l) / 2 && Math.abs(a - v) < 14,
      )
    ) {
      b = a;
      break;
    }
  }
  labels.push([x, b, w]);
  label(s, x, b);
  hits.push([x, y, Math.max(14, r), i]);
}
function solar() {
  background();
  let loc = bodies.map((_, i) => position(i, t)),
    a = [0, 0.387, 0.723, 1, 1.524, 5.2, 9.54, 19.2, 30, 39.5],
    rad = [0, 0.18, 0.29, 0.41, 0.535, 0.73, 0.96, 1.17, 1.36, 1.57],
    focus = real ? loc[idx] : loc[0];
  let proj = (v, i) => {
    let k = real || i === 0 ? 1 / 32 : rad[i] / a[i];
    return project(
      (v.x - focus.x) * k,
      (v.y - focus.y) * k,
      (v.z - focus.z) * k,
    );
  };
  for (let i = 1; i < 10; i++) {
    line(
      orbit(i, t, loc[i]).map((v) => proj(v, i)),
      i === idx ? "#75ebd6aa" : "#adc3ef45",
    );
  }
  for (let j = 0; j < 2400; j++) {
    let b = j % 2,
      k = (real ? (b ? 40 : 2.7) : b ? 1.53 : 0.62) *
        (1 + 0.065 * sin(j * 327)),
      x = k * cos(j * 4),
      y = k * sin(j * 4);
    // Belts are illustrative heliocentric particles, not ephemerides.
    // In real scale retain their original thickness (0.015 scene units).
    let point = real
      ? proj({ x, y, z: 0.48 * sin(j) }, 0)
      : project(x, y, 0.015 * sin(j));
    dot(...point, 0.7, "#d7caba66");
  }
  let pts = loc.slice(0, 10).map((v, i) => proj(v, i));
  for (let i = 10; i < 15; i++) {
    let p = i === 10 ? 3 : 5,
      m = loc[i],
      u = loc[p],
      k = i === 10 ? 0.00257 : [0.00282, 0.00449, 0.00716, 0.01259][i - 11],
      s = (i === 10 ? 0.08 : 0.105 + 0.04 * (i - 11)) / k;
    let [x, y] = project((m.x - u.x) * s, (m.y - u.y) * s, (m.z - u.z) * s);
    pts.push(real ? proj(m, i) : [pts[p][0] + x - X, pts[p][1] + y - Y]);
  }
  pts.forEach(([x, y], i) => {
    if (!real && i > 10 && idx !== 5 && idx < 11) return;
    let r = real
      ? (bodies[i][1] / 2 / AU / 32) * zoom * R
      : [
          0.092, 0.016, 0.023, 0.027, 0.02, 0.063, 0.05, 0.035, 0.034, 0.012,
          0.009, 0.01, 0.01, 0.012, 0.01,
        ][i] *
        R *
        Math.sqrt(zoom);
    if (x + r * 2 < 0 || x - r * 2 > W || y + r * 2 < 0 || y - r * 2 > H)
      return;
    if (r < 1) dot(x, y, 1, "white");
    else ball(x, y, r, i);
    if (idx === i) {
      g.beginPath();
      g.arc(x, y, r + 7, 0, tau);
      g.strokeStyle = "#85f2dd";
      g.stroke();
    }
    if (i !== 10 || idx === 10) mark(x, y, r, n(i), i);
    else hits.push([x, y, 7, i]);
  });
  let b = bodies[idx];
  portraitBall(idx);
  return (
    facts(idx) +
    rows([[L("Ao Sol", "From Sun"), fmt(loc[idx].Length()) + " au"]]) +
    "<p>" +
    L("Arraste para rodar. ", "Drag to rotate. ") +
    (real
      ? L(
          "Escala linear centrada no alvo. Marcadores mínimos de 1 px.",
          "Linear scale centred on target. Minimum markers 1 px.",
        )
      : L(
          "Corpos ampliados, distâncias comprimidas.",
          "Enlarged bodies, compressed distances.",
        )) +
    L(
      " Órbitas osculadoras aproximadas. Texturas e cinturas ilustrativas (incluindo a espessura).",
      " Approximate osculating orbits. Illustrative textures and belts (including thickness).",
    ) +
    "</p>"
  );
}
function portraitBall(i) {
  let h = $("#portrait").getContext("2d");
  h.clearRect(0, 0, 300, 150);
  ball(150, 75, 60, i, h);
}
function facts(i) {
  let b = bodies[i];
  return (
    rows([
      [L("Diâmetro", "Diameter"), fmt(b[1]) + " km"],
      [L("Massa", "Mass"), b[2].toExponential(3) + " kg"],
      ["g", b[3] + " m/s²"],
      ["T ≈", b[4] + " K"],
      [L("Órbita", "Orbit"), b[5] ? b[5] + " d" : "—"],
      [L("Rotação", "Rotation"), b[7] + " h"],
      [L("Inclinação axial", "Axial tilt"), b[6] == null ? "—" : b[6] + "°"],
    ]) +
    "<b>" +
    (!i || i === 5 || i === 6
      ? "H · He"
      : i === 7 || i === 8
        ? "H · He · CH₄"
        : i === 9 || i >= 12
          ? L("Gelo e rocha", "Ice and rock")
          : L("Rocha e metal", "Rock and metal")) +
    "</b>"
  );
}
