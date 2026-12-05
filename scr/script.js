var COMMONS = "https://commons.wikimedia.org/wiki/Special:FilePath/";
var FINDER = /[?&]clip(&|=|$)/.test(location.search);
var RAZGROM = "Разгром немецких войск под Москвой (1942) документальный фильм.webm";

var FILMS = {
    parade: {
        title: "«Разгром немецких войск под Москвой» (1942)",
        text: "Сцена: парад на Красной площади 7 ноября 1941 года.",
        q: "Разгром немецких войск под Москвой 1942 документальный фильм",
        clip: { commons: RAZGROM, start: 900, end: 1380 }
    },
    militia: {
        title: "«Разгром немецких войск под Москвой» (1942)",
        text: "Сцена: запись москвичей в народное ополчение.",
        q: "Разгром немецких войск под Москвой 1942 документальный фильм",
        clip: { commons: RAZGROM, start: 330, end: 450 }
    },
    battle: {
        title: "«Битва за Москву» (1985, реж. Ю. Озеров)",
        text: "Эпизод: парад на Красной площади 7 ноября 1941 года.",
        q: "Битва за Москву 1985 Озеров фильм"
    },
    zhivye: {
        title: "«Живые и мёртвые» (1964, реж. А. Столпер)",
        text: "Эпизод: сцены отступления и выхода из окружения летом–осенью 1941 года. Фильм не только про ополчение, но передаёт обстановку, в которой оно шло в бой.",
        q: "Живые и мёртвые 1964 Столпер фильм"
    },
    podolsk: {
        title: "«Подольские курсанты» (2020, реж. В. Шмелёв)",
        text: "Эпизод: бой курсантов на Ильинском рубеже.",
        q: "Подольские курсанты 2020 фильм"
    },
    panfilov: {
        title: "«28 панфиловцев» (2016)",
        text: "Эпизод: бой у разъезда Дубосеково 16 ноября 1941 года.",
        q: "28 панфиловцев 2016 фильм",
        note: "Справка: историки спорят о деталях подвига (число бойцов, подробности боя). Фильм — художественная версия событий."
    },
    zoya: {
        title: "«Зоя» (1944, реж. Л. Арнштам)",
        text: "Фрагмент фильма о Зое Космодемьянской.",
        q: "Зоя 1944 Арнштам фильм",
        clip: { commons: "1944._Зоя.webm", start: 720, end: 2100 }
    }
};

function tc(s) {
    var m = Math.floor(s / 60);
    var x = Math.floor(s % 60);
    return m + ":" + (x < 10 ? "0" : "") + x;
}

function btn(label, cls, fn) {
    var b = document.createElement("button");
    b.type = "button";
    b.className = cls;
    b.textContent = label;
    b.onclick = fn;
    return b;
}

function videoEl(c) {
    var v = document.createElement("video");
    v.preload = "auto";
    v.setAttribute("playsinline", "");
    var url = COMMONS + encodeURIComponent(c.commons) +
        (c.start ? "#t=" + c.start : "");


    function load() {
        if (!v.getAttribute("src")) {
            v.src = url;
        }
    }
    v._load = load;

    if ("IntersectionObserver" in window) {
        var io = new IntersectionObserver(function (e) {
            if (e[0].isIntersecting) {
                load();
                io.disconnect();
            }
        }, { rootMargin: "200px" });
        io.observe(v);
    } else {
        load();
    }
    return v;
}

function playerEl(c) {
    var wrap = document.createElement("div");
    wrap.className = "clip tv";

    var v = videoEl(c);
    var whole = c.start === null || c.end === null;
    c = { commons: c.commons, start: whole ? 0 : c.start, end: whole ? 0 : c.end };
    var len = c.end - c.start;

    var bar = document.createElement("div");
    bar.className = "cbar";

    var seek = document.createElement("input");
    seek.type = "range";
    seek.min = 0;
    seek.max = len;
    seek.step = 0.1;
    seek.value = 0;
    seek.setAttribute("aria-label", "Перемотка фрагмента");

    var tm = document.createElement("span");
    tm.className = "tm";

    function show() {
        var t = Math.min(Math.max(v.currentTime - c.start, 0), len);
        seek.value = t;
        tm.textContent = tc(t) + " / " + tc(len);
    }

    function toggle() {
        v._load();
        if (v.paused) {
            if (v.currentTime < c.start || v.currentTime >= c.end) {
                v.currentTime = c.start;
            }
            var p = v.play();
            if (p && p.catch) {
                p.catch(function () {});
            }
        } else {
            v.pause();
        }
    }

    var box = document.createElement("div");
    box.className = "vbox";
    var spin = document.createElement("div");
    spin.className = "spin";
    spin.setAttribute("role", "status");
    spin.setAttribute("aria-label", "Загрузка");
    var buf = document.createElement("div");
    buf.className = "buf";
    var err = document.createElement("div");
    err.className = "verr";
    err.textContent = "Не удалось загрузить видео. Проверьте интернет и нажмите ▶ ещё раз.";

    function busy(on) {
        spin.classList.toggle("on", on);
    }

    function showBuf() {
        var b = v.buffered;
        var t = v.currentTime;
        for (var i = 0; i < b.length; i++) {
            if (t >= b.start(i) - 0.5 && t <= b.end(i) + 0.5) {
                var e = Math.min(b.end(i), c.end || b.end(i));
                var p = len > 0 ? (e - c.start) / len * 100 : 0;
                buf.style.width = Math.max(0, Math.min(100, p)) + "%";
                return;
            }
        }
    }

    ["loadstart", "waiting", "seeking", "stalled"].forEach(function (n) {
        v.addEventListener(n, function () {
            if (v.getAttribute("src") && v.readyState < 3) {
                busy(true);
            }
        });
    });
    ["canplay", "playing", "seeked", "loadeddata"].forEach(function (n) {
        v.addEventListener(n, function () {
            if (v.readyState >= 3) {
                busy(false);
            }
        });
    });
    v.addEventListener("pause", function () {
        if (v.readyState >= 3) {
            busy(false);
        }
    });
    v.addEventListener("progress", showBuf);
    v.addEventListener("error", function () {
        busy(false);
        err.classList.add("on");
    });

    var pb = btn("", "pb kn kb big", function () {
        err.classList.remove("on");
        toggle();
        if (!v.paused || v.getAttribute("src")) {
            if (v.readyState < 3) {
                busy(true);
            }
        }
    });
    pb.setAttribute("aria-label", "Воспроизвести / пауза");

    var mb = btn("", "mb kn kb", function () {
        v.muted = !v.muted;
        mb.classList.toggle("off", v.muted);
    });
    mb.setAttribute("aria-label", "Звук");

    v.addEventListener("loadedmetadata", function () {
        if (whole && isFinite(v.duration)) {
            c.end = v.duration;
            len = c.end - c.start;
            seek.max = len;
        }
        v.currentTime = c.start;
        show();
    });
    v.addEventListener("timeupdate", function () {
        if (c.end > 0 && v.currentTime >= c.end) {
            v.pause();
            v.currentTime = c.start;
        }
        show();
    });
    v.addEventListener("play", function () {
        pb.classList.add("on");
        wrap.classList.add("on");
    });
    v.addEventListener("pause", function () {
        pb.classList.remove("on");
        wrap.classList.remove("on");
    });
    v.addEventListener("click", toggle);
    seek.addEventListener("input", function () {
        v.currentTime = c.start + Number(seek.value);
    });

    bar.appendChild(pb);
    bar.appendChild(seek);
    bar.appendChild(tm);
    bar.appendChild(mb);

    if (wrap.requestFullscreen || wrap.webkitRequestFullscreen) {
        bar.appendChild(btn("", "fs kn kb", function () {
            (wrap.requestFullscreen || wrap.webkitRequestFullscreen).call(wrap);
        }));
    }

    box.appendChild(v);
    box.appendChild(buf);
    box.appendChild(spin);
    box.appendChild(err);
    var body = document.createElement("div");
    body.className = "tvb";
    var bez = document.createElement("div");
    bez.className = "bez";
    bez.appendChild(box);
    body.appendChild(bez);
    body.appendChild(bar);
    wrap.appendChild(body);
    show();

    wrap._reset = function () {
        v.pause();
    };

    return wrap;
}


