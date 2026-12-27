# Cosmos — Explore the universe

[Observatório · Observatory](https://proftug4.github.io/Cosmos/)

## Português

Escolha um ambiente na barra superior. Arraste o Sistema Solar ou o atlas para mudar de perspectiva. Na escala real o alvo fica no centro. Use + para aproximar. Seleccione Júpiter para revelar as luas de Galileu. No céu, toque nas abreviaturas para obter nomes latinos. O modo diurno muda o contraste, sem simular a extinção atmosférica. Os fusos são desvios UTC manuais, sem mudança automática de hora. A hora legal do Funchal em Agosto de 2027 pressupõe UTC+1.

Aplicação estática sem telemetria. O primeiro acesso requer rede. Depois de instalar o service worker, reabra o mesmo URL em HTTPS ou localhost. A limpeza da cache ou o modo privado podem impedir o funcionamento offline. As preferências de idioma e cidade ficam no navegador.

## English

Choose an environment in the navigation bar. Drag the Solar system or star atlas to rotate. True scale centres the target. Use + to zoom in. Select Jupiter to reveal the Galilean moons. Tap constellation codes for Latin names. Day mode changes contrast without atmospheric extinction. UTC offsets are manual, including daylight saving time. Funchal in August 2027 assumes UTC+1.

Static application without telemetry. Load online once and reopen the same HTTPS or localhost URL after service worker installation. Private mode or cache eviction may prevent offline access. Language and city preferences stay in the browser.

## Fontes e modelos / Sources and models · 2026-12-27

- [Astronomy Engine 2.1.19](https://github.com/cosinekitty/astronomy) MIT, Don Cross, original notice in astro.js. VSOP87, lunar theory, Jupiter moons, topocentric coordinates and shadow searches. UI 1900–2100. Approximate osculating tracks from instantaneous state using a centred 0.02 d velocity interval. Textures and axial spin are schematic, without an absolute prime meridian. Asteroid and Kuiper belts and decorative stars are illustrative. Real scale uses an orthographic projection and minimum point markers. Earth–target travel uses apparent distances, fixed endpoints, Julian years and special relativity. No propulsion model.
- [D3-Celestial](https://github.com/ofrohn/d3-celestial/tree/master/data) stars.6, starnames, constellations and lines, BSD-3-Clause (LICENSE-stars.txt). 1627 stars to magnitude 5, Hipparcos identifiers, J2000 directions rotated to local horizon, no proper motion. Constellation lines are cultural conventions. [Natural Earth 1:110m](https://www.naturalearthdata.com/) land, public domain, rounded to 0.1°.
- Rounded reference values and selected facts, no database dumps. [NASA NSSDCA](https://nssdc.gsfc.nasa.gov/planetary/factsheet/), [JPL](https://ssd.jpl.nasa.gov/sats/phys_par/), [SIMBAD](https://simbad.cds.unistra.fr/simbad/), [NASA Exoplanet Archive](https://exoplanetarchive.ipac.caltech.edu/). Stellar sample is illustrative in coverage, with approximate measured directions and estimated distances, temperatures and radii. Absolute visual magnitude M = V − 5 log10(d_pc/10). Sun shown at origin with V from Earth. Laniakea scale from Tully et al. 2014, Nature 513, 71. Cosmic sizes are orders of magnitude.
- [NASA GSFC, F. Espenak](https://eclipse.gsfc.nasa.gov/SEpath/SEpath2001/SE2027Aug02Tpath.html), central line sampled every two minutes from 08:26 to 11:46 UT. Global maximum 10:06:37.7 UT, 25.505° N 33.183° E, regression limits 30 s and 0.2°. [Funchal, timeanddate](https://www.timeanddate.com/eclipse/in/portugal/funchal?iso=20270802) 09:35 WEST, tolerance 90 s. Magnitude is a diameter fraction, obscuration an area fraction. These checks do not bound errors elsewhere. Local terrain, weather and limb profile excluded. Use ISO 12312-2 solar viewers.
- [USNO](https://aa.usno.navy.mil/data/) reference checks for March 2024 equinox and March 2025 full Moon, 2 min. J2000 Earth ecliptic x check against [JPL approximate elements](https://ssd.jpl.nasa.gov/planets/approx_pos.html), tolerance 0.002 au.

## Desenvolvimento / Development

Serve the directory with python -m http.server. No build. model.js contains numerical routines and compact physical tables. catalog.js and land.js contain local data. app.js sets up controls and Solar system projection. views.js handles other scenes and gestures. Run node test.cjs for reference checks. With Playwright installed and Chromium in /usr/bin, run node browser.cjs http://localhost:8000/ against a fresh browser context. Bump the cache key in sw.js after changes. Validate main and fast-forward gh-pages to the tested commit. GitHub Pages deploys the branch root.
