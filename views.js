function skyMap() {
  let o = obs(),
    r = Math.min(W * 0.43, H * 0.35),
    rot = A.Rotation_EQJ_HOR(t, o);
  function pt(az, alt) {
    let k = r * (1 - alt / 90);
    return [X - k * sin(az * D), Y - k * cos(az * D)];
  }
  function point(a, b) {
    let v = A.RotateVector(
        rot,
        A.VectorFromSphere(new A.Spherical(b, a, 1), t),
      ),
      s = A.HorizonFromVector(v, "normal");
    return pt(s.lon, s.lat);
  }
  dot(X, Y, r, night ? "#091428" : "#296695");
  g.save();
  g.clip();
  for (let i of [0, 1])
    line(
      Array.from({ length: 181 }, (_, j) => {
        let u = j * 2 * D,
          e = i * 23.44 * D;
        return point(
          Math.atan2(sin(u) * cos(e), cos(u)) / D,
          Math.asin(sin(u) * sin(e)) / D,
        );
      }),
      i ? "#ffbf55" : "#56cfcd",
    );
  for (let [key, arr] of Object.entries(lines)) {
    let all = [];
    for (let p of arr) {
      let pts = p.map((a) => point(...a));
      all.push(...pts);
      line(pts, "#789acd66");
    }
    if (all.length) {
      let p = all[Math.floor(all.length / 2)];
      label(key, ...p, "#8aa6cf");
      if (Math.hypot(p[0] - X, p[1] - Y) < r)
        hits.push([...p, 12, iau[key] || key]);
    }
  }
  for (let [a, b, m, s] of stars) {
    let [x, y] = point(a, b);
    if (Math.hypot(x - X, y - Y) > r) continue;
    dot(x, y, Math.max(0.55, 2.35 - m * 0.38), "white");
    if (m < 1) label(s, x, y - 7);
    hits.push([x, y, 6, s + " · V " + m]);
  }
  for (let i = 0; i < 11; i++)
    if (i !== 3) {
      let q = horizontal(i, t, o);
      if (q.altitude < 0) continue;
      let [x, y] = pt(q.azimuth, q.altitude);
      ball(x, y, i ? 5 : 9, i);
      mark(x, y, 6, n(i), i);
    }
  g.restore();
  ["N", "E", "S", en ? "W" : "O"].forEach((s, i) =>
    label(s, ...pt(i * 90, -7), "#82efde"),
  );
  let q = horizontal(sky, t, o),
    event = (d) => {
      let a = A.SearchRiseSet(bodies[sky][0], o, d, t, 2);
      return a ? iso(a.date).replace("T", " ") : "—";
    };
  return (
    "<p>" +
    picked +
    "</p>" +
    rows([
      ["Alt", q.altitude.toFixed(2) + "°"],
      ["Az", q.azimuth.toFixed(2) + "°"],
      [L("Nasce", "Rise"), event(1)],
      [L("Põe-se", "Set"), event(-1)],
    ]) +
    "<p>" +
    L(
      "Próximas 48 h · Centro = zénite. Turquesa = equador. Âmbar = eclíptica. Alt ≥ 0 indica presença acima do horizonte, sem considerar o brilho do céu.",
      "Next 48 h · Centre = zenith. Teal = equator. Amber = ecliptic. Alt ≥ 0 means above the horizon regardless of sky brightness.",
    ) +
    "</p>"
  );
}
let picked = "",
  track = 4;