function finderEl(c) {
    var wrap = document.createElement("div");
    wrap.className = "clip";

    var v = videoEl(c);
    v.controls = true;

    var t = { start: null, end: null };
    var out = document.createElement("p");
    out.className = "fn";

    function upd() {
        out.textContent = "start: " + (t.start === null ? "?" : t.start) +
            ", end: " + (t.end === null ? "?" : t.end);
    }

    function mark(key) {
        return function () {
            t[key] = Math.round(v.currentTime);
            upd();
        };
    }

    upd();
    wrap.appendChild(v);
    wrap.appendChild(btn("Начало = эта секунда", "play", mark("start")));
    wrap.appendChild(btn("Конец = эта секунда", "play", mark("end")));
    wrap.appendChild(out);
    return wrap;
}

function ytEl(c) {
    var wrap = document.createElement("div");
    wrap.className = "clip";
    wrap.appendChild(btn("▶ Смотреть фрагмент " + tc(c.start) + "–" + tc(c.end), "play", function () {
        var fr = document.createElement("iframe");
        fr.src = "https://www.youtube-nocookie.com/embed/" + c.yt +
            "?start=" + c.start + "&end=" + c.end + "&autoplay=1&rel=0";
        fr.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
        fr.allowFullscreen = true;
        fr.title = "Фрагмент фильма";
        wrap.textContent = "";
        wrap.appendChild(fr);
    }));
    wrap._reset = function () {
        wrap.replaceWith(ytEl(c));
    };
    return wrap;
}

function resetFilm(root) {
    [].forEach.call(root.querySelectorAll(".clip"), function (c) {
        if (c._reset) {
            c._reset();
        }
    });
}

function filmEl(f) {
    var box = document.createElement("div");
    box.className = "film";

    var tag = document.createElement("span");
    tag.className = "tag";
    tag.textContent = "В кино";

    var title = document.createElement("h4");
    title.textContent = f.title;

    var text = document.createElement("p");
    text.textContent = f.text;

    box.appendChild(tag);
    box.appendChild(title);
    box.appendChild(text);

    var c = f.clip;
    var ready = c && c.start !== null && c.end !== null;

    if (c && c.yt && ready) {
        box.appendChild(ytEl(c));
    } else if (c && c.commons && FINDER && !ready) {
        box.appendChild(finderEl(c));
    } else if (c && c.commons) {
        box.appendChild(playerEl(c));
    }

    if (ready) {
        var cap = document.createElement("p");
        cap.className = "fn";
        cap.textContent = "Фрагмент " + tc(c.start) + "–" + tc(c.end) +
            ". Источник: " + (c.yt ? "YouTube" : "Wikimedia Commons") + ".";
        box.appendChild(cap);
    }

    if (f.note) {
        var note = document.createElement("p");
        note.className = "fn";
        note.textContent = f.note;
        box.appendChild(note);
    }

    if (!c) {
        var cr = document.createElement("p");
        cr.className = "cr";
        var strong = document.createElement("strong");
        strong.textContent = "Фильм охраняется авторским правом.";
        cr.appendChild(strong);
        cr.appendChild(document.createTextNode(" Видео здесь не показано, смотрите фильм в легальных источниках."));
        box.appendChild(cr);
    }

    var link = document.createElement("a");
    link.target = "_blank";
    link.rel = "noopener";

    if (c && c.commons) {
        link.href = "https://commons.wikimedia.org/wiki/File:" + encodeURIComponent(c.commons);
        link.textContent = "Фильм целиком";
    } else if (c && c.yt) {
        link.href = "https://www.youtube.com/watch?v=" + c.yt + "&t=" + c.start;
        link.textContent = "Фильм целиком";
    } else {
        link.href = "https://www.youtube.com/results?search_query=" + encodeURIComponent(f.q);
        link.textContent = "Найти фильм";
    }
    box.appendChild(link);

    return box;
}

