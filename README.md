# Оборона Москвы (1941–1942)

[![GitHub Pages](https://img.shields.io/badge/GitHub%20Pages-222?logo=githubpages&logoColor=fff&style=flat)](https://github.com)
[![License](https://img.shields.io/badge/license-MIT-blue)](LICENSE)
[![HTML5](https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=fff&style=flat)](scr/index.html)
[![CSS3](https://img.shields.io/badge/CSS-639?logo=css&logoColor=fff&style=flat)](scr/style.css)
[![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=000&style=flat)](scr/script.js)

Интерактивный исторический веб-проект, посвящённый **Битве за Москву (30.09.1941 – 20.04.1942)** во время Великой Отечественной войны. Работа подготовлена для конкурса **«Страницы народного подвига. Битва за Москву»** (КИПФИН).

**Ссылка на сайт:** [[gos-link.github.io/Moscow-Defence-History-Project](https://img.shields.io/website?url=http%3A//www.website.com/path/to/page.html)](https://gos-link.github.io/Moscow-Defence-History-Project/)

---

## О проекте и разделы сайта

Проект рассказывает о том, как армия, народное ополчение, партизаны и жители столицы остановили наступление врага под Москвой:

1. **Хронология** — интерактивная лента ключевых событий осени–зимы 1941 года («Девять дней битвы»).
2. **Ополчение и дивизии** — история московских добровольцев и сибирских резервов (включая 316-ю стрелковую дивизию генерала И. В. Панфилова).
3. **Рубежи и карта** — интерактивная оперативная схема Битвы за Москву с линиями фронтов, направлениями ударов и местами подвигов.
4. **Партизаны** — борьба диверсионных отрядов в тылу врага в Подмосковье и подвиг Зои Космодемьянской.
5. **Архив** — полезные ресурсы для поиска информации о родственниках (ОБД «Мемориал», «Подвиг народа», ЦАМО) и семейные истории.

---

## Архитектура репозитория

```text
Moscow-Defence-History-Project/
├── .github/
│   └── workflows/
│       └── main.yml     # Автоматическая сборка и деплой на GitHub Pages
├── src/
│   ├── index.html       # Структура и контент веб-страницы
│   ├── style.css        # Стилизация, адаптивная вёрстка и визуальное оформление
│   └── script.js        # Интерактивная карта, раскрытие хронологии и логика
├── LICENSE              # Лицензия MIT
└── README.md            # Документация проекта
```

---

## Схема работы и деплоя

```mermaid
flowchart LR
    subgraph SRC ["src/ (Исходный код)"]
        HTML[index.html]
        CSS[style.css]
        JS[script.js]
    end

    SRC -->|git push| Actions[.github/workflows/main.yml]
    Actions -->|автодеплой| Site([GitHub Pages])
```

---

## Команда проекта

Работу выполнили студенты группы **1ОИБТС-1326** (КИПФИН):

| Участник | Роль в проекте |
| :--- | :--- |
| **Сергей Литвинов** | Разработка и код сайта (`HTML`, `CSS`, `JS`) |
| **Владислав Арнак** | Дизайн и визуальное оформление |
| **Артём Кучеренко** | Историческое содержание и подбор материалов |

* **Руководитель проекта:** Мамцев Герман Эдуардович

---

## Лицензия

Проект распространяется под лицензией **MIT**. Подробности смотрите в файле [LICENSE](LICENSE).
