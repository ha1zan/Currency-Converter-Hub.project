# Currency Converter Hub

Веб-конвертер валют на чистом HTML, CSS и JavaScript (без библиотек и фреймворков). Курсы берутся из бесплатного API [ExchangeRate-API](https://www.exchangerate-api.com/docs/free) (Open Access endpoint), ключ не нужен. Дизайн сделан по макету в Figma (версии для ПК/ноутбука и для телефона).

## Возможности

- Ввод суммы и выбор двух валют (около 160 валют, названия на русском)
- Кнопка «Рассчитать курс» (или Enter) — результат вида `100.00 USD = 92.40 EUR`
- Показ курса за 1 единицу и даты обновления
- Проверка ввода: сумма должна быть больше 0, валюты — разные
- Сообщения об ошибках, если API недоступен
- Кэш курсов в `localStorage` на 1 час (API обновляет данные раз в сутки и ограничивает частые запросы)
- Адаптивная вёрстка: версия для ПК/ноутбука и для телефона

## Используемое API

| Что | Значение |
|---|---|
| Адрес | `https://open.er-api.com/v6/latest/USD` |
| Метод | `GET` (через `fetch`) |
| Формат ответа | JSON: `result`, `base_code`, `time_last_update_utc`, `rates` |
| API-ключ | не нужен |
| Обновление курсов | раз в сутки |

Пример ответа (сокращённо):

```json
{
  "result": "success",
  "base_code": "USD",
  "time_last_update_utc": "Thu, 10 Dec 2026 00:02:31 +0000",
  "rates": { "USD": 1, "EUR": 0.924, "KGS": 87.45 }
}
```

Все курсы приходят относительно доллара, поэтому для любой пары считаем так:

```
курс = rates[в_валюту] / rates[из_валюты]
результат = сумма × курс
```

Условие использования API: нужна ссылка на источник. Она размещена внизу карточки: «Rates By Exchange Rate API».

## Структура проекта

```
├── index.html    # разметка
├── style.css     # стили (дизайн из Figma)
├── script.js     # работа с API и расчёт
├── favicon.svg   # иконка сайта и логотип
└── README.md
```

## Установка и запуск

Устанавливать ничего не нужно.

1. Скачайте или клонируйте репозиторий:
   ```bash
   git clone https://github.com/<ваш-логин>/<репозиторий>.git
   cd <репозиторий>
   ```
2. Откройте `index.html` в браузере.

Либо запустите локальный сервер:

```bash
python -m http.server 8000
```

и откройте http://localhost:8000

Нужен интернет: запросы к API и шрифты Google Fonts (Space Grotesk, Noto Sans).

## Публикация на GitHub Pages

Settings → Pages → Source: `Deploy from a branch` → Branch: `main`, папка `/ (root)` → Save. Файл должен называться именно `index.html` (без пробелов и скобок в имени).

## Технологии

HTML5, CSS3 (Flexbox, Grid), JavaScript (fetch, async/await, localStorage, Intl.DisplayNames).