// ---------- Иллюстрации (кладите файлы в assets/images/) ----------
var PH = {
    typhoon:  { src: "assets/images/typhoon.jpg",  cap: "Немецкая колонна на дороге к Вязьме, октябрь 1941.", need: "Архивное фото: наступление вермахта (операция «Тайфун»), октябрь 1941" },
    zhukov:   { src: "assets/images/zhukov.jpg",   cap: "Г. К. Жуков, командующий Западным фронтом.", need: "Портрет Г. К. Жукова, осень 1941" },
    siege:    { src: "assets/images/siege.jpg",    cap: "Москва осенью 1941: баррикады и противотанковые ежи.", need: "Москва, осадное положение: ежи, баррикады, патруль" },
    tula:     { src: "assets/images/tula.jpg",     cap: "Оборона Тулы: рабочий отряд и орудия на окраине.", need: "Оборона Тулы, октябрь–ноябрь 1941" },
    parade:   { src: "assets/images/parade.jpg",   cap: "Парад на Красной площади, 7 ноября 1941 года.", need: "Парад 7 ноября 1941 на Красной площади" },
    dubosekovo:{ src: "assets/images/dubosekovo.jpg", cap: "Волоколамское направление, ноябрь 1941.", need: "Бои на Волоколамском шоссе / 316-я дивизия Панфилова" },
    counter:  { src: "assets/images/counter.jpg",  cap: "Контрнаступление под Москвой, декабрь 1941.", need: "Лыжники и пехота в контрнаступлении, декабрь 1941" },
    klin:     { src: "assets/images/klin.jpg",     cap: "Освобождённый Клин, декабрь 1941.", need: "Освобождение Клина или Истры, разрушенный город" },
    spring:   { src: "assets/images/spring.jpg",   cap: "Освобождённая территория Подмосковья, зима 1942.", need: "Подмосковье, январь–апрель 1942: трофеи, освобождённые деревни" },
    militia:  { src: "assets/images/militia.jpg",  cap: "Запись в народное ополчение, лето 1941.", need: "Очередь добровольцев в ополчение, Москва, июль 1941" },
    zoya:     { src: "assets/images/zoya.jpg",     cap: "Зоя Космодемьянская (1923–1941).", need: "Портрет Зои Космодемьянской" }
};

var phN = 0;

function photoEl(key) {
    var p = PH[key];
    var fig = document.createElement("figure");
    fig.className = "ph " + (phN++ % 2 ? "r2" : "r1");

    var pw = document.createElement("div");
    pw.className = "pw";
    pw.setAttribute("data-need", "Здесь будет фото:\n" + p.need);

    var img = document.createElement("img");
    img.alt = p.cap;
    img.loading = "lazy";
    img.decoding = "async";
    img.onerror = function () {
        fig.classList.add("miss");
    };
    img.src = p.src;

    var cap = document.createElement("figcaption");
    cap.textContent = p.cap;

    pw.appendChild(img);
    fig.appendChild(pw);
    fig.appendChild(cap);
    return fig;
}

var SECS = [
    ["home", "Главная"],
    ["timeline", "Хронология"],
    ["militia", "Ополчение"],
    ["lines", "Карта"],
    ["partisans", "Партизаны"],
    ["archive", "Архив"]
];

var EV = [
    ["30 сентября – 2 октября 1941", "Начало наступления на Москву", "Группа армий «Центр» начала операцию «Тайфун». В первые недели были окружены советские войска под Вязьмой и Брянском."],
    ["10 октября", "Жуков во главе Западного фронта", "Командующим фронтом назначен Г. К. Жуков. Оборона строилась на Можайской линии."],
    ["19 октября", "Осадное положение в Москве", "Государственный комитет обороны ввёл в городе осадное положение: комендантский час, строгий порядок."],
    ["24 октября", "Начало обороны Тулы", "Тула удерживалась до начала декабря и не дала врагу обойти Москву с юга. В 1976 году городу присвоено звание «Город-герой»."],
    ["7 ноября", "Парад на Красной площади", "Войска прошли по площади и сразу уходили на фронт.", [FILMS.parade, FILMS.battle]],
    ["15–16 ноября", "Второй этап наступления врага", "Бои на Волоколамском и Клинском направлениях, в районе Дубосеково."],
    ["5–6 декабря", "Контрнаступление", "Войска Калининского и Западного фронтов перешли в контрнаступление и отбросили врага от столицы."],
    ["11–15 декабря", "Освобождены Истра и Клин", "Враг отступал, разрушая города и сёла."],
    ["Январь – апрель 1942", "Завершение Битвы за Москву", "Бои продолжались до 20 апреля 1942 года. Угроза Москве была ликвидирована."]
];

