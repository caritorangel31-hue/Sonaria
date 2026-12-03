const API_URL = "https://itunes.apple.com/search";
const zodiacArtists = {
  aries: { label: "Aries", artist: "Lady Gaga", vibe: "atrevida, intensa y sin pedir permiso" },
  taurus: { label: "Tauro", artist: "Sade", vibe: "sensual, constante y sofisticada" },
  gemini: { label: "Géminis", artist: "Dua Lipa", vibe: "curiosa, cambiante y magnética" },
  cancer: { label: "Cáncer", artist: "Lana Del Rey", vibe: "nostálgica, emocional y cinematográfica" },
  leo: { label: "Leo", artist: "Beyoncé", vibe: "brillante, segura y protagonista" },
  virgo: { label: "Virgo", artist: "Lorde", vibe: "introspectiva, precisa y auténtica" },
  libra: { label: "Libra", artist: "Harry Styles", vibe: "estética, romántica y equilibrada" },
  scorpio: { label: "Escorpio", artist: "The Weeknd", vibe: "intensa, misteriosa y nocturna" },
  sagittarius: { label: "Sagitario", artist: "Miley Cyrus", vibe: "libre, aventurera y expansiva" },
  capricorn: { label: "Capricornio", artist: "Adele", vibe: "ambiciosa, profunda y poderosa" },
  aquarius: { label: "Acuario", artist: "Billie Eilish", vibe: "alternativa, original y experimental" },
  pisces: { label: "Piscis", artist: "AURORA", vibe: "soñadora, sensible y fuera de este mundo" }
};
const monthNames = ["enero","febrero","marzo","abril","mayo","junio","julio","agosto","septiembre","octubre","noviembre","diciembre"];
const zodiacRanges = [
  ["capricorn",1,19],["aquarius",2,18],["pisces",3,20],["aries",4,19],
  ["taurus",5,20],["gemini",6,20],["cancer",7,22],["leo",8,22],
  ["virgo",9,22],["libra",10,22],["scorpio",11,21],["sagittarius",12,21]
];
const modeTabs = [...document.querySelectorAll(".mode-tab")];
const dynamicFields = document.getElementById("dynamicFields");
const form = document.getElementById("discoverForm");
const resultsSection = document.getElementById("resultsSection");
const resultsGrid = document.getElementById("resultsGrid");
const statusMessage = document.getElementById("statusMessage");
const resultSummary = document.getElementById("resultSummary");
const submitButton = form.querySelector("button[type='submit']");
const toast = document.getElementById("toast");
let currentMode = "date";
let lastRequestAt = 0;

function getZodiac(month, day) {
  const index = month - 1;
  const current = zodiacRanges[index];
  const previous = zodiacRanges[(index + 11) % 12];
  return day <= current[2] ? current[0] : (index === 0 ? "capricorn" : zodiacRanges[(index + 1) % 12][0]);
}
function zodiacForDate(dateString) {
  const date = new Date(`${dateString}T12:00:00`);
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const sign = getZodiac(month, day);
  return zodiacArtists[sign];
}
function setMode(mode) {
  currentMode = mode;
  modeTabs.forEach(tab => {
    const active = tab.dataset.mode === mode;
    tab.classList.toggle("active", active);
    tab.setAttribute("aria-selected", String(active));
  });
  const configs = {
    date: {
      symbol: "✳", overline: "TU FECHA, TU HISTORIA", title: "¿CUÁNDO<br>NACISTE?",
      description: "Vamos a encontrar la energía musical que acompaña tu fecha de nacimiento.",
      label: "TU FECHA DE NACIMIENTO", field: '<input id="birthDate" name="birthDate" type="date" required max="' + new Date().toISOString().slice(0,10) + '">',
      button: "REVELAR MI SONIDO"
    },
    sign: {
      symbol: "✦", overline: "LOS ASTROS TAMBIÉN SUENAN", title: "¿QUÉ SIGNO<br>ERES?",
      description: "Elige tu signo y encuentra canciones que conecten con su personalidad musical.",
      label: "SELECCIONA TU SIGNO", field: '<select id="zodiacSign" name="zodiacSign" required><option value="">Elige tu signo zodiacal</option><option value="aries">Aries</option><option value="taurus">Tauro</option><option value="gemini">Géminis</option><option value="cancer">Cáncer</option><option value="leo">Leo</option><option value="virgo">Virgo</option><option value="libra">Libra</option><option value="scorpio">Escorpio</option><option value="sagittarius">Sagitario</option><option value="capricorn">Capricornio</option><option value="aquarius">Acuario</option><option value="pisces">Piscis</option></select>',
      button: "ENCONTRAR MI FRECUENCIA"
    },
    name: {
      symbol: "♫", overline: "TU NOMBRE TIENE RITMO", title: "¿CÓMO<br>TE LLAMAS?",
      description: "Usaremos tu nombre como punto de partida para buscar canciones y artistas relacionados.",
      label: "ESCRIBE TU NOMBRE", field: '<input id="personName" name="personName" type="text" maxlength="35" placeholder="Ej. Carolina" autocomplete="given-name" required>',
      button: "BUSCAR MI ROLA"
    }
  };
  const config = configs[mode];
  document.getElementById("formSymbol").textContent = config.symbol;
  document.getElementById("formOverline").textContent = config.overline;
  document.getElementById("formTitle").innerHTML = config.title;
  document.getElementById("formDescription").textContent = config.description;
  dynamicFields.innerHTML = `<label for="${mode === "date" ? "birthDate" : mode === "sign" ? "zodiacSign" : "personName"}">${config.label}</label>${config.field}`;
  document.getElementById("submitText").textContent = config.button;
}
modeTabs.forEach(tab => tab.addEventListener("click", () => setMode(tab.dataset.mode)));

