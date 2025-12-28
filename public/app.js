const form = document.getElementById("form");
const cityInput = document.getElementById("city");
const errorBox = document.getElementById("error");

const weatherWrap = document.getElementById("weather");
const extrasWrap = document.getElementById("extras");

const tempEl = document.getElementById("temp");
const feelsEl = document.getElementById("feels");
const descEl = document.getElementById("desc");
const coordsEl = document.getElementById("coords");
const windEl = document.getElementById("wind");
const countryEl = document.getElementById("country");
const rainEl = document.getElementById("rain");

const newsList = document.getElementById("news");

const amountEl = document.getElementById("amount");
const toEl = document.getElementById("to");
const convertBtn = document.getElementById("convert");
const convResult = document.getElementById("convResult");
const convHint = document.getElementById("convHint");

let lastCountryCode = null;
let lastCity = null;

function showError(msg) {
  errorBox.textContent = msg;
  errorBox.classList.remove("hidden");
}

function clearError() {
  errorBox.textContent = "";
  errorBox.classList.add("hidden");
}

async function getJson(url) {
  const res = await fetch(url);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
  return data;
}

function setWeatherUI(w) {
  tempEl.textContent = `${w.temperature} °C`;
  feelsEl.textContent = `${w.feelsLike} °C`;
  descEl.textContent = w.description || "-";
  coordsEl.textContent = `${w.coordinates.lat}, ${w.coordinates.lon}`;
  windEl.textContent = `${w.windSpeed} m/s`;
  countryEl.textContent = w.countryCode || "-";
  rainEl.textContent = `${w.rainLast3h} mm`;
}

function setNewsUI(items) {
  newsList.innerHTML = "";
  if (!items.length) {
    const li = document.createElement("li");
    li.textContent = "No news found";
    newsList.appendChild(li);
    return;
  }
  for (const it of items) {
    const li = document.createElement("li");
    const a = document.createElement("a");
    a.href = it.url;
    a.target = "_blank";
    a.rel = "noreferrer";
    a.textContent = it.title;
    const meta = document.createElement("div");
    meta.style.opacity = ".7";
    meta.style.fontSize = "12px";
    meta.textContent = `${it.source || "Source"} • ${new Date(
      it.publishedAt
    ).toLocaleString()}`;
    li.appendChild(a);
    li.appendChild(meta);
    newsList.appendChild(li);
  }
}

async function loadAll(city) {
  clearError();

  const w = await getJson(`/api/weather?city=${encodeURIComponent(city)}`);
  setWeatherUI(w);
  weatherWrap.classList.remove("hidden");

  lastCountryCode = w.countryCode || null;
  lastCity = city;

  const news = await getJson(`/api/news?country=${w.countryCode}`);
  console.log(news);
  setNewsUI(news.articles || []);

  extrasWrap.classList.remove("hidden");
  convResult.textContent = "";
  convHint.textContent = lastCountryCode
    ? `Based on countryCode: ${lastCountryCode}`
    : "No country code from weather";
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const city = cityInput.value.trim();
  if (!city) return showError("Enter a city name");
  try {
    await loadAll(city);
  } catch (err) {
    showError(String(err.message || err));
  }
});

convertBtn.addEventListener("click", async () => {
  clearError();
  if (!lastCountryCode)
    return showError("No country code to detect local currency");
  const amount = amountEl.value;
  const to = toEl.value;
  try {
    const data = await getJson(
      `/api/currency?countryCode=${encodeURIComponent(
        lastCountryCode
      )}&to=${encodeURIComponent(to)}&amount=${encodeURIComponent(amount)}`
    );
    convResult.textContent = `${data.amount} ${
      data.from
    } → ${data.converted.toFixed(2)} ${data.to}`;
    convHint.textContent = `Rate: ${data.rate}`;
  } catch (err) {
    showError(String(err.message || err));
  }
});