var PL = [
    ["Москва", 272, 146, 9, 4, "start", "city", "Москва", "Столица. Осадное положение, зона обороны вокруг города, парад 7 ноября. Отсюда на фронт уходили ополченцы и резервы."],
    ["Клин", 229, 112, -7, 4, "end", "city", "Клин", "Северо-западное направление. В ноябре здесь шли тяжёлые бои, город был оккупирован, а 15 декабря 1941 года освобождён."],
    ["Калинин", 215, 80, -6, -6, "end", "city", "Калинин (Тверь)", "В 1931–1990 годах Тверь называлась Калинин. Город был оставлен врагу в середине октября 1941 года, освобождён 16 декабря. Здесь действовал Калининский фронт."],
    ["Можайск", 150, 142, -7, 4, "end", "city", "Можайск", "Центр Можайской линии обороны. Город оказался в руках врага в октябре, освобождён в январе 1942 года."],
    ["Тула", 290, 288, 8, 4, "start", "city", "Тула", "Оборона города с 24 октября по 5 декабря 1941 года сорвала планы врага обойти Москву с юга."],
    ["Дубосеково", 176, 126, -8, 4, "end", "red", "Дубосеково", "Разъезд Дубосеково, 16 ноября 1941 года. Бои 316-й стрелковой дивизии генерала Панфилова на Волоколамском направлении.", FILMS.panfilov],
    ["Петрищево", 222, 190, 8, 4, "start", "red", "Петрищево", "Деревня Петрищево. Здесь 29 ноября 1941 года была казнена Зоя Космодемьянская, участница диверсионной группы."],
    ["Ильинский рубеж", 232, 220, 8, 4, "start", "red", "Ильинский рубеж", "Подольские курсанты 5–16 октября 1941 года удерживали Ильинские рубежи на Варшавском шоссе и выиграли время для подготовки обороны Москвы.", FILMS.podolsk],
    ["Десант Старчака", 172, 228, -8, 4, "end", "red", "Десант Старчака", "Воздушные десантники майора Старчака в октябре 1941 года вступили в бой с наступающими частями врага."],
    ["Мценск", 268, 368, 8, 4, "start", "red", "Мценск", "Под Мценском 4–11 октября 1941 года 4-я танковая бригада Катукова остановила наступление немецких танков."],
    ["Андреаполь", 82, 70, 0, -8, "middle", "plain"],
    ["Ржев", 148, 92, -7, 4, "end", "plain"],
    ["Владимир", 388, 124, 0, -8, "middle", "plain"],
    ["Вязьма", 103, 188, -7, 4, "end", "plain"],
    ["Смоленск", 42, 226, 0, -8, "middle", "plain"],
    ["Рославль", 62, 286, -7, 4, "end", "plain"],
    ["Калуга", 215, 248, 8, 4, "start", "plain"],
    ["Рязань", 372, 208, 0, 14, "middle", "plain"],
    ["Брянск", 128, 342, -7, 4, "end", "plain"],
    ["Орёл", 205, 388, -7, 4, "end", "plain"],
    ["Унеча", 55, 408, 8, 4, "start", "plain"],
    ["Курск", 215, 452, 8, 4, "start", "plain"],
    ["Елец", 298, 418, 8, 4, "start", "plain"],
    ["Шостка", 68, 458, 8, 4, "start", "plain"],
    ["Воронеж", 330, 482, 0, -8, "middle", "plain"]
];

var LV2 = { "Клин": 1, "Можайск": 1, "Ржев": 1, "Вязьма": 1, "Мценск": 1, "Калуга": 1, "Рязань": 1, "Владимир": 1, "Курск": 1, "Воронеж": 1 };
var LV3 = { "Дубосеково": 1, "Петрищево": 1, "Десант Старчака": 1, "Ильинский рубеж": 1, "Андреаполь": 1, "Рославль": 1, "Унеча": 1, "Шостка": 1, "Елец": 1 };

var B = ["#8fb4e0", "#3a5f9c"];
var R = ["#B22222", "#7a1414"];

var AR = [
    [48, 238, 148, 152, 12].concat(B),
    [60, 306, 196, 252, 11].concat(B),
    [50, 176, 92, 104, 9].concat(B),
    [88, 458, 118, 356, 13].concat(B),
    [112, 438, 196, 398, 11].concat(B),
    [212, 382, 282, 300, 11].concat(B),
    [232, 408, 264, 392, 8].concat(B),
    [158, 108, 206, 84, 8].concat(B),
    [155, 48, 172, 72, 10].concat(R),
    [272, 108, 242, 120, 10].concat(R),
    [306, 198, 264, 196, 10].concat(R),
    [310, 240, 270, 262, 10].concat(R),
    [246, 300, 256, 334, 8].concat(R),
    [96, 125, 62, 138, 9].concat(R),
    [92, 225, 58, 214, 9].concat(R)
];

var NS = "http://www.w3.org/2000/svg";

function mk(tag, attrs) {
    var el = document.createElementNS(NS, tag);
    for (var key in attrs) {
        el.setAttribute(key, attrs[key]);
    }
    return el;
}

var menu = document.getElementById("menu");
var bg = document.getElementById("bg");

function toggleMenu(open) {
    menu.classList.toggle("on", open);
    bg.setAttribute("aria-expanded", open);
    document.body.style.overflow = open ? "hidden" : "";
    (open ? document.getElementById("x") : bg).focus();
}

document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && menu.classList.contains("on")) {
        toggleMenu(false);
    }
});

bg.onclick = function () {
    toggleMenu(true);
};

document.getElementById("x").onclick = function () {
    toggleMenu(false);
};

SECS.forEach(function (s) {
    var button = document.createElement("button");
    button.textContent = s[1];
    button.dataset.id = s[0];
    button.onclick = function () {
        location.hash = s[0];
        toggleMenu(false);
    };
    menu.appendChild(button);
});

function go(id) {
    var known = SECS.some(function (s) {
        return s[0] === id;
    });
    if (!known) {
        id = "home";
    }
    SECS.forEach(function (s) {
        document.getElementById(s[0]).classList.toggle("on", s[0] === id);
    });
    [].forEach.call(menu.querySelectorAll("[data-id]"), function (button) {
        button.classList.toggle("cur", button.dataset.id === id);
    });
    window.scrollTo(0, 0);
}

var tl = document.getElementById("tl");

var EVPH = ["typhoon", "zhukov", "siege", "tula", "parade", "dubosekovo", "counter", "klin", "spring"];

EV.forEach(function (e, n) {
    var li = document.createElement("li");
    li.innerHTML = '<button aria-expanded="false"><span class="tag"></span><span class="t"></span><span class="x"></span></button>';
    li.querySelector(".tag").textContent = e[0];
    li.querySelector(".t").textContent = e[1];
    li.querySelector(".x").textContent = e[2];
    li.querySelector("button").onclick = function () {
        var opened = li.classList.toggle("open");
        this.setAttribute("aria-expanded", opened);
        if (!opened) {
            resetFilm(li);
        }
    };
    li.appendChild(photoEl(EVPH[n]));
    if (e[3]) {
        [].concat(e[3]).forEach(function (f) {
            li.appendChild(filmEl(f));
        });
    }
    tl.appendChild(li);
});