document.querySelectorAll(".mood-chip").forEach(chip => chip.addEventListener("click", () => {
  document.body.dataset.mood = chip.dataset.mood;
  document.querySelectorAll(".mood-chip").forEach(item => {
    const selected = item === chip;
    item.classList.toggle("selected", selected);
    item.setAttribute("aria-pressed", String(selected));
  });
}));

function showStatus(message, type = "info") {
  statusMessage.hidden = false;
  statusMessage.textContent = message;
  statusMessage.dataset.type = type;
}
function hideStatus() {
  statusMessage.hidden = true;
  statusMessage.textContent = "";
}
function escapeHTML(value = "") {
  return String(value).replace(/[&<>"']/g, char => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#039;" }[char]));
}
function formatDate(value) {
  if (!value) return "Fecha no disponible";
  return new Intl.DateTimeFormat("es-MX", { year: "numeric", month: "short", day: "numeric", timeZone: "UTC" }).format(new Date(value));
}
function getGenre(track) {
  return track.primaryGenreName || track.collectionCensoredName || "Género no especificado";
}
function renderTracks(tracks) {
  resultsGrid.innerHTML = tracks.map((track, index) => {
    const art = (track.artworkUrl100 || "").replace("100x100bb", "500x500bb");
    const audio = track.previewUrl ? `<audio class="preview-audio" controls preload="none" src="${escapeHTML(track.previewUrl)}" aria-label="Escuchar muestra de ${escapeHTML(track.trackName)}"></audio>` : `<span class="open-track">MUESTRA NO DISPONIBLE</span>`;
    return `<article class="track-card">
      <div class="track-art">${art ? `<img src="${escapeHTML(art)}" alt="Portada de ${escapeHTML(track.collectionName || track.trackName)}" loading="lazy" onerror="this.remove();this.parentElement.innerHTML='<div class=&quot;art-fallback&quot;>♫</div>'">` : `<div class="art-fallback">♫</div>`}</div>
      <div class="track-info">
        <span class="track-number">SONARIA PICK / ${String(index + 1).padStart(2,"0")}</span>
        <h3>${escapeHTML(track.trackName || "Canción sin título")}</h3>
        <p class="track-artist">${escapeHTML(track.artistName || "Artista desconocido")}</p>
        <div class="track-meta"><span class="track-genre">${escapeHTML(getGenre(track))}</span><span>${escapeHTML(track.trackTimeMillis ? `${Math.round(track.trackTimeMillis / 60000)} MIN` : "TRACK")}</span></div>
        <div class="track-actions">${audio}<a class="open-track" href="${escapeHTML(track.trackViewUrl || "#")}" target="_blank" rel="noopener noreferrer" aria-label="Abrir ${escapeHTML(track.trackName)} en iTunes">ABRIR ↗</a></div>
      </div>
    </article>`;
  }).join("");
}
function searchItunesJSONP(term, entity = "song") {
  return new Promise((resolve, reject) => {
    const callbackName = `sonariaCallback_${Date.now()}_${Math.random().toString(36).slice(2)}`;
    const params = new URLSearchParams({
      term,
      entity,
      limit: "12",
      country: "MX",
      callback: callbackName
    });
    const script = document.createElement("script");
    const timeout = window.setTimeout(() => {
      cleanup();
      reject(new Error("La búsqueda musical tardó demasiado. Inténtalo otra vez."));
    }, 12000);

    function cleanup() {
      window.clearTimeout(timeout);
      delete window[callbackName];
      script.remove();
    }

    window[callbackName] = (data) => {
      cleanup();
      if (!data || !Array.isArray(data.results)) {
        reject(new Error("La API devolvió una respuesta que no pudimos interpretar."));
        return;
      }
      resolve(data.results);
    };

    script.src = `${API_URL}?${params.toString()}`;
    script.async = true;
    script.onerror = () => {
      cleanup();
      reject(new Error("No fue posible cargar el catálogo musical. Comprueba tu conexión."));
    };
    document.head.appendChild(script);
  });
}

