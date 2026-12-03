# Moscow-Defence-History-Project
Website for the history contest
https://gos-link.github.io/Moscow-Defence-History-Project/

## 📁 Структура репозитория

```text
.
├── .github/
│   └── workflows/
│       └── main.yml     # Автоматическая сборка и деплой (CI/CD)
├── src/
│   ├── index.html       # Главная страница сайта
│   ├── style.css        # Стили и оформление
│   └── script.js        # Интерактивность и логика
├── LICENSE              # Лицензия MIT
└── README.md            # Документация проекта
```

## ⚙️ Архитектура и процесс работы

```mermaid
flowchart LR
    subgraph SRC ["📂 src/ (Исходный код)"]
        HTML[index.html]
        CSS[style.css]
        JS[script.js]
    end

    SRC -->|git push| Actions[⚙️ .github/workflows/main.yml]
    Actions -->|автодеплой| Site([🌐 Опубликованный сайт])
```


Это интерактивный исторический сайт об обороне Москвы в 1941-1942 годах во время Великой Отечественной Войны.

  Работу выполняли студенты 1ОИБТС-1326:
  --Ответственный за код сайта: Сергей Литвинов
  --Ответственный за дизайн сайта: Арнак Владислав
  --Ответственный за содержание сайта: Кучеренко Артем