var arrows = document.getElementById("ar");

AR.forEach(function (a) {
    var dx = a[2] - a[0];
    var dy = a[3] - a[1];
    var len = Math.hypot(dx, dy);
    var ux = dx / len;
    var uy = dy / len;
    var nx = -uy;
    var ny = ux;
    var w = a[4] * 1.15;
    var headLen = w * 1.7;
    var headW = w * 1.05;
    var bx = a[2] - ux * headLen;
    var by = a[3] - uy * headLen;

    var points = [
        [a[0] + nx * w / 2, a[1] + ny * w / 2],
        [bx + nx * w / 2, by + ny * w / 2],
        [bx + nx * headW, by + ny * headW],
        [a[2], a[3]],
        [bx - nx * headW, by - ny * headW],
        [bx - nx * w / 2, by - ny * w / 2],
        [a[0] - nx * w / 2, a[1] - ny * w / 2]
    ];

    arrows.appendChild(mk("polygon", {
        points: points.map(function (q) {
            return q[0].toFixed(1) + "," + q[1].toFixed(1);
        }).join(" "),
        fill: a[5],
        stroke: a[6],
        "stroke-width": 1.8,
        "stroke-linejoin": "round",
        "fill-opacity": .55
    }));
    // Упрощённая версия для приближения: тонкий путь движения с малой стрелкой
    var bend = len * 0.08;
    var mxp = (a[0] + a[2]) / 2 + nx * bend;
    var myp = (a[1] + a[3]) / 2 + ny * bend;
    var ang = Math.atan2(a[3] - myp, a[2] - mxp) * 180 / Math.PI;
    var isRed = a[6] === R[1];
    var mg = mk("g", { "class": "mvp" + (isRed ? " r" : "") });
    mg.appendChild(mk("path", {
        d: "M" + a[0] + " " + a[1] + "Q" + mxp.toFixed(1) + " " + myp.toFixed(1) + " " + a[2] + " " + a[3],
        stroke: a[6]
    }));
    var tail = mk("g", { transform: "translate(" + a[0] + " " + a[1] + ")" });
    var tc2 = mk("g", { "class": "cs" });
    tc2.appendChild(mk("circle", { r: 2.4, fill: a[5], stroke: a[6], "stroke-width": 1 }));
    tail.appendChild(tc2);
    var head = mk("g", { transform: "translate(" + a[2] + " " + a[3] + ") rotate(" + ang.toFixed(1) + ")" });
    var hc = mk("g", { "class": "cs" });
    hc.appendChild(mk("polygon", { "class": "hd", points: "0,0 -9,-4.5 -9,4.5", fill: a[6], stroke: a[6] }));
    head.appendChild(hc);
    mg.appendChild(tail);
    mg.appendChild(head);
    document.getElementById("mv").appendChild(mg);
});

// ---------- Линии фронта и дивизии (в стиле штабной карты) ----------
var FR = [
    "M236 46C150 38 80 40 66 70C50 110 70 150 60 200C50 250 70 300 100 330C90 380 100 420 120 470",
    "M248 56C268 76 255 100 262 125C268 150 252 175 258 205C262 235 250 255 268 275C285 262 305 262 300 285C295 310 262 330 255 350C248 375 262 395 255 420"
];

var CENTER = [272, 200];

function sampleFront(d) {
    var n = d.match(/-?\d+\.?\d*/g).map(Number);
    var pts = [];
    var px = n[0];
    var py = n[1];
    for (var i = 2; i + 5 < n.length + 0; i += 6) {
        for (var t = 0; t <= 1.0001; t += 0.05) {
            var u = 1 - t;
            pts.push([
                u * u * u * px + 3 * u * u * t * n[i] + 3 * u * t * t * n[i + 2] + t * t * t * n[i + 4],
                u * u * u * py + 3 * u * u * t * n[i + 1] + 3 * u * t * t * n[i + 3] + t * t * t * n[i + 5]
            ]);
        }
        px = n[i + 4];
        py = n[i + 5];
    }
    var cum = [0];
    for (var k = 1; k < pts.length; k++) {
        cum.push(cum[k - 1] + Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]));
    }
    return function (f) {
        var L = f * cum[cum.length - 1];
        var k2 = 1;
        while (k2 < cum.length - 1 && cum[k2] < L) {
            k2++;
        }
        var a = pts[k2 - 1];
        var b = pts[k2];
        var seg = cum[k2] - cum[k2 - 1] || 1;
        var r = (L - cum[k2 - 1]) / seg;
        var dx = b[0] - a[0];
        var dy = b[1] - a[1];
        var m = Math.hypot(dx, dy) || 1;
        return { x: a[0] + dx * r, y: a[1] + dy * r, nx: -dy / m, ny: dx / m };
    };
}

var frg = document.getElementById("fr");

function fpath(d, cls, stroke, w, o) {
    return mk("path", {
        d: d, "class": cls, stroke: stroke,
        style: "--w:" + w + ";--o:" + o
    });
}

FR.forEach(function (d) {
    var g = mk("g", { "class": "fl" });
    // враг: основная линия + зубцы
    g.appendChild(fpath(d, "fe", "#27456f", 3.4, -6));
    g.appendChild(fpath(d, "tk", "#27456f", 10, -9));
    // наши: сплошная линия с пунктирной подсветкой
    g.appendChild(fpath(d, "us", "#B22222", 4, 6));
    g.appendChild(fpath(d, "hl", "#F4D9C8", 1, 6));
    frg.appendChild(g);
});

// [фронт, положение 0..1, сторона g|s, тип i|t|a]
var UNITS = [
    [0, .21, "g", "i"], [0, .45, "g", "t"], [0, .80, "g", "a"],
    [0, .33, "s", "i"], [0, .58, "s", "i"], [0, .93, "s", "a"],
    [1, .20, "g", "i"], [1, .50, "g", "t"], [1, .80, "g", "i"],
    [1, .12, "s", "a"], [1, .38, "s", "i"], [1, .66, "s", "t"], [1, .97, "s", "i"]
];