function laboratory() {
  let r = Math.min(R * 0.37, 120);
  if (!lab) {
    let e = eclipse(obs()),
      p = path[track],
      map = (a, b) => [X + ((b - 23) * W) / 146, Y - ((a - 12) * H) / 110];
    g.save();
    g.beginPath();
    g.rect(0, H * 0.18, W, H * 0.64);
    g.clip();
    for (let ring of land) {
      g.fillStyle = "#162f42";
      g.beginPath();
      for (let [b, a] of ring) g.lineTo(...map(a, b));
      g.fill();
    }
    g.restore();
    for (let j = -40; j <= 90; j += 10) line([map(-20, j), map(46, j)]);
    for (let j = -20; j < 50; j += 10) {
      line([map(j, -40), map(j, 90)]);
      label(j + "°", ...map(j, -45));
    }
    line(
      path.map((a) => map(a[1], a[2])),
      "#fdb94d",
    );
    for (let [s, a, b] of cities.slice(0, 5)) {
      dot(...map(a, b), 3, "white");
      let [x, y] = map(a, b);
      label(s, x, y - (s === "Tanger" ? 25 : 8));
    }
    dot(...map(p[1], p[2]), 7, "orange");
    dot(...map(lat, lon), 5, "#6fffd7");
    label(p[0] + " UTC   ·   " + p[1] + "°, " + p[2] + "°", X, Y + H * 0.31);
    return (
      "<p>" +
      L(
        "Linha central da totalidade · NASA. Mova a sombra.",
        "Centre line of totality · NASA. Move the shadow.",
      ) +
      '</p><input aria-label="UTC" style="width:100%" type=range min=0 max=100 value=' +
      track +
      ' oninput="track=+value;draw(false)" onchange="draw()">' +
      (e
        ? "<h3>" +
          (e.kind === "total" ? "Total" : L("Parcial", "Partial")) +
          "</h3>" +
          rows([
            [L("Início", "Start"), iso(e.partial_begin.time.date).slice(-5)],
            [L("Máximo", "Peak"), iso(+e.peak.time.date + 30000).slice(-5)],
            [L("Fim", "End"), iso(e.partial_end.time.date).slice(-5)],
            ["UTC " + zone + " · Alt", e.peak.altitude.toFixed(1) + "°"],
            [
              L("Área coberta", "Obscuration"),
              (100 * e.obscuration).toFixed(1) + "%",
            ],
          ])
        : L("Sem eclipse visível", "No visible eclipse")) +
      "<p>" +
      L(
        "Estimativa geométrica. Verifique o horizonte nos contactos. Use filtros solares ISO 12312-2.",
        "Geometric estimate. Check the horizon at contacts. Use ISO 12312-2 solar filters.",
      ) +
      "</p>"
    );
  }
  background();
  if (lab === 1) {
    let a = A.MoonPhase(t) * D;
    dot(X, Y, r, "#232938");
    for (let j = -r; j < r; j++) {
      let w = Math.sqrt(r * r - j * j);
      g.fillStyle = "#eee5d4";
      g.fillRect(X + (a < pi ? cos(a) : -1) * w, Y + j, w * (1 - cos(a)), 1.2);
    }
    return (
      rows([
        [L("Iluminação", "Illumination"), ((1 - cos(a)) * 50).toFixed(2) + "%"],
        [L("Fase", "Phase"), (a / D).toFixed(1) + "°"],
      ]) +
      L(
        "Vista esquemática do norte. A Lua reflecte luz solar.",
        "Northern schematic view. The Moon reflects sunlight.",
      )
    );
  }
  if (lab === 3) {
    let a = A.SunPosition(t).elon * D;
    ball(X, Y, r * 0.44, 0);
    let x = X - 2 * r * cos(a),
      y = Y + 2 * r * sin(a);
    ball(x, y, r * 0.31, 3);
    line(
      [
        [x, y + r * 0.6],
        [x, y - r * 0.6],
      ].map(([u, b]) => [u + 0.434 * (b - y), b]),
      "white",
    );
    return (
      "<p>" +
      L(
        "A inclinação do eixo altera a duração do dia e a incidência da luz. Datas UTC.",
        "Axial tilt changes day length and solar incidence. UTC dates.",
      ) +
      "</p>" +
      rows(
        Object.values(A.Seasons(t.getUTCFullYear())).map((a, i) => [
          i % 2 ? L("Solstício", "Solstice") : L("Equinócio", "Equinox"),
          a.date.toISOString().slice(5, 16).replace("T", " "),
        ]),
      )
    );
  }
  if (lab === 2) {
    let e = A.SearchLunarEclipse(new Date(+t - 12 * 36e5)),
      a = (+t - e.peak.date) / 60000;
    dot(X, Y, r, "#9a4234");
    ball(X + Math.min(3, Math.max(-3, a / 100)) * r, Y, r * 0.36, 10);
    return (
      "<p>" +
      L(
        "A Terra projecta a sua sombra na Lua. Esquema conceptual centrado no máximo, sem modelar a duração ou a profundidade.",
        "Earth casts its shadow on the Moon. Conceptual diagram centred on peak, duration and depth not modelled.",
      ) +
      "</p>" +
      rows([
        [L("Máximo", "Peak"), iso(e.peak.date)],
        [L("Fase umbral", "Umbral phase"), e.sd_partial * 2 + " min"],
      ]) +
      btn(
        L("Ir ao máximo", "Go to peak"),
        "t=new Date(" + +e.peak.date + ");ui()",
      )
    );
  }
  if (lab === 6) {
    let coords = (d) =>
        A.Ecliptic(A.GeoVector("Mars", new Date(+t + d * day), true)),
      a = coords(0);
    line(
      Array.from({ length: 161 }, (_, j) => {
        let b = coords(j - 80);
        return [
          X - (R * (((b.elon - a.elon + 540) % 360) - 180)) / 40,
          Y - (R * (b.elat - a.elat)) / 8,
        ];
      }),
      "#ffbb83",
    );
    ball(X, Y, 9, 4);
    return (
      "<p>" +
      L(
        "Longitude e latitude eclípticas, ±80 dias. Quando a Terra ultrapassa Marte, a longitude aparente diminui.",
        "Ecliptic longitude and latitude, ±80 days. Apparent longitude decreases as Earth overtakes Mars.",
      ) +
      "</p>" +
      rows([
        ["λ", a.elon.toFixed(3) + "°"],
        [
          "Δλ / d",
          (((coords(1).elon - a.elon + 540) % 360) - 180).toFixed(3) + "°",
        ],
      ])
    );
  }
  let transit = lab === 5,
    i = transit ? 0 : 5,
    j = transit ? 2 : 6,
    ang = A.AngleBetween(
      A.GeoVector(bodies[i][0], t, true),
      A.GeoVector(bodies[j][0], t, true),
    );
  ball(X, Y, transit ? r : 18, i);
  let x = X + r * Math.min(2.5, ang / (transit ? 0.263 : 0.1));
  if (transit) dot(x, Y, r * 0.032, "black");
  else ball(x, Y, 15, j);
  return (
    rows([[n(i) + " / " + n(j), ang.toFixed(4) + "°"]]) +
    "<p>" +
    L(
      "Separação angular vista da Terra. Direcção esquemática e distância gráfica limitada. ",
      "Angular separation from Earth. Schematic direction and capped display distance. ",
    ) +
    (transit
      ? L(
          "Vénus passa à frente do Sol na conjunção inferior junto a um nodo.",
          "Venus crosses the Sun at inferior conjunction near a node.",
        )
      : L(
          "Os planetas parecem próximos por alinhamento visual.",
          "The planets appear close by line of sight.",
        )) +
    "</p>"
  );
}
function atlas() {
  background();
  near.forEach(([s, a, b, d], i) => {
    let x = (d * cos(b * D) * cos(a * D)) / 13,
      y = (d * cos(b * D) * sin(a * D)) / 13,
      z = (d * sin(b * D)) / 13,
      p = project(x, y, z);
    line([project(x, y, 0), p]);
    dot(...p, i === star ? 7 : 4, i ? "#93ecff" : "orange");
    mark(...p, 6, sn(i), i);
  });
  let [s, a, b, d, m, k, h, l, r, e] = near[star];
  portraitBall(0);
  let ctx = $("#portrait").getContext("2d");
  ctx.clearRect(0, 0, 300, 150);
  ball(70, 75, 30, 0, ctx);
  dot(210, 75, 30 * r, h < 4000 ? "salmon" : "#daeaff", ctx);
  return (
    rows([
      [n(0) + " / " + sn(star), r + " R☉"],
      [L("Distância", "Distance"), d + " ly"],
      ["V", m],
      ["Mᵥ", d ? (m - 5 * Math.log10(d / 32.616)).toFixed(2) : 4.83],
      ["T", h + " K"],
      ["L", l + " L☉"],
      [L("Classe", "Class"), k],
    ]) +
    "<p>" +
    (e || "") +
    "</p>" +
    L(
      "Arraste para rodar · estimativas J2000.",
      "Drag to rotate · J2000 estimates.",
    )
  );
}
function scaleView() {
  background();
  const guide = L(
    [
      "Comece pelo diâmetro médio da Terra. A luz atravessaria esta distância em 43 milissegundos.",
      "Cabem cerca de 30 Terras entre os centros da Terra e da Lua. A luz demora 1,28 segundos.",
      "Uma unidade astronómica aproxima a distância média ao Sol. A luz demora 8 minutos e 19 segundos.",
      "A estrela mais próxima depois do Sol faz parte do sistema triplo Alfa Centauri.",
      "O disco estelar da nossa galáxia tem uma extensão da ordem de cem mil anos-luz.",
      "A Via Láctea, Andrómeda e dezenas de galáxias menores pertencem ao Grupo Local.",
      "O superaglomerado Laniakea inclui o aglomerado de Virgem. Os seus limites dependem dos fluxos de galáxias.",
      "A expansão do espaço explica como o raio observável supera a distância que a luz percorreria num espaço estático em 13,8 mil milhões de anos.",
    ],
    [
      "Start with Earth’s mean diameter. Light would cross this distance in 43 milliseconds.",
      "About 30 Earths fit between the centres of Earth and Moon. Light takes 1.28 seconds.",
      "One astronomical unit approximates the mean distance to the Sun. Light takes 8 minutes and 19 seconds.",
      "The nearest star beyond our Sun belongs to the Alpha Centauri triple system.",
      "Our galaxy’s stellar disc extends about a hundred thousand light years.",
      "The Milky Way, Andromeda and dozens of smaller galaxies belong to the Local Group.",
      "The Laniakea supercluster includes the Virgo cluster. Its boundaries depend on galaxy flows.",
      "Space expands, so the observable radius exceeds the distance light would travel in static space in 13.8 billion years.",
    ],
  );
  let x = (i) =>
    W *
    (0.1 +
      (0.8 * Math.log10(lengths[i] / lengths[0])) /
        Math.log10(lengths[7] / lengths[0]));
  line([
    [x(0), Y],
    [x(7), Y],
  ]);
  lengths.forEach((d, i) => {
    dot(
      x(i),
      Y,
      tourIndex === i ? 9 : 4,
      tourIndex === i ? "#75ead4" : "white",
    );
    label(i + 1, x(i), Y + 30);
    hits.push([x(i), Y, 15, i]);
  });
  label(scales()[tourIndex], X, Y - 50);
  return (
    "<h3>" +
    guide[tourIndex] +
    "</h3><p>" +
    L(
      "Percurso logarítmico · cada intervalo igual multiplica a distância pelo mesmo factor.",
      "Logarithmic tour · equal intervals multiply distance by the same factor.",
    ) +
    "</p>" +
    distance(lengths[tourIndex]) +
    (tourIndex
      ? "<p>× " +
        fmt(lengths[tourIndex] / lengths[tourIndex - 1]) +
        " · " +
        scales()[tourIndex - 1] +
        "</p>"
      : "") +
    L(
      "Distâncias médias ou diâmetros aproximados. No limite observável usa-se o diâmetro comóvel actual.",
      "Mean distances or approximate diameters. The observable limit uses present comoving diameter.",
    )
  );
}
function distance(k) {
  return rows([
    ["km", fmt(k)],
    ["au", fmt(k / AU)],
    ["ly", fmt(k / ly)],
  ]);
}
function travel() {
  background();
  let k =
      dest < 7
        ? A.GeoVector(bodies[ids[dest]][0], t, true).Length() * AU
        : near[dest - 6][3] * ly,
    [a, b] = flight(k, v);
  [a, b].forEach((q, i) => {
    let y = Y + i * 60;
    g.fillStyle = i ? "#8af0dd" : "#88aaff";
    g.fillRect(W * 0.12, y, (W * 0.76 * q) / a, 10);
    label(i ? L("Viajante", "Traveller") : L("Terra", "Earth"), X, y - 12);
  });
  let time = (q) =>
    q > 31557600
      ? fmt(q / 31557600) + L(" anos", " years")
      : fmt(q / 3600) + " h";
  return (
    distance(k) +
    rows([
      [n(3), time(a)],
      [L("Viajante", "Traveller"), time(b)],
    ]) +
    "<p>" +
    L(
      "Partida da Terra. Distância fixa, velocidade constante, sem aceleração, gravidade ou expansão. Voyager e Parker indicam velocidades heliocêntricas aproximadas (máxima para Parker). Fracções de c teóricas.",
      "From Earth. Fixed distance and constant speed without acceleration, gravity or expansion. Voyager and Parker give approximate heliocentric speeds (peak for Parker). Fractions of c are theoretical.",
    ) +
    "</p>"
  );
}
function compare() {
  background();
  let max = Math.max(bodies[idx][1], bodies[other][1]);
  return [idx, other]
    .map((i, j) => {
      let x = W * (0.26 + 0.48 * j);
      ball(x, Y, (R * 0.39 * bodies[i][1]) / max, i);
      label(n(i), x, Y + R * 0.46);
      return "<h3>" + n(i) + "</h3>" + facts(i);
    })
    .join("");
}
function draw(update = true) {
  W = cv.clientWidth;
  H = cv.clientHeight;
  X = W / 2;
  Y = H * 0.52;
  R = Math.min(W * 0.36, H * 0.48);
  let d = Math.min(devicePixelRatio, 2);
  cv.width = W * d;
  cv.height = H * d;
  g.scale(d, d);
  g.font = "12px system-ui";
  g.textAlign = "center";
  hits = [];
  labels = [];
  let html = [solar, skyMap, laboratory, atlas, scaleView, travel, compare][
    mode
  ]();
  if (update) $("#data").innerHTML = html;
}
cv.onpointerdown = (e) => {
  drag = [e.clientX, e.clientY, yaw, pitch];
  cv.setPointerCapture(e.pointerId);
};
cv.onpointermove = (e) => {
  if (!drag || ![0, 3].includes(mode)) return;
  yaw = drag[2] + (e.clientX - drag[0]) * 0.009;
  pitch = Math.max(
    -1.57,
    Math.min(1.57, drag[3] + (e.clientY - drag[1]) * 0.009),
  );
  draw();
};
cv.onpointercancel = () => (drag = null);
cv.onpointerup = (e) => {
  if (!drag) return;
  let tap = Math.hypot(e.clientX - drag[0], e.clientY - drag[1]) < 7;
  drag = null;
  if (!tap) return;
  let h = hits
    .reverse()
    .find(([x, y, r]) => Math.hypot(e.offsetX - x, e.offsetY - y) <= r);
  if (!h) return;
  let i = h[3];
  if (mode === 0) idx = i;
  if (mode === 1) {
    picked = typeof i === "string" ? i : "";
    if (!picked) sky = i;
  }
  if (mode === 3) star = i;
  if (mode === 4) tourIndex = i;
  ui();
};
window.onresize = () => draw();
setInterval(() => {
  if (run) {
    t = new Date(+t + 100 * speed);
    if (t.getUTCFullYear() > 2100) {
      run = false;
      t = new Date("2100-12-31");
      ui();
      return;
    }
    draw();
    $("footer input").value = iso(t);
  }
}, 100);
$("#info").onclick = () => {
  let m = $("dialog");
  m.innerHTML =
    btn("×", "this.closest('dialog').close()") +
    "<h2>" +
    L("Métodos e fontes", "Methods and sources") +
    "</h2>" +
    L(
      "1900–2100 · intervalo pedagógico. Efemérides calculadas localmente. Céu com refracção padrão, sem relevo ou movimento próprio. As temperaturas são indicativas (fotosfera, superfície ou atmosfera).",
      "1900–2100 · educational range. Local ephemerides. Standard refraction without terrain or proper motion. Indicative temperatures (photosphere, surface or atmosphere).",
    ) +
    "<p>Astronomy Engine 2.1.19 · MIT · VSOP87 / NOVAS<br>D3-Celestial · Hipparcos J2000 · BSD-3<br>NASA GSFC · Espenak 2027 · Δt &lt; 30 s (" +
    L("máximo global", "global peak") +
    ')<br>NASA NSSDCA · JPL · SIMBAD · NASA Exoplanet Archive</p>τ = t √(1 − v²/c²) · c = 299792.458 km/s<p><a href="LICENSE-stars.txt">BSD</a> · <a href="astro.js">MIT</a> · <a href="README.md">Cosmos</a></p>';
  m.showModal();
};
ui();
if ("serviceWorker" in navigator && location.protocol !== "file:")
  navigator.serviceWorker.register("./sw.js");
