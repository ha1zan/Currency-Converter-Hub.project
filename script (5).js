// API: open.er-api.com (ключ не нужен). Курсы приходят относительно USD.
const API_URL = "https://open.er-api.com/v6/latest/USD";

// API обновляет курсы раз в сутки и ограничивает частые запросы,
// поэтому ответ хранится в localStorage один час
const CACHE_KEY = "rates-cache";
const CACHE_TIME = 60 * 60 * 1000;

// короткие русские названия популярных валют
const NAMES = {
  USD: "Доллар", EUR: "Евро", RUB: "Рубль", KGS: "Сом", KZT: "Тенге",
  GBP: "Фунт", CNY: "Юань", JPY: "Иена", TRY: "Лира", UZS: "Сум",
  CHF: "Франк", AED: "Дирхам", INR: "Рупия"
};

const form = document.getElementById("converter-form");
const amountInput = document.getElementById("amount");
const fromSelect = document.getElementById("from");
const toSelect = document.getElementById("to");
const resultEl = document.getElementById("result");
const rateInfoEl = document.getElementById("rate-info");
const errorEl = document.getElementById("error");

let ratesData = null; // последний полученный ответ API

function currencyName(code) {
  if (NAMES[code]) return NAMES[code];
  try {
    const name = new Intl.DisplayNames(["ru"], { type: "currency" }).of(code);
    if (name && name !== code) return name.charAt(0).toUpperCase() + name.slice(1);
  } catch (e) {
    // старый браузер — покажем просто код
  }
  return "";
}

function readCache() {
  try {
    return JSON.parse(localStorage.getItem(CACHE_KEY));
  } catch (e) {
    return null;
  }
}

// получаем курсы: из кэша или из API
async function getRates() {
  const saved = readCache();
  if (saved && Date.now() - saved.time < CACHE_TIME) return saved.data;

  try {
    const res = await fetch(API_URL);
    if (!res.ok) throw new Error("Ошибка сети");

    const data = await res.json();
    if (data.result !== "success") throw new Error("Ошибка API");

    try {
      localStorage.setItem(CACHE_KEY, JSON.stringify({ time: Date.now(), data: data }));
    } catch (e) {
      // кэш не сохранился — не страшно
    }
    return data;
  } catch (err) {
    if (saved) return saved.data; // нет сети — берём старые курсы
    throw err;
  }
}

function fillSelect(select, codes, defaultCode) {
  select.innerHTML = "";
  for (const code of codes) {
    const name = currencyName(code);
    const opt = document.createElement("option");
    opt.value = code;
    opt.textContent = name ? code + " — " + name : code;
    if (code === defaultCode) opt.selected = true;
    select.appendChild(opt);
  }
}

async function loadCurrencies() {
  try {
    clearError();
    ratesData = await getRates();

    const codes = Object.keys(ratesData.rates).sort();
    fillSelect(fromSelect, codes, "USD");
    fillSelect(toSelect, codes, "EUR");

    calculate(); // сразу показываем результат для 100 USD
  } catch (e) {
    resultEl.textContent = "—";
    showError("Не удалось загрузить курсы валют.");
    console.error(e);
  }
}

// --- Конвертация ---
async function calculate() {
  clearError();

  const amount = parseFloat(amountInput.value);
  const from = fromSelect.value;
  const to = toSelect.value;

  if (!amount || amount <= 0) {
    showError("Введите сумму больше 0");
    return;
  }
  if (from === to) {
    showError("Выберите разные валюты");
    return;
  }

  try {
    if (!ratesData) ratesData = await getRates();

    const rates = ratesData.rates;
    if (!rates[from] || !rates[to]) throw new Error("Неизвестная валюта");

    // сначала переводим в USD, потом в нужную валюту
    const rate = rates[to] / rates[from];
    const result = amount * rate;

    resultEl.textContent = amount.toFixed(2) + " " + from + " = " + result.toFixed(2) + " " + to;

    const date = new Date(ratesData.time_last_update_utc).toLocaleDateString("ru-RU", {
      day: "numeric",
      month: "long"
    });
    rateInfoEl.textContent = "Курс: 1 " + from + " = " + rate.toFixed(4) + " " + to + " · обновлено " + date;
  } catch (err) {
    showError("Ошибка при загрузке курса");
    console.error(err);
  }
}

form.addEventListener("submit", function (e) {
  e.preventDefault();
  calculate();
});

function showError(msg) {
  rateInfoEl.textContent = "";
  errorEl.textContent = msg;
  errorEl.classList.remove("hidden");
}

function clearError() {
  errorEl.classList.add("hidden");
  errorEl.textContent = "";
}

loadCurrencies();