var fronts = FR.map(sampleFront);
var unitsG = document.getElementById("un");

UNITS.forEach(function (u) {
    var p = fronts[u[0]](u[1]);
    var nx = p.nx;
    var ny = p.ny;
    if ((p.x - CENTER[0]) * nx + (p.y - CENTER[1]) * ny < 0) {
        nx = -nx;
        ny = -ny;
    }
    var off = u[2] === "g" ? 21 : -17;
    var x = p.x + nx * off;
    var y = p.y + ny * off;
    var our = u[2] === "s";
    var g0 = mk("g", { transform: "translate(" + x.toFixed(1) + " " + y.toFixed(1) + ")" });
    var g = mk("g", { "class": "cs" });
    g0.appendChild(g);

    g.appendChild(mk("rect", {
        x: -9, y: -6, width: 18, height: 12,
        fill: our ? "#B22222" : "#4d6d9e",
        stroke: "#1E1E1E", "stroke-width": 1.3
    }));
    var ic = { stroke: "#fff", "stroke-width": 1.3, fill: "none" };
    if (u[3] === "i") {
        g.appendChild(mk("path", { d: "M-6 -3.5L6 3.5M6 -3.5L-6 3.5", stroke: "#fff", "stroke-width": 1.4 }));
    } else if (u[3] === "t") {
        g.appendChild(mk("ellipse", { cx: 0, cy: 0, rx: 5, ry: 2.8, stroke: ic.stroke, "stroke-width": 1.3, fill: "none" }));
    } else {
        g.appendChild(mk("circle", { cx: 0, cy: 0, r: 2.2, fill: "#fff" }));
    }
    unitsG.appendChild(g0);
});

var nodes = document.getElementById("nodes");
var chips = document.getElementById("chips");
var info = document.getElementById("info");
var SEL = [];

function pick(i, fromUi) {
    var p = PL[i];
    info.innerHTML = "";

    var tag = document.createElement("span");
    tag.className = "tag";
    tag.textContent = p[6] === "red" ? "Место подвига" : "Место на карте";

    var title = document.createElement("h3");
    title.textContent = p[7];

    var text = document.createElement("p");
    text.textContent = p[8];

    info.appendChild(tag);
    info.appendChild(title);
    info.appendChild(text);

    if (p[9]) {
        info.appendChild(filmEl(p[9]));
    }

    SEL.forEach(function (s) {
        var active = s.i === i;
        s.g.classList.toggle("sel", active);
        s.c.setAttribute("aria-pressed", active ? "true" : "false");
    });

    if (fromUi && window.mapFocus) {
        window.mapFocus(p[1], p[2], LV3[p[0]] ? 2.6 : (LV2[p[0]] ? 1.9 : 0));
    }
}

var STAR = "0,-11 2.9,-3.6 10.5,-3.4 4.5,1.4 6.5,8.8 0,4.5 -6.5,8.8 -4.5,1.4 -10.5,-3.4 -2.9,-3.6";
var FORT = {
    "Тула": 1, "Можайск": 1
};
var KEY = {
    "Калинин": 1, "Вязьма": 1, "Смоленск": 1, "Брянск": 1, "Орёл": 1
};

PL.forEach(function (p, i) {
    var g = mk("g", {
        "class": "n" + (LV3[p[0]] ? " lod lv3" : (LV2[p[0]] ? " lod lv2" : "")),
        transform: "translate(" + p[1] + " " + p[2] + ")"
    });
    var cs = mk("g", { "class": "cs" });
    g.appendChild(cs);
    var selectable = p[6] !== "plain";
    var isMoscow = i === 0;
    var isFort = FORT[p[0]];
    var isKey = KEY[p[0]];

    if (isMoscow) {
        cs.appendChild(mk("polygon", {
            "class": "mk", points: STAR, fill: "#9E2A2B", stroke: "#1E1E1E", "stroke-width": 1.6,
            transform: "scale(1.25)", "stroke-linejoin": "round"
        }));
    } else if (isFort) {
        cs.appendChild(mk("path", {
            "class": "mk", d: "M-7 7V-4H-4V-7H-1.5V-4H1.5V-7H4V-4H7V7Z", fill: "#4A5335", stroke: "#1E1E1E",
            "stroke-width": 1.6, "stroke-linejoin": "round", transform: "scale(1.1)"
        }));
    } else if (isKey) {
        cs.appendChild(mk("circle", { "class": "mk", cx: 0, cy: 0, r: 6.5, fill: "#fff", stroke: "#1E1E1E", "stroke-width": 2.4 }));
        cs.appendChild(mk("circle", { cx: 0, cy: 0, r: 2.4, fill: "#1E1E1E" }));
    } else {
        var small = p[6] === "red" ? 6 : (selectable ? 4 : 2.6);
        cs.appendChild(mk("circle", {
            cx: 0, cy: 0, r: small,
            fill: p[6] === "red" ? "#B22222" : "#fff",
            stroke: p[6] === "red" ? "#fff" : "#1E1E1E",
            "stroke-width": p[6] === "red" ? 2 : 1.6
        }));
    }

    var big = isMoscow || isFort || isKey;
    var label = mk("text", {
        x: p[3] * (big ? 1.5 : 1),
        y: p[4] + (big && p[4] < 0 ? -3 : 0),
        "text-anchor": p[5]
    });
    label.textContent = p[0];
    if (isMoscow) {
        label.setAttribute("style", "font-size:16px");
    } else if (isFort || isKey) {
        label.setAttribute("style", "font-size:13px;font-weight:700");
    }
    cs.appendChild(label);

    if (selectable) {
        g.setAttribute("tabindex", "0");
        g.setAttribute("role", "button");
        g.setAttribute("aria-label", p[0]);
        g.onclick = function () {
            pick(i, true);
        };
        g.onkeydown = function (e) {
            if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                pick(i, true);
            }
        };

        var chip = document.createElement("button");
        chip.textContent = p[0];
        chip.onclick = function () {
            pick(i, true);
        };
        chips.appendChild(chip);

        SEL.push({ i: i, g: g, c: chip });
    } else {
        g.style.cursor = "default";
        g.style.pointerEvents = "none";
    }

    nodes.appendChild(g);
});