async function searchItunes(term, entity = "song") {
  const wait = Math.max(0, 1100 - (Date.now() - lastRequestAt));
  if (wait) await new Promise(resolve => setTimeout(resolve, wait));
  lastRequestAt = Date.now();

  const params = new URLSearchParams({
    term,
    entity,
    limit: "12",
    country: "MX"
  });
  const url = `${API_URL}?${params.toString()}`;

  // Primero intenta fetch() con JSON. Si el navegador bloquea la respuesta
  // por CORS o por un fallo de red, usa JSONP como alternativa del mismo API.
  try {
    const response = await fetch(url, { method: "GET" });
    if (!response.ok) throw new Error(`La API respondió con el estado ${response.status}.`);
    const data = await response.json();
    if (!data || !Array.isArray(data.results)) {
      throw new Error("La respuesta de la API no tiene el formato esperado.");
    }
    return data.results;
  } catch (fetchError) {
    console.warn("SONARIA: fetch no estuvo disponible; intentando alternativa JSONP.", fetchError);
    return await searchItunesJSONP(term, entity);
  }
}
function showResultsIntro(title, detail) {
  resultsSection.hidden = false;
  resultSummary.innerHTML = `<strong>${escapeHTML(title)}</strong><br>${escapeHTML(detail)}`;
  resultsSection.scrollIntoView({ behavior: "smooth", block: "start" });
}
form.addEventListener("submit", async event => {
  event.preventDefault();
  let query = "";
  let title = "";
  let detail = "";
  if (currentMode === "date") {
    const value = document.getElementById("birthDate").value;
    if (!value) return;
    const date = new Date(`${value}T12:00:00`);
    if (date > new Date()) { showToast("Elige una fecha que ya haya ocurrido."); return; }
    const sign = zodiacForDate(value);
    query = sign.artist;
    title = `Naciste en ${monthNames[date.getMonth()]} · ${sign.label}`;
    detail = `Tu fecha nos lleva a una energía ${sign.vibe}. Esta selección usa tu signo como inspiración editorial.`;
  } else if (currentMode === "sign") {
    const key = document.getElementById("zodiacSign").value;
    if (!key) return;
    const sign = zodiacArtists[key];
    query = sign.artist;
    title = `Frecuencia ${sign.label}`;
    detail = `Una búsqueda inspirada en una energía ${sign.vibe}.`;
  } else {
    const name = document.getElementById("personName").value.trim();
    if (name.length < 2) { showToast("Escribe al menos dos caracteres."); return; }
    query = name;
    title = `Rolas para ${name}`;
    detail = "Tu nombre será la semilla de una selección musical personalizada.";
  }
  submitButton.disabled = true;
  document.getElementById("submitText").textContent = "BUSCANDO TU SONIDO…";
  resultsGrid.innerHTML = "";
  showResultsIntro(title, detail);
  showStatus("Conectando con el catálogo musical…");
  try {
    let tracks = await searchItunes(query);
    if (!tracks.length && currentMode === "name") {
      // Si el nombre no coincide con canciones del catálogo, lo convertimos
      // en una semilla reproducible para elegir un artista y traer canciones reales.
      const fallback = artistForName(query);
      showStatus(`No encontramos coincidencias directas para “${query}”. Estamos creando una selección inspirada en tu nombre…`);
      tracks = await searchItunes(fallback);
      if (tracks.length) {
        detail = `No hubo coincidencias exactas para tu nombre. Su energía sonora nos llevó a ${fallback}; estas canciones vienen del catálogo musical real.`;
        resultSummary.innerHTML = `<strong>${escapeHTML(title)}</strong><br>${escapeHTML(detail)}`;
      }
    }
    if (!tracks.length) {
      showStatus("No encontramos resultados para esta búsqueda. Prueba con otro nombre o vuelve a intentarlo.", "empty");
      return;
    }
    hideStatus();
    renderTracks(tracks);
  } catch (error) {
    console.error("SONARIA API error:", error);
    showStatus("No pudimos conectar con el catálogo musical. Revisa tu conexión e inténtalo de nuevo. Detalle: " + error.message, "error");
  } finally {
    submitButton.disabled = false;
    const labels = { date: "REVELAR MI SONIDO", sign: "ENCONTRAR MI FRECUENCIA", name: "BUSCAR MI ROLA" };
    document.getElementById("submitText").textContent = labels[currentMode];
  }
});
function artistForName(name) {
  const artists = [
    "Dua Lipa", "Harry Styles", "Billie Eilish", "The Weeknd",
    "Taylor Swift", "SZA", "Lana Del Rey", "Beyoncé",
    "Miley Cyrus", "Bruno Mars", "Ariana Grande", "Coldplay"
  ];
  const normalized = name.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  let hash = 0;
  for (const character of normalized) hash = (hash * 31 + character.charCodeAt(0)) >>> 0;
  return artists[hash % artists.length];
}
function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  window.setTimeout(() => toast.classList.remove("show"), 2600);
}
const menuToggle = document.getElementById("menuToggle");
menuToggle.addEventListener("click", () => {
  const nav = document.querySelector(".main-nav");
  const open = nav.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(open));
});
document.querySelectorAll(".main-nav a").forEach(link => link.addEventListener("click", () => {
  document.querySelector(".main-nav").classList.remove("open");
  menuToggle.setAttribute("aria-expanded", "false");
}));