[].forEach.call(document.querySelectorAll("[data-photo]"), function (slot) {
    slot.appendChild(photoEl(slot.dataset.photo));
});

[].forEach.call(document.querySelectorAll("[data-film]"), function (slot) {
    slot.dataset.film.split(",").forEach(function (k) {
        slot.appendChild(filmEl(FILMS[k.trim()]));
    });
});

// ---------- Детали при сильном приближении (уровень 3) ----------
// [текст, x, y, тип]: a = номер армии, n = локальная пометка. Положение схематичное.
var DET = [
    ["16-я А", 196, 164, "a"], ["5-я А", 128, 164, "a"], ["30-я А", 238, 62, "a"],
    ["49-я А", 238, 266, "a"], ["50-я А", 254, 308, "a"], ["3-я А", 92, 330, "a"], ["13-я А", 160, 372, "a"],
    ["Можайская линия обороны", 150, 130, "n"], ["Волоколамское направление", 196, 104, "n"],
    ["Варшавское шоссе", 262, 214, "n"], ["Вяземский котёл", 96, 206, "n"], ["Брянский котёл", 120, 360, "n"]
];

(function () {
    var det = document.getElementById("det");
    DET.forEach(function (d) {
        var g0 = mk("g", { transform: "translate(" + d[1] + " " + d[2] + ")" });
        var g = mk("g", { "class": "cs" });
        g0.appendChild(g);
        if (d[3] === "a") {
            g.appendChild(mk("rect", { x: -16, y: -7, width: 32, height: 13, fill: "#DFD3B2", stroke: "#1E1E1E", "stroke-width": 1 }));
            var t = mk("text", { x: 0, y: 3, "text-anchor": "middle", "class": "dt" });
            t.textContent = d[0];
            g.appendChild(t);
        } else {
            var n = mk("text", { x: 0, y: 0, "text-anchor": "middle", "class": "dn" });
            n.textContent = d[0];
            g.appendChild(n);
        }
        det.appendChild(g0);
    });
})();

// ---------- Pan & Zoom + семантический зум ----------
(function () {
    var map = document.getElementById("map");
    var view = document.getElementById("view");
    var vp = document.getElementById("vp");
    var lab = document.getElementById("mz-l");
    var MAXS = 4;
    var s = 1;
    var tx = 0;
    var ty = 0;
    var W = 0;
    var H = 0;
    var ptr = {};
    var drag = null;
    var pinch = null;
    var moved = false;

    function size() {
        W = vp.offsetWidth;
        H = vp.offsetHeight;
    }

    function apply(anim) {
        s = Math.min(MAXS, Math.max(1, s));
        tx = Math.min(0, Math.max(W * (1 - s), tx));
        ty = Math.min(0, Math.max(H * (1 - s), ty));
        vp.classList.toggle("anim", !!anim);
        vp.style.transform = "translate3d(" + tx.toFixed(1) + "px," + ty.toFixed(1) + "px,0) scale(" + s.toFixed(3) + ")";
        vp.style.setProperty("--k", Math.pow(s, -0.75).toFixed(3));
        map.setAttribute("data-lv", s < 1.4 ? 1 : (s < 2.2 ? 2 : 3));
        map.classList.toggle("zm", s > 1.02);
        lab.textContent = "×" + s.toFixed(1);
    }

    function zoomAt(f, cx, cy, anim) {
        var ns = Math.min(MAXS, Math.max(1, s * f));
        var k = ns / s;
        tx = cx - (cx - tx) * k;
        ty = cy - (cy - ty) * k;
        s = ns;
        apply(anim);
    }

    function rel(e) {
        var r = view.getBoundingClientRect();
        return { x: e.clientX - r.left, y: e.clientY - r.top };
    }

    function pts() {
        return Object.keys(ptr).map(function (k) { return ptr[k]; });
    }

    view.addEventListener("pointerdown", function (e) {
        ptr[e.pointerId] = { x: e.clientX, y: e.clientY };
        var p = pts();
        size();
        moved = false;
        if (p.length === 1) {
            drag = { x: e.clientX, y: e.clientY, tx: tx, ty: ty };
        } else if (p.length === 2) {
            pinch = { d: Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y) || 1 };
            moved = true;
        }
    });

    view.addEventListener("pointermove", function (e) {
        if (!ptr[e.pointerId]) {
            return;
        }
        ptr[e.pointerId] = { x: e.clientX, y: e.clientY };
        var p = pts();
        if (p.length >= 2 && pinch) {
            var d = Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y) || 1;
            var r = view.getBoundingClientRect();
            var cx = (p[0].x + p[1].x) / 2 - r.left;
            var cy = (p[0].y + p[1].y) / 2 - r.top;
            zoomAt(d / pinch.d, cx, cy, false);
            pinch.d = d;
        } else if (p.length === 1 && drag) {
            var dx = e.clientX - drag.x;
            var dy = e.clientY - drag.y;
            if (!moved && Math.hypot(dx, dy) > 6) {
                moved = true;
                try { view.setPointerCapture(e.pointerId); } catch (x) {}
            }
            if (moved) {
                tx = drag.tx + dx;
                ty = drag.ty + dy;
                apply(false);
            }
        }
    });

    function up(e) {
        delete ptr[e.pointerId];
        var p = pts();
        pinch = null;
        if (p.length === 1) {
            drag = { x: p[0].x, y: p[0].y, tx: tx, ty: ty };
        } else {
            drag = null;
        }
    }
    view.addEventListener("pointerup", up);
    view.addEventListener("pointercancel", up);

    // после перетаскивания не считаем отпускание кликом по городу
    view.addEventListener("click", function (e) {
        if (moved) {
            e.stopPropagation();
            e.preventDefault();
            moved = false;
        }
    }, true);

    view.addEventListener("wheel", function (e) {
        if (s <= 1 && e.deltaY > 0) {
            return;
        }
        e.preventDefault();
        size();
        var c = rel(e);
        zoomAt(Math.exp(-e.deltaY * 0.0016), c.x, c.y, false);
    }, { passive: false });

    document.getElementById("mz-in").onclick = function () {
        size();
        zoomAt(1.5, W / 2, H / 2, true);
    };
    document.getElementById("mz-out").onclick = function () {
        size();
        zoomAt(1 / 1.5, W / 2, H / 2, true);
    };
    document.getElementById("mz-rs").onclick = function () {
        size();
        s = 1;
        tx = 0;
        ty = 0;
        apply(true);
    };

    // центрировать точку (в координатах схемы 420x500); ns = 0: не менять масштаб
    window.mapFocus = function (x, y, ns) {
        size();
        s = Math.max(s, ns || 1);
        tx = W / 2 - x * (W / 420) * s;
        ty = H / 2 - y * (H / 500) * s;
        apply(true);
        view.scrollIntoView({ block: "nearest", behavior: "smooth" });
    };

    window.addEventListener("resize", function () {
        size();
        apply(false);
    });
    size();
    apply(false);
})();

// ---------- Фоновая музыка (файлы кладите в assets/audio/) ----------
var TRACKS = [
    { title: "«Прощание славянки» (марш)", src: "assets/audio/track1.ogx" },
    { title: "«Священная война» (1941)", src: "assets/audio/track2.mp3" },
    { title: "«Варшавянка»", src: "assets/audio/track3.mp3" },
    { title: "Чайковский. «Славянский марш»", src: "assets/audio/track4.mp3" }
];

(function () {
    var root = document.getElementById("aud");
    if (!root) {
        return;
    }
    var pp = document.getElementById("aud-pp");
    var ti = document.getElementById("aud-ti");
    var pr = document.getElementById("aud-pr");
    var mo = document.getElementById("aud-mo");
    var pv = document.getElementById("aud-pv");
    var nx = document.getElementById("aud-nx");
    var mu = document.getElementById("aud-mu");
    var vo = document.getElementById("aud-vo");
    var CIRC = 289;

    var a = new Audio();
    a.preload = "none";
    var cur = 0;
    var fails = 0;
    var userPaused = false;

    try {
        var sv = parseFloat(localStorage.getItem("aud-vol"));
        if (!isNaN(sv)) {
            vo.value = sv;
        }
    } catch (e) {}
    a.volume = parseFloat(vo.value);

    function title(t) {
        ti.textContent = "♪ " + t;
        ti.parentNode.classList.toggle("mq", t.length > 18);
    }

    function ring(f) {
        pr.style.strokeDashoffset = (CIRC * (1 - Math.max(0, Math.min(1, f)))).toFixed(1);
    }

    function paint() {
        root.classList.toggle("play", !a.paused);
        pp.setAttribute("aria-label", a.paused ? "Играть" : "Пауза");
        mu.classList.toggle("off", a.muted || a.volume === 0);
        mu.setAttribute("aria-label", a.muted ? "Включить звук" : "Выключить звук");
    }

    function setTrack(n, play) {
        cur = (n + TRACKS.length) % TRACKS.length;
        a.src = TRACKS[cur].src;
        title(TRACKS[cur].title);
        ring(0);
        if (play) {
            start();
        }
        paint();
    }

    function start() {
        var p = a.play();
        if (p && p.catch) {
            p.catch(function () {});
        }
    }

    pp.onclick = function () {
        if (a.paused) {
            userPaused = false;
            start();
        } else {
            userPaused = true;
            a.pause();
        }
    };
    nx.onclick = function () {
        fails = 0;
        setTrack(cur + 1, !userPaused || !a.paused);
    };
    pv.onclick = function () {
        fails = 0;
        setTrack(cur - 1, !userPaused || !a.paused);
    };
    mu.onclick = function () {
        a.muted = !a.muted;
        paint();
    };
    vo.oninput = function () {
        a.volume = parseFloat(vo.value);
        a.muted = false;
        try {
            localStorage.setItem("aud-vol", vo.value);
        } catch (e) {}
        paint();
    };
    mo.onclick = function () {
        var open = root.classList.toggle("open");
        mo.setAttribute("aria-expanded", open);
    };

    a.addEventListener("play", paint);
    a.addEventListener("pause", paint);
    a.addEventListener("volumechange", paint);
    a.addEventListener("timeupdate", function () {
        if (a.duration && isFinite(a.duration)) {
            ring(a.currentTime / a.duration);
        }
    });
    a.addEventListener("playing", function () {
        fails = 0;
    });
    a.addEventListener("ended", function () {
        setTrack(cur + 1, true);
    });
    a.addEventListener("error", function () {
        fails++;
        if (fails < TRACKS.length) {
            setTrack(cur + 1, !userPaused);
        } else {
            title("Нет файлов в assets/audio");
            ring(0);
            a.removeAttribute("src");
            paint();
        }
    });

    setTrack(0, false);

    // Политика автовоспроизведения: музыка стартует после первого касания страницы.
    function firstGesture(e) {
        if (root.contains(e.target)) {
            cleanup();
            return;
        }
        cleanup();
        if (!userPaused && a.paused) {
            start();
        }
    }
    function cleanup() {
        ["pointerdown", "keydown", "touchstart"].forEach(function (n) {
            document.removeEventListener(n, firstGesture, true);
        });
    }
    ["pointerdown", "keydown", "touchstart"].forEach(function (n) {
        document.addEventListener(n, firstGesture, true);
    });
})();

pick(0);
go((location.hash || "#home").slice(1));

window.addEventListener("hashchange", function () {
    go(location.hash.slice(1));
});
/* Code by Neuron [Gos-Link] */
