# Поурочный план DevOps-курса: день за днём

**Формат:** 5 учебных дней в неделю по 2–3 часа (≈12–15 ч/нед), 2 дня — отдых или догон. Дни идут сквозной нумерацией: Д1, Д2, ... Всего ~357 учебных дней ≈ 16 месяцев.

**Обозначения:**
- **[Т]** — день теории (видео/книга/статья + конспект)
- **[П]** — день практики (руки в терминале)
- **[Т+П]** — смешанный (час теории → час-два практики)

**Правила пользования планом:**
1. План — маршрут, а не догма. Не успел за день — тема переезжает на следующий, всё сдвигается. Скорость у всех разная, направление важнее графика.
2. Каждый [Т]-день заканчивается конспектом в твой репозиторий `devops-journey` (5–10 строк своими словами). Каждый [П]-день — коммитом кода/конфигов.
3. Если тема идёт несколько дней подряд — это указано диапазоном (Д41–43) с одной темой и источником.
4. Буферные дни в конце модулей — святое: туда падает всё недоученное. Если долгов нет — sadservers/killercoda или чтение фоновой книги.
5. Фоновое чтение (без выделенных дней, по 20–30 мин перед сном): месяцы 4–5 — «Проект „Феникс"», месяцы 6–7 — «Accelerate», месяцы 14–16 — Google SRE Book целиком.

---

## МОДУЛЬ 0. Подготовка (неделя 1, Д1–5)

- **Д1 [П]** Аренда VPS (Hetzner/DigitalOcean, Ubuntu 24.04), вход по SSH, создание SSH-ключа, отключение входа по паролю. — Док-ция провайдера + статья «SSH key-based authentication» (DigitalOcean Community Tutorials).
- **Д2 [П]** Настройка рабочего окружения: WSL2 (если Windows), терминал, tmux базово. — Гайд Microsoft «Install WSL»; видео LearnLinuxTV «tmux basics».
- **Д3 [П]** Репозиторий `devops-journey` на GitHub: структура папок (notes/, scripts/, configs/), первый README. Освежить git add/commit/push/branch. — Pro Git (git-scm.com/book/ru) гл. 1–2 бегло.
- **Д4 [П]** Сквозной проект: NestJS API (3–5 эндпоинтов) + PostgreSQL через TypeORM/Prisma. — Своя голова + docs.nestjs.com (тебе это знакомо).
- **Д5 [П]** Сквозной проект: Redis-кеш, эндпоинт /health, конфиг через .env, запуск локально. — docs.nestjs.com (Caching, Terminus).

---

## МОДУЛЬ 1. Linux (недели 2–12, Д6–60)

**Основные источники модуля (покупаются/открываются один раз):** книга «How Linux Works» Брайана Уорда, 3-е изд. (далее — HLW); linuxjourney.com (далее — LJ); подписка KodeKloud (курс «Linux Basics» / LFCS); статьи Джулии Эванс (jvns.ca); блог Брендана Грегга.

### Неделя 2 — файловая система и права
- **Д6 [Т]** Иерархия FHS, навигация, man-страницы. — LJ «Command Line» + HLW гл. 1–2.
- **Д7 [Т]** Права rwx, chmod/chown, umask. — LJ «Permissions» + HLW гл. 2.17.
- **Д8 [П]** Практика прав: создать пользователей/группы, раздать права на общую папку, SUID/SGID/sticky bit на примерах. — Лабы KodeKloud «Linux Basics» (раздел Permissions).
- **Д9 [Т+П]** Inode, жёсткие и символические ссылки: теория + эксперименты (ln, ls -i, stat). — HLW гл. 4.5 + статья «What is an inode?» (любой из топа, напр. в блоге Red Hat).
- **Д10 [П]** Игра OverTheWire Bandit, уровни 0–10. — overthewire.org/wargames/bandit.

### Неделя 3 — текстовые инструменты
- **Д11 [Т+П]** grep, find, пайпы, редиректы, xargs. — LJ «Text-Fu» + man-страницы.
- **Д12 [Т+П]** sed и awk: базовые однострочники. — Учебники Grymoire по sed/awk (grymoire.com) — только вводные части; видео LearnLinuxTV «awk basics».
- **Д13 [П]** Разбор access.log пайпами: скачай публичный лог (датасет «NASA HTTP logs» или сгенерируй), топ-10 IP, распределение кодов ответа. — Свой VPS.
- **Д14 [П]** Продолжение Д13: коды ответов по часам, самые медленные URL; оформи однострочники в notes/. — Свой VPS.
- **Д15 [П]** Bandit, уровни 11–20. — overthewire.org.

### Неделя 4 — процессы
- **Д16 [Т]** Процессы: жизненный цикл, fork/exec, PID/PPID, ps/top/htop. — HLW гл. 8 + LJ «Processes».
- **Д17 [Т]** Сигналы: SIGTERM vs SIGKILL vs SIGHUP, graceful shutdown, зомби и сироты. — Статья jvns.ca «SIGTERM, SIGKILL...» + HLW гл. 8.
- **Д18 [П]** Эксперименты: kill с разными сигналами по своему Node-процессу, nice/renice, создай зомби-процесс и найди его. — Свой VPS.
- **Д19 [Т+П]** /proc: что там лежит, читаем /proc/PID/status, /proc/meminfo, /proc/cpuinfo. — Статья jvns.ca «/proc» (или её зин «Spying on your programs»).
- **Д20 [П]** strace: знакомство. Трассируй `node -e "require('fs').readFileSync('/etc/hosts')"`, cat, curl. — Зин/статьи jvns.ca про strace + man strace.

### Неделя 5 — пользователи, SSH, пакеты
- **Д21 [Т]** Пользователи и группы: /etc/passwd, /etc/shadow, sudo и sudoers. — LJ «Users and Groups» + HLW гл. 7.
- **Д22 [Т]** SSH глубже: как работает аутентификация по ключам, sshd_config, agent, port forwarding. — Видео LearnLinuxTV «SSH» + статья DigitalOcean «SSH Essentials».
- **Д23 [П]** Харднинг своего VPS: нестандартный порт/ограничение пользователей, fail2ban, проверка журнала попыток входа. — Статья DigitalOcean «Initial Server Setup Ubuntu».
- **Д24 [Т+П]** Пакеты: apt update/upgrade/search, откуда берутся пакеты, репозитории, dpkg -L. — LJ «Packages» + HLW гл. 16 бегло.
- **Д25 [П]** Первый сценарий на sadservers.com (раздел Easy). Не подглядывай в решение минимум 30 минут. — sadservers.com.

### Неделя 6 — systemd
- **Д26 [Т]** systemd: юниты, таргеты, зависимости, journalctl. — Видео-доклад «systemd, the good parts» (YouTube) + HLW гл. 6.
- **Д27 [П]** Ставим стек на VPS: Node через nvm, PostgreSQL и Redis из apt, приложение запускается руками. — Свой проект.
- **Д28 [П]** Пишем свой service-юнит для NestJS-приложения: Restart=on-failure, EnvironmentFile, логи в journald; учимся читать journalctl -u. — man systemd.service + статья DigitalOcean «Understanding Systemd Units and Unit Files».
- **Д29 [Т+П]** systemd-таймеры (замена cron): синтаксис OnCalendar. — Статья «systemd timers» в ArchWiki (лучшая документация по systemd вообще).
- **Д30 [П]** Таймер + скрипт: ежесуточный pg_dump, удаление бэкапов старше 7 дней. — Свой VPS.

### Неделя 7 — диски и файловые системы
- **Д31 [Т]** Диски, разделы, файловые системы ext4/xfs, монтирование, fstab. — HLW гл. 4 + LJ «The Filesystem».
- **Д32 [Т+П]** LVM базово: PV/VG/LV, зачем это нужно; df/du/lsblk на своём VPS. — Статья Red Hat «LVM basics»; лабы KodeKloud (LFCS, Storage).
- **Д33 [П]** Авария «диск заполнен»: заполни диск через dd, найди виновника через du/ncdu, почини; пойми поведение сервисов при полном диске. — Свой VPS.
- **Д34 [Т+П]** Inode exhaustion: создай миллион мелких файлов, посмотри df -i, почини. — Свой VPS + статья «No space left on device (inodes)» (любой топовый разбор).
- **Д35 [П]** sadservers: 1–2 сценария про диски. — sadservers.com.

### Неделя 8 — память, CPU, диагностика
- **Д36 [Т]** Виртуальная память, page cache, swap: почему free показывает «мало памяти» и это нормально. — HLW гл. 8 + сайт linuxatemyram.com (короткий и точный).
- **Д37 [Т]** OOM killer и load average: что это на самом деле. — Статья Brendan Gregg «Linux Load Averages: Solving the Mystery» + статья про OOM killer (напр., в блоге last9 или Chris Down «In defence of swap»).
- **Д38 [П]** Авария «утечка памяти»: напиши Node-скрипт, съедающий память, посмотри работу OOM killer в dmesg, поставь systemd-лимит MemoryMax и сравни поведение. — Свой VPS.
- **Д39 [Т]** Методика диагностики за 60 секунд: uptime, dmesg, vmstat, mpstat, pidstat, iostat, free, ss. — Статья Brendan Gregg «Linux Performance Analysis in 60,000 Milliseconds» (netflixtechblog).
- **Д40 [П]** Прогони чеклист Грегга на своём VPS под нагрузкой (запусти stress-ng) и без, задокументируй разницу показателей. — stress-ng + конспект Д39.

### Недели 9–10 — закрепление на лабах
- **Д41–43 [П]** Лабы KodeKloud «Linux Administrator (LFCS)»: разделы Operations, Users, Storage, Networking basics — по разделу в день. — KodeKloud.
- **Д44 [П]** strace глубже: подключись к работающему NestJS-процессу (strace -p), lsof по процессу, найди открытые файлы и сокеты. — man + конспекты.
- **Д45 [П]** sadservers: 2 сценария Medium. — sadservers.com.
- **Д46–47 [П]** Добить Bandit до конца (или до 25+); повторить слабые места по конспектам. — overthewire.org.
- **Д48 [Т+П]** Логи системы: /var/log (auth.log, syslog, kern.log), logrotate — как устроена ротация. — HLW гл. 7 + man logrotate.
- **Д49 [П]** Учебная авария: попроси ChatGPT/друга «сломать» тебе что-то на VPS (или сломай по списку из статьи «chaos ideas»), расследуй только по логам. — Свой VPS.
- **Д50 [П]** sadservers: 2 сценария. — sadservers.com.

### Недели 11–12 — чекпоинт модуля
- **Д51 [Т]** Повторение по конспектам: пройди все notes/, отметь дыры. — Свой репозиторий.
- **Д52–54 [П]** Свободная практика по дырам: повтори любые «аварии» модуля (диск, память, процессы, сервис не стартует) на время — цель 10–15 минут на диагноз. — Свой VPS.
- **Д55 [П]** sadservers: добей все Easy-сценарии. — sadservers.com.
- **Д56 [П]** Экзамен себе: «диагностика вслух» — запиши на диктофон, как объясняешь load average, OOM killer, SIGTERM vs SIGKILL, «сервер тормозит — твои действия». Прослушай. — Диктофон.
- **Д57–59 [—]** Буфер: долги модуля. Нет долгов — sadservers Medium или HLW гл. 3 (devices) для кругозора.
- **Д60 [П]** Итоги: финальный конспект модуля в репозиторий, чекпоинт-список из курса — всё ли отмечено. — Репозиторий.

---

## МОДУЛЬ 2. Сети (недели 13–17, Д61–82)

**Основные источники модуля:** YouTube-плейлист «Networking Fundamentals» (Network Direction); PowerCert Animated Videos; Cloudflare Learning Center (cloudflare.com/learning); статьи jvns.ca.

- **Д61 [Т]** Модель TCP/IP, инкапсуляция (OSI — только как словарь). — Network Direction, первые 3–4 видео плейлиста + PowerCert «OSI model».
- **Д62 [Т]** IP-адреса, подсети, CIDR, приватные диапазоны. — Network Direction (Subnetting) + PowerCert «Subnet mask».
- **Д63 [П]** Считаем CIDR: 20+ задач на subnettingpractice.com; на VPS: ip a, ip route — разбери каждый вывод. — subnettingpractice.com.
- **Д64 [Т]** NAT, маршрутизация, шлюз по умолчанию. — PowerCert «NAT» + Network Direction (Routing).
- **Д65 [Т]** TCP: трёхстороннее рукопожатие, состояния (TIME_WAIT!), ретрансмиссии; UDP и когда он. — PowerCert «TCP vs UDP» + статья jvns.ca про TCP.
- **Д66 [П]** tcpdump + Wireshark: сними handshake и HTTP-запрос к своему API (`tcpdump -i any port 3000 -w dump.pcap`), разбери пакеты в Wireshark. — Свой VPS + статья Julia Evans «tcpdump basics».
- **Д67 [Т]** DNS: рекурсия vs авторитативность, типы записей, TTL, путь резолвинга от корня. — Cloudflare Learning «What is DNS» (серия) + зин jvns «How DNS works».
- **Д68 [П]** dig на всё: +trace на 5 доменов, все типы записей; поиграй на messwithdns.net (создай записи, посмотри резолвинг). — messwithdns.net.
- **Д69 [Т]** HTTP: методы, коды, заголовки, keep-alive, cookies; HTTP/1.1 vs HTTP/2. — MDN «HTTP» (обзорные статьи) + Cloudflare Learning «HTTP/2».
- **Д70 [П]** curl глубоко: -v, -H, -X, --resolve, -w с таймингами; сравни HTTP/1.1 и /2 на живых сайтах. — man curl + статья «curl cheat sheet» Daniel Stenberg.
- **Д71 [Т]** TLS: рукопожатие, сертификаты, цепочки доверия, SNI; что делает Let's Encrypt. — Cloudflare Learning «What is TLS/SSL» (серия) + иллюстрация tls.ulfheim.net («The Illustrated TLS 1.3 Connection» — пакет за пакетом).
- **Д72 [П]** Купи домен, направь A-запись на VPS, проверь dig +trace своего домена. — Регистратор (Namecheap/Porkbun).
- **Д73 [П]** nginx как reverse proxy перед NestJS: proxy_pass, X-Forwarded-For, gzip, отдача статики. — Официальные доки nginx «Beginner's Guide» + статья DigitalOcean «Nginx reverse proxy».
- **Д74 [П]** certbot + Let's Encrypt: HTTPS, редирект 80→443, автопродление; прогон через ssllabs.com до оценки A. — certbot.eff.org.
- **Д75 [Т]** Балансировка: L4 vs L7, алгоритмы, health checks; reverse vs forward proxy. — Cloudflare Learning «Load balancing» + доки nginx (upstream).
- **Д76 [П]** Балансировка руками: второй инстанс приложения на другом порту, nginx upstream + health check; убей один инстанс — трафик должен выжить. — Свой VPS.
- **Д77 [Т]** Firewall: концепция iptables/nftables (цепочки, политики), практический ufw; security groups как облачный аналог. — Статья DigitalOcean «iptables essentials» + «UFW essentials».
- **Д78 [П]** ufw: закрой всё кроме 22/80/443, проверь nmap'ом с другой машины; посмотри dropped-пакеты в логах. — Свой VPS.
- **Д79 [Т]** «Что происходит, когда ты вводишь google.com»: прочитай канонический разбор целиком. — github.com/alex/what-happens-when.
- **Д80 [П]** Напиши свой ответ на вопрос Д79: минимум 2 страницы, от DNS до рендеринга, положи в notes/. — Репозиторий.
- **Д81 [П]** Перескажи ответ вслух за 15–20 минут (диктофон), устрани провалы; sadservers — сетевой сценарий. — sadservers.com.
- **Д82 [—]** Буфер модуля / повторение слабых тем.

---

## МОДУЛЬ 3. Bash + Python (недели 17–21, Д83–104)

**Основные источники модуля:** «The Bash Guide» (mywiki.wooledge.org/BashGuide); shellcheck.net; официальный туториал Python (docs.python.org/3/tutorial); «Automate the Boring Stuff» (automatetheboringstuff.com); exercism.org.

- **Д83 [Т+П]** Bash: переменные, кавычки (главный источник багов!), подстановки $(...). — BashGuide: Commands & Arguments, Parameters.
- **Д84 [Т+П]** Условия ([[ ]], test), циклы, функции, аргументы $1/$@. — BashGuide: Tests & Conditionals, Loops, Functions.
- **Д85 [П]** exercism.org, трек Bash: 4–5 упражнений. — exercism.org.
- **Д86 [Т+П]** Надёжный bash: exit-коды, set -euo pipefail, trap, here-doc. — BashGuide: Practices + Google Shell Style Guide (google.github.io/styleguide/shellguide.html).
- **Д87 [П]** Скрипт health-check v1: обходит список URL, проверяет код и время ответа, пишет лог. Прогон через shellcheck. — Свой VPS + shellcheck.net.
- **Д88 [П]** health-check v2: алерт в Telegram (bot API + curl) при падении, повесить на systemd-таймер. — Док-ция Telegram Bot API (core.telegram.org/bots/api, метод sendMessage).
- **Д89 [П]** Деплой-скрипт для проекта: git pull → npm ci → build → рестарт systemd-юнита. — Свой VPS.
- **Д90 [П]** Деплой-скрипт v2: деплой по git-тегу, откат на предыдущий тег при ошибке; shellcheck начисто. — Свой VPS.
- **Д91 [Т]** Python за день (у тебя есть TS): синтаксис, типы, функции, type hints. — Официальный туториал, гл. 3–5 + pythoncheatsheet.org как шпаргалка.
- **Д92 [Т+П]** Python: списки/словари/множества, работа с файлами, контекстные менеджеры. — Туториал гл. 5, 7 + Automate the Boring Stuff гл. 9 (Files).
- **Д93 [П]** exercism.org, трек Python: 4–5 упражнений. — exercism.org.
- **Д94 [Т+П]** Python для DevOps: subprocess, argparse, requests, чтение JSON/YAML (pyyaml). — Доки модулей + Automate гл. 12 (Web).
- **Д95 [П]** Парсер nginx access.log на Python → JSON-отчёт: топ URL, коды ответов. — Свой VPS (лог с Д73+).
- **Д96 [П]** Парсер v2: p95 времени ответа, аргументы через argparse, вывод в файл/область stdout. — Свой VPS.
- **Д97 [П]** Скрипт-«уборщик»: удаление файлов старше N дней, режим dry-run, логирование. — Своя голова.
- **Д98 [П]** Уборщик v2: тесты на pytest (2–3 штуки), прогон через ruff. — docs.pytest.org (Getting Started).
- **Д99 [Т+П]** venv и pip, структура Python-проекта, requirements.txt. — Туториал: venv + статья RealPython «Python Virtual Environments Primer».
- **Д100 [П]** Codewars (Python, 7–6 kyu) — 5 задач, или exercism ещё 4–5. — codewars.com.
- **Д101–102 [П]** Оформление: все скрипты модуля в scripts/ с README (что делает, как запускать), CI-заготовка не нужна — просто порядок. — Репозиторий.
- **Д103–104 [—]** Буфер модуля. Нет долгов — «правило 50 строк»: перепиши health-check с bash на Python и сравни ощущения.

---

## МОДУЛЬ 4. Git + DevOps-культура (недели 22–23, Д105–114)

**Источники модуля:** Pro Git (git-scm.com/book/ru); learngitbranching.js.org; trunkbaseddevelopment.com.

- **Д105 [Т]** Внутренности Git: blob/tree/commit, ссылки, HEAD, «ветка — это указатель». — Pro Git гл. 10.1–10.3.
- **Д106 [П]** learngitbranching.js.org: основная последовательность целиком. — learngitbranching.js.org.
- **Д107 [П]** learngitbranching: продвинутые уровни (rebase, remote). — Там же.
- **Д108 [Т]** rebase vs merge, interactive rebase, cherry-pick, reflog, bisect. — Pro Git гл. 7.1, 7.5–7.7, 3.6.
- **Д109 [П]** Практика спасения: «потеряй» коммит (reset --hard) и верни через reflog; заведи искусственный баг в истории и найди его через git bisect run. — Свой проект.
- **Д110 [Т]** Стратегии: trunk-based vs GitFlow; почему CI/CD тяготеет к trunk-based; DORA-метрики. — trunkbaseddevelopment.com (главная + «Why») + краткий обзор «DORA metrics» (dora.dev).
- **Д111 [П]** Наводим порядок в репо проекта: защищённая main, шаблон PR, conventional commits, pre-commit хук с линтером (husky — тебе знаком). — Док-ция GitHub «About protected branches»; conventionalcommits.org.
- **Д112 [Т]** Что такое DevOps как культура: цикл build→deploy→operate→monitor; начни фоново «Проект „Феникс"». — Статья «What is DevOps» (Atlassian) + роман «Проект „Феникс"» (старт фонового чтения).
- **Д113–114 [—]** Буфер: доделки, конспект модуля.

---

## МОДУЛЬ 5. Docker (недели 24–28, Д115–136)

**Источники модуля:** docs.docker.com (раздел Build); статья Snyk «10 best practices to containerize Node.js»; видео Лиз Райс «Containers From Scratch» (YouTube); TechWorld with Nana «Docker Tutorial for Beginners»; KodeKloud «Docker for the Absolute Beginner».

- **Д115 [Т]** Что такое контейнер: namespaces, cgroups, overlayfs; контейнер vs VM. — Видео Liz Rice «Containers From Scratch» + зин jvns «How Containers Work» (или её статьи по тегу containers).
- **Д116 [П]** Контейнер руками без Docker: unshare (PID/UTS/mount namespaces), лимит памяти через cgroups v2. — Статья Liz Rice / конспект её демо; man unshare.
- **Д117 [Т+П]** Docker базово: образы, слои, docker run/ps/exec/logs, Dockerfile-инструкции. — docker-curriculum.com + Nana «Docker Tutorial» (первая половина).
- **Д118 [П]** Первый (наивный) Dockerfile для своего NestJS: собрать, запустить, зафиксировать размер образа. — docs.docker.com «Dockerfile reference».
- **Д119 [Т]** Оптимизация: multi-stage, порядок слоёв и кеш, .dockerignore, alpine vs slim vs distroless. — docs.docker.com «Building best practices» + статья Snyk (Node.js).
- **Д120 [П]** Production-Dockerfile: multi-stage, node:22-slim, npm ci, non-root user. Цель < 200 МБ; сравни с Д118, разницу — в README. — Статья Snyk.
- **Д121 [Т]** Node.js в контейнере: проблема PID 1, tini/dumb-init, SIGTERM, NODE_ENV, лимиты памяти и --max-old-space-size. — Статья Snyk + статья «Docker and Node.js Best Practices» (docker/awesome-compose или блог Docker).
- **Д122 [П]** Graceful shutdown: enableShutdownHooks в NestJS, tini в Dockerfile, проверь `docker stop` (должно завершаться < 1 сек, чисто). — Свой проект + docs.nestjs.com (Lifecycle events).
- **Д123 [Т]** Сети Docker (bridge/host, DNS между контейнерами), volumes vs bind mounts. — docs.docker.com «Networking» + «Storage».
- **Д124 [П]** Эксперименты: две сети, контейнеры видят/не видят друг друга; volume для PostgreSQL — данные переживают пересоздание. — Свой VPS.
- **Д125 [Т]** Docker Compose: сервисы, depends_on (и его ограничения), healthcheck, профили, override. — docs.docker.com «Compose» + Nana (вторая половина туториала).
- **Д126 [П]** compose.yml для стека: app + PostgreSQL + Redis, сети, volumes. `docker compose up` поднимает всё. — Свой проект.
- **Д127 [П]** Compose v2: healthcheck'и всем, depends_on с condition, compose.override.yml для дев-режима. — docs.docker.com.
- **Д128 [Т+П]** Registry: теги (semver + SHA), digest; логин в GitHub Container Registry. — docs.github.com «Working with the Container registry».
- **Д129 [П]** Пуш образа в GHCR с двумя тегами, pull и запуск на «чистой» машине (удали локальный образ). — GHCR.
- **Д130–132 [П]** Лабы KodeKloud «Docker for the Absolute Beginner» — все разделы по порядку, по 1/3 в день. — KodeKloud.
- **Д133 [П]** Финиш модуля: README о контейнеризации проекта (решения, размер, безопасность), теги наведены. — Репозиторий.
- **Д134 [П]** Мини-экзамен себе: объясни вслух контейнер vs VM через namespaces/cgroups; почему образ стал меньше; зачем tini. — Диктофон.
- **Д135–136 [—]** Буфер модуля.

---

## МОДУЛЬ 6. CI/CD: GitHub Actions + Jenkins (недели 28–34, Д137–170)

**Источники модуля:** docs.github.com/actions; Martin Fowler (martinfowler.com); jenkins.io/doc; TechWorld with Nana (плейлисты GitHub Actions и Jenkins); KodeKloud «Jenkins for Beginners»; ролики DevOps Toolkit (Viktor Farcic).

- **Д137 [Т]** Концепции: CI vs CD vs CD(deployment), пайплайн как код, артефакты. — Martin Fowler «Continuous Integration» + «Continuous Delivery» (обе статьи).
- **Д138 [Т]** GitHub Actions: workflow/job/step, триггеры, runners. — docs.github.com «Understanding GitHub Actions» + Nana «GitHub Actions Tutorial».
- **Д139 [П]** CI v1: workflow на PR — lint, типы, unit-тесты. — docs.github.com «Building and testing Node.js».
- **Д140 [П]** CI v2: сборка Docker-образа, кеш npm (actions/cache или setup-node cache), матрица Node 20/22. — docs.github.com + docker/build-push-action README.
- **Д141 [Т]** Секреты, environments, approvals, reusable workflows. — docs.github.com «Using secrets», «Managing environments».
- **Д142 [П]** CD: push в main → сборка → пуш в GHCR → деплой на VPS (appleboy/ssh-action, docker compose pull && up -d) с environment approval. — GitHub Marketplace (ssh-action).
- **Д143 [П]** Безопасность пайплайна: Trivy (aquasecurity/trivy-action, падать на critical) + gitleaks. — README trivy-action и gitleaks-action.
- **Д144 [Т]** Стратегии деплоя: rolling, blue-green, canary, feature flags — плюсы/минусы. — Ролики DevOps Toolkit «Deployment strategies» + статья Martin Fowler «BlueGreenDeployment».
- **Д145 [П]** Blue-green на VPS: два compose-стека (blue/green), скрипт переключения upstream в nginx. — Свой VPS.
- **Д146 [П]** Blue-green v2: интеграция в CD-workflow, документированная процедура отката, репетиция отката. — Свой VPS.
- **Д147 [Т]** Jenkins: архитектура controller/agents, почему не билдят на контроллере, экосистема плагинов. — jenkins.io/doc «Jenkins architecture» + Nana «Jenkins Tutorial» (вводные части).
- **Д148 [П]** Поднимаем Jenkins: контейнер jenkins/jenkins:lts-jdk17 + отдельный SSH/inbound-агент, первичная настройка, минимальный набор плагинов. — jenkins.io/doc «Installing Jenkins with Docker».
- **Д149 [Т]** Declarative Pipeline: pipeline/agent/stages/steps/post/when/environment. — jenkins.io/doc «Pipeline Syntax» + Nana (Jenkinsfile часть).
- **Д150 [П]** Первый Jenkinsfile для проекта: checkout, lint, test. — jenkins.io туториал «Build a Node.js and React app with npm».
- **Д151 [П]** Jenkinsfile v2: сборка Docker-образа и пуш в GHCR, credentials store для токена реестра. — jenkins.io/doc «Using credentials».
- **Д152 [Т]** Multibranch pipeline, вебхуки из GitHub, сканирование веток/PR. — jenkins.io/doc «Branches and Pull Requests» + KodeKloud (соотв. раздел).
- **Д153 [П]** Настрой multibranch + вебхук: пуш ветки в GitHub автоматически запускает сборку. — Свой Jenkins.
- **Д154 [П]** Jenkinsfile v3: параллельные стадии (lint || test), post-блок с уведомлением в Telegram. — jenkins.io «Pipeline Syntax» (parallel, post).
- **Д155 [Т]** Обслуживание Jenkins: плагины и их риски, бэкап JENKINS_HOME, ротация билдов; Shared Libraries — концептуально. — jenkins.io/doc «Managing Jenkins» + «Extending with Shared Libraries» (обзорно).
- **Д156 [П]** «Сломай Jenkins»: забей диск артефактами → настрой buildDiscarder; убей агент посреди сборки; сымитируй конфликт плагина (downgrade). — Свой Jenkins.
- **Д157–158 [П]** Лабы KodeKloud «Jenkins for Beginners» — половина курса в день. — KodeKloud.
- **Д159 [П]** README-сравнение: Actions vs Jenkins — что где удобнее, когда что выбрать (твой готовый ответ на интервью). — Репозиторий.
- **Д160 [Т]** DORA-метрики всерьёз; старт фонового чтения «Accelerate». — dora.dev + книга.
- **Д161 [П]** Замерь DORA у себя: lead time от коммита до прода (по данным пайплайнов), частота деплоев. — Свои пайплайны.
- **Д162–164 [П]** Доводка обоих пайплайнов начисто: бейджи в README, единый флоу, всё зелёное. — Репозиторий.
- **Д165 [П]** Мини-экзамен: нарисуй схему controller/agents и blue-green vs canary, объясни вслух. — Диктофон/бумага.
- **Д166–170 [—]** Буфер модуля (Jenkins всегда съедает больше времени, чем ожидаешь).

---

## МОДУЛЬ 7. AWS (недели 35–45, Д171–225)

**Основной источник модуля:** курс Adrian Cantrill «AWS SAA-C03» (learn.cantrill.io) — дни ниже привязаны к его секциям; бюджетная замена — Stephane Maarek (Udemy), структура та же. Плюс: Tutorials Dojo practice exams; AWS Well-Architected; free tier.

- **Д171 [П]** Аккаунт AWS: MFA на root, IAM-пользователь для работы, billing alarm на $10 — в первый же день. — Cantrill (секция Accounts) + док-ция AWS «Creating a billing alarm».
- **Д172 [Т]** Фундамент: регионы/AZ, shared responsibility, edge locations. — Cantrill (Cloud & AWS Fundamentals).
- **Д173 [Т]** IAM: users/groups/roles/policies, principle of least privilege, роли для сервисов. — Cantrill (IAM, Accounts & Organisations — без Organizations пока).
- **Д174 [П]** IAM практика: политика «только S3-чтение», роль для EC2, переключение ролей. — Cantrill demo-лабы.
- **Д175 [Т]** VPC базово: CIDR-план, подсети, route tables. — Cantrill (Virtual Private Cloud basics).
- **Д176 [Т]** VPC продолжение: IGW, NAT Gateway, публичные vs приватные подсети. — Cantrill (там же).
- **Д177 [П]** Строим руками: VPC на 2 AZ, по публичной+приватной подсети в каждой, IGW, NAT, маршруты. — Консоль AWS по мотивам Cantrill demo.
- **Д178 [Т]** Security Groups vs NACL: stateful vs stateless. — Cantrill (VPC security).
- **Д179 [П]** SG/NACL эксперименты: открой/закрой порты, посмотри поведение; свяжи с ufw-опытом. — Своя VPC.
- **Д180 [Т]** EC2: типы инстансов, AMI, user data, метаданные, ключи. — Cantrill (EC2 basics).
- **Д181 [П]** EC2 + приложение: инстанс в приватной подсети, деплой своего Docker-образа через user data, бастион или SSM для доступа. — Своя VPC.
- **Д182 [Т]** ELB/ALB: слушатели, target groups, health checks; Auto Scaling Groups. — Cantrill (HA & Scaling).
- **Д183 [П]** ALB перед приложением + ASG (min 2), убей инстанс — ASG поднимет новый. — Своя VPC.
- **Д184 [Т]** S3: классы хранения, версионирование, политики бакетов, статический хостинг. — Cantrill (S3).
- **Д185 [П]** S3: статическая страница-заглушка проекта, политика публичного чтения, версионирование. — Консоль.
- **Д186 [Т]** RDS: Multi-AZ vs read replicas, бэкапы, snapshots, параметр-группы. — Cantrill (RDS/Databases).
- **Д187 [П]** RDS PostgreSQL Multi-AZ в приватных подсетях, миграция данных проекта (pg_dump → restore). — Своя VPC.
- **Д188 [Т]** ElastiCache (Redis): зачем, режимы, failover. — Cantrill (In-memory caching) + док-ция ElastiCache.
- **Д189 [П]** ElastiCache Redis + подключение приложения; проверь кеш-эндпоинты. — Своя VPC.
- **Д190 [П]** Сборка целиком: трёхуровневая архитектура работает конец-в-конец; нарисуй диаграмму (draw.io) — она пойдёт в портфолио. — Всё построенное.
- **Д191 [Т]** CloudWatch: метрики, логи, алармы, dashboards. — Cantrill (Monitoring & Logging).
- **Д192 [П]** CloudWatch: логи приложения через awslogs/агент, аларм на CPU, простой дашборд. — Консоль.
- **Д193 [Т]** Route 53 (типы записей, политики маршрутизации) + ACM (сертификаты). — Cantrill (DNS & Route53).
- **Д194 [П]** Домен → Route 53, ACM-сертификат на ALB, HTTPS конец-в-конец. — Консоль.
- **Д195 [Т]** Secrets Manager vs Parameter Store; ротация секретов. — Cantrill + док-ция.
- **Д196 [Т]** Контейнеры в AWS: ECR, ECS (task/service), Fargate vs EC2 launch type. — Cantrill (Containers & ECS).
- **Д197 [П]** ECR: пуш образа (добавь шаг в GitHub Actions). — Док-ция ECR + свой workflow.
- **Д198 [П]** ECS Fargate: task definition, service за ALB. — Cantrill demo + консоль.
- **Д199 [П]** ECS v2: секреты из Secrets Manager в task definition, логи в CloudWatch. — Док-ция ECS.
- **Д200 [П]** ECS autoscaling по CPU + нагрузочный тест k6, наблюдай масштабирование. — k6.io (Getting Started).
- **Д201 [Т]** SQS/SNS: очереди, fan-out, зачем декаплинг. — Cantrill (App services) — базово.
- **Д202 [Т]** Lambda: модель, триггеры, холодный старт, лимиты. — Cantrill (Serverless) — базово.
- **Д203 [П]** Lambda мини-практика: функция на Node, триггер по расписанию (например, «пинг моего API + запись метрики»). — Консоль/док-ция.
- **Д204 [Т]** Well-Architected Framework: шесть столпов — выжимку. — aws.amazon.com/architecture/well-architected (обзорные страницы столпов).
- **Д205 [П]** «Диверсии»: удали маршрут на NAT — почему сломался egress? перекрой SG у RDS — как проявляется? Задокументируй симптомы и диагностику. — Своя VPC.
- **Д206–216 [Т+П]** Добиваем курс Cantrill до конца (секции, не покрытые выше: EFS, CloudFront, Organizations, DynamoDB-обзор и пр.) — по секции в день, с их demo-лабами. — learn.cantrill.io.
- **Д217–218 [П]** Пробный экзамен Tutorials Dojo №1 (timed) + полный разбор каждой ошибки. — tutorialsdojo.com.
- **Д219–220 [П]** Пробные №2–3 + разбор; повтори слабые домены по курсу. — tutorialsdojo.com.
- **Д221 [П]** Экзамен AWS SAA-C03 (либо, если решил не сдавать, — финальный самотест). — aws.training.
- **Д222 [П]** Финансовая гигиена: разбор счёта строчка за строчкой, снос всего ручного (в модуле 8 поднимем кодом). — Cost Explorer.
- **Д223–225 [—]** Буфер модуля.

---

## МОДУЛЬ 8. Terraform (недели 46–52, Д226–258)

**Источники модуля:** туториалы HashiCorp «Terraform: Get Started – AWS» (developer.hashicorp.com); книга «Terraform: Up & Running» Брикмана (3-е изд.); KodeKloud «Terraform for Beginners»; terraform-best-practices.com.

- **Д226 [Т+П]** Зачем IaC; HCL: провайдеры, ресурсы, plan/apply/destroy. Первый ресурс (S3-бакет). — HashiCorp Get Started (AWS), уроки 1–4.
- **Д227 [П]** Пишем VPC кодом: vpc, подсети, IGW — plan/apply, сверься с консолью. — Док-ция провайдера AWS (registry.terraform.io).
- **Д228 [Т]** State: что хранит, чем опасна потеря, terraform state команды, import. — Брикман гл. 3 («How to manage Terraform state»).
- **Д229 [П]** Remote state: бекенд S3 + блокировка (DynamoDB или lockfile S3-бекенда), миграция локального state. — HashiCorp «Store remote state».
- **Д230 [Т+П]** Variables, outputs, locals, data sources; типизация переменных. — Брикман гл. 3–4 + Get Started (Variables, Outputs).
- **Д231–232 [П]** Переписываем сеть целиком: VPC/подсети/NAT/маршруты/SG из модуля 7 — теперь кодом. — Свой код + registry-доки.
- **Д233 [Т]** Модули: структура, входы/выходы, версионирование, реестр. — Брикман гл. 4 («Reusable infrastructure with modules»).
- **Д234 [П]** Рефакторинг: модуль network. — Свой код.
- **Д235 [П]** Модуль database: RDS + ElastiCache. — Свой код.
- **Д236–237 [П]** Модуль app: ECR, ECS-сервис, ALB, автоскейлинг — два дня. — Свой код + registry-доки ECS.
- **Д238 [Т]** Окружения: workspaces vs каталоги, структура репозитория dev/prod. — Брикман гл. 3 (file layout) + terraform-best-practices.com.
- **Д239 [П]** Два окружения dev/prod с разными tfvars (размеры инстансов, количество реплик). — Свой код.
- **Д240 [П]** Drift: поменяй что-то руками в консоли → terraform plan ловит; почини через apply и через import. — Свой код.
- **Д241 [П]** Terraform в CI: plan на PR с выводом в комментарий (setup-terraform action). — GitHub Marketplace: hashicorp/setup-terraform.
- **Д242 [П]** Apply по ручному approval (environment) после ревью плана. — Свой workflow.
- **Д243 [П]** Полный цикл: вечером destroy, утром apply — окружение идентично. Засеки время и стоимость. — Свой код.
- **Д244 [Т]** Ansible концептуально: инвентори, плейбуки, идемпотентность; отличие от Terraform (провижининг vs конфигурация). — Док-ция Ansible «Getting started» + Nana «Ansible Tutorial» (обзорно).
- **Д245 [П]** Плейбук для старого VPS: пакеты, пользователь, nginx-конфиг — чтобы отличие прочувствовать руками. — Док-ция Ansible.
- **Д246–250 [П]** Лабы KodeKloud «Terraform for Beginners» (+ выборочно «Terraform Associate») — по разделу в день. — KodeKloud.
- **Д251–253 [П]** Доводка кода: README инфраструктуры, диаграмма, tflint/terraform fmt в CI. — Репозиторий.
- **Д254 [П]** Мини-экзамен: объясни вслух state, remote state, drift, «Terraform vs Ansible». — Диктофон.
- **Д255–258 [—]** Буфер модуля.

---

## МОДУЛЬ 9. Kubernetes (недели 53–63, Д259–313)

**Основной источник модуля:** курс Mumshad Mannambeth «CKA» (KodeKloud) — дни привязаны к его разделам. Плюс: «Kubernetes в действии» Лукши (выборочно); killercoda.com; learnk8s.io; Nana «Kubernetes Tutorial» (обзор); killer.sh.

- **Д259 [Т]** Зачем оркестрация; архитектура: control plane (API server, etcd, scheduler, controller-manager), ноды (kubelet, kube-proxy). — Nana «Kubernetes Tutorial» (первые ~1,5 ч) + CKA (Core Concepts: Cluster Architecture).
- **Д260 [Т]** Pod, ReplicaSet, Deployment; императивно vs декларативно; YAML-манифесты. — CKA (Core Concepts) + Лукша гл. 3–4.
- **Д261 [П]** Свой кластер: k3s на VPS (или kind локально); kubectl; первые Pod и Deployment (nginx). — k3s.io Quick-Start + CKA лабы.
- **Д262 [Т+П]** Namespaces, labels/selectors, аннотации; kubectl get/describe/explain. — CKA (Core Concepts) + лабы.
- **Д263 [П]** killercoda: сценарии по основам (pods, deployments) — 4–5 штук. — killercoda.com/kubernetes.
- **Д264 [Т]** Services: ClusterIP/NodePort/LoadBalancer, endpoints, DNS в кластере. — CKA (Services) + Лукша гл. 5.
- **Д265 [П]** Деплой своего приложения: Deployment (пока 1 реплика) + ClusterIP-сервисы для app/PG/Redis. — Свой кластер.
- **Д266 [Т]** Ingress: контроллеры, правила, host/path routing. — CKA (Networking: Ingress) + док-ция ingress-nginx.
- **Д267 [П]** ingress-nginx в кластер, Ingress-манифест — приложение доступно по домену. — Свой кластер.
- **Д268 [Т]** ConfigMap и Secret: способы подключения (env vs volume), ограничения секретов. — CKA (Configuration) + Лукша гл. 7.
- **Д269 [П]** Конфигурация приложения через ConfigMap+Secret, убрать всё из образа. — Свой кластер.
- **Д270 [Т]** Probes: liveness/readiness/startup — отличия и типичные ошибки; lifecycle hooks. — CKA + статья learnk8s «Liveness and readiness probes».
- **Д271 [П]** Probes на эндпоинт /health (Terminus в NestJS), проверь: повесь приложение — liveness перезапустит. — Свой кластер.
- **Д272 [Т]** Requests/limits, QoS-классы, эвикции. — Статья learnk8s «Setting the right requests and limits» + CKA.
- **Д273 [П]** OOMKilled своими руками: limit ниже потребления, разбор describe/events; подбор адекватных значений для Node. — Свой кластер.
- **Д274 [Т]** Хранение: PV, PVC, StorageClass, access modes. — CKA (Storage) + Лукша гл. 6.
- **Д275 [Т]** StatefulSet: чем отличается от Deployment, headless service; почему БД в K8s — отдельная тема. — CKA + Лукша гл. 10.
- **Д276 [П]** PostgreSQL как StatefulSet с PVC; проверь: данные переживают пересоздание пода. — Свой кластер.
- **Д277 [П]** Отказоустойчивость: 3 реплики приложения, kubectl delete pod под нагрузкой (k6) — без потерь; выкати «битый» образ → rollout undo. — Свой кластер.
- **Д278 [П]** Диагностика по флоучарту: сымитируй ImagePullBackOff (кривой тег), CrashLoopBackOff (падающая команда), Pending (запрос ресурсов больше ноды). — Флоучарт learnk8s «A visual guide on troubleshooting Kubernetes deployments» (распечатай!).
- **Д279 [Т]** RBAC: roles/bindings, ServiceAccounts, kubeconfig. — CKA (Security: Authentication/Authorization).
- **Д280 [П]** RBAC практика: read-only пользователь для namespace, проверь kubectl auth can-i. — CKA лабы.
- **Д281 [Т]** Scheduling: taints/tolerations, nodeSelector, affinity. — CKA (Scheduling).
- **Д282 [Т]** HPA: метрики, поведение; metrics-server. — CKA + док-ция HPA.
- **Д283 [П]** HPA на приложение + нагрузка k6 — наблюдай масштабирование вверх/вниз. — Свой кластер.
- **Д284 [Т]** Helm: чарты, values, релизы, upgrade/rollback. — Док-ция helm.sh (Getting Started) + CKA (Helm basics).
- **Д285 [П]** Свой Helm-чарт для приложения (deployment/service/ingress/configmap из шаблонов). — helm.sh «Chart template guide» (первые главы).
- **Д286 [П]** values-dev.yaml / values-prod.yaml: реплики, ресурсы, домены. — Свой чарт.
- **Д287 [Т+П]** cert-manager: ClusterIssuer Let's Encrypt, TLS на Ingress. — Док-ция cert-manager.io (ACME tutorial).
- **Д288 [П]** HTTPS в кластере конец-в-конец, автопродление проверено (kubectl describe certificate). — Свой кластер.
- **Д289 [Т]** NetworkPolicy: default deny, разрешение по label. — CKA (Networking) + статья learnk8s/Cilium editor networkpolicy.io.
- **Д290 [П]** Политики: PG доступен только приложению; проверь блокировку из тестового пода. — Свой кластер.
- **Д291 [Т]** GitOps: pull vs push деплой; ArgoCD: Application, sync, drift. — Nana «ArgoCD Tutorial» + док-ция argo-cd.readthedocs.io (Getting Started).
- **Д292 [П]** ArgoCD в кластер, репозиторий с манифестами/чартом. — Док-ция ArgoCD.
- **Д293 [П]** GitOps-флоу целиком: правка values в Git → авто-синк в кластер; CI обновляет тег образа в Git. — Свой репозиторий.
- **Д294 [Т]** Managed K8s: EKS — отличия (IAM/IRSA, аддоны, node groups), ценник. — Док-ция EKS (обзор) + Cantrill/статьи.
- **Д295 [П]** EKS Terraform'ом: модуль terraform-aws-eks, кластер + node group. — README модуля terraform-aws-eks.
- **Д296 [П]** Деплой чарта в EKS через ArgoCD; ALB-ингресс или nginx — на выбор. — Свой код.
- **Д297 [П]** Посчитай стоимость EKS-дня, задокументируй, снеси (terraform destroy). — Cost Explorer.
- **Д298 [П]** killercoda: троблшутинг-сценарии — 4–5 штук. — killercoda.com.
- **Д299–301 [П]** «Kubernetes The Hard Way» — три дня: сертификаты и etcd; control plane; воркеры и сеть. Один раз, ради понимания внутренностей. — github.com/kelseyhightower/kubernetes-the-hard-way.
- **Д302–303 [П]** KodeKloud CKA: добить все лабы курса, которые не покрыты выше (etcd backup/restore, upgrade кластера, JSONPath). — KodeKloud.
- **Д304–306 [П]** Mock exams KodeKloud CKA (3 штуки, по одному в день, с разбором). — KodeKloud.
- **Д307–308 [П]** killer.sh: две сессии симулятора (идут в комплекте с экзаменом), полный разбор. — killer.sh.
- **Д309 [П]** Экзамен CKA. — Linux Foundation (ищи купоны, скидки до 35–50% регулярны).
- **Д310–313 [—]** Буфер модуля / пересдача при необходимости (ретейк входит в стоимость).

---

## МОДУЛЬ 10. Наблюдаемость (недели 64–67, Д314–335)

**Источники модуля:** Google SRE Book (sre.google/books — бесплатно); док-ция Prometheus; PromLabs «PromQL training»; TechWorld with Nana (Prometheus); док-ция Grafana/Loki.

- **Д314 [Т]** Три столпа наблюдаемости; четыре золотых сигнала; RED/USE. — SRE Book гл. 6 «Monitoring Distributed Systems» + статья Grafana «RED method».
- **Д315 [Т]** Prometheus: pull-модель, типы метрик (counter/gauge/histogram/summary), exporters, service discovery. — Док-ция prometheus.io (Concepts) + Nana «Prometheus Tutorial» (часть 1).
- **Д316 [П]** kube-prometheus-stack (Helm) в кластер: Prometheus + Grafana + Alertmanager + exporters; осмотрись в готовых дашбордах. — README чарта kube-prometheus-stack.
- **Д317 [Т+П]** PromQL: селекторы, rate/increase, агрегации, histogram_quantile. — PromLabs «PromQL training» (интерактив) + docs Querying basics.
- **Д318 [П]** PromQL-задачник: p95 латентности, error rate, CPU по подам — 10+ запросов, сохрани в notes/. — PromLabs + свой Prometheus.
- **Д319 [П]** Инструментируем NestJS: prom-client, /metrics — счётчик запросов, гистограмма латентности по маршрутам, одна бизнес-метрика; ServiceMonitor. — README prom-client + док-ция kube-prometheus-stack (ServiceMonitor).
- **Д320 [П]** Дашборд Grafana для сервиса: RPS, p50/p95/p99, error rate, ресурсы подов, статус PG. — Док-ция Grafana (Dashboards).
- **Д321 [Т]** SLI/SLO/SLA, error budget — язык SRE. — SRE Book гл. 4 «Service Level Objectives» (+ гл. 3 бегло).
- **Д322 [П]** SLO для своего сервиса (напр. 99,5% запросов < 300 мс/30 дней) + burn-rate алерты. — SRE Workbook гл. 5 «Alerting on SLOs» (sre.google).
- **Д323 [Т]** Философия алертинга: actionable alerts, борьба с alert fatigue. — Rob Ewaschuk «My Philosophy on Alerting» (гуглится как Google Doc; краткая версия — SRE Book гл. 6).
- **Д324 [П]** Alertmanager → Telegram: маршрутизация, группировка; алерты на error rate > 5% и недоступность; проверь боевым «сломом». — Док-ция Alertmanager (telegram_config).
- **Д325 [Т]** Логи: структурированный JSON, агрегация; Loki vs ELK — архитектурно. — Док-ция Grafana Loki (Overview) + статья «Loki vs Elasticsearch» (блог Grafana).
- **Д326 [П]** Loki + promtail (или Alloy) в кластер; NestJS на pino (JSON-логи). — Helm-чарт loki-stack + README nestjs-pino.
- **Д327 [П]** Корреляция: из всплеска ошибок на графике — в конкретные логи (derived fields/связка панелей). — Док-ция Grafana (Explore, data links).
- **Д328 [Т]** Трейсинг обзорно: OpenTelemetry — концепции (span, trace, context propagation), автоинструментирование Node. — opentelemetry.io/docs (Concepts + JS Getting Started, читать без внедрения).
- **Д329 [П]** Учебный инцидент: напарник/скрипт ломает сервис → алерт → диагностика → фикс → постмортем по шаблону (таймлайн, root cause, action items) в docs/. — Шаблон постмортема из SRE Book гл. 15.
- **Д330 [Т]** Философия SRE: главы 1–3 (в т.ч. error budget как договор между dev и ops). — SRE Book гл. 1–3.
- **Д331 [Т]** On-call и постмортемы без виноватых. — SRE Book гл. 11 «Being On-Call» + гл. 15 «Postmortem Culture».
- **Д332 [П]** Мини-экзамен: объясни вслух SLI/SLO/error budget, покажи и защити свой дашборд и алерты. — Диктофон.
- **Д333–335 [—]** Буфер модуля.

---

## МОДУЛЬ 11. Безопасность + Capstone (недели 68–72, Д336–357)

**Источники модуля:** OWASP Kubernetes Top 10; NSA/CISA «Kubernetes Hardening Guide» (выжимки); док-ция Trivy, SOPS, External Secrets; всё построенное ранее.

- **Д336 [Т]** Секреты правильно: чем плохи секреты в Git/образах; SOPS + age, External Secrets Operator, Secrets Manager. — README getsops/sops + док-ция external-secrets.io (обзор).
- **Д337 [П]** Внедри выбранный способ (SOPS в GitOps-репо или ESO + Secrets Manager) для всех секретов проекта. — Док-ция выбранного.
- **Д338 [Т]** K8s hardening: OWASP K8s Top 10 + выжимка NSA guide; что применимо к твоему кластеру. — owasp.org/www-project-kubernetes-top-ten.
- **Д339 [П]** Применяем: securityContext (runAsNonRoot, readOnlyRootFilesystem), NetworkPolicy default-deny, RBAC-ревизия. — Свой кластер.
- **Д340 [Т+П]** Supply chain: Trivy в оба пайплайна уже есть — добавь скан манифестов/IaC (trivy config), обнови базовые образы. — Док-ция Trivy.
- **Д341–342 [П]** Capstone: архитектура. Финальная диаграмма (draw.io/mermaid), список компонентов, решения и trade-off'ы (EKS vs k3s — честно с ценами) в README. — Всё своё.
- **Д343–345 [П]** Capstone: инфраструктура. Terraform с нуля до кластера одним apply + bootstrap-скрипт (ArgoCD, ingress, cert-manager). Три дня: сеть+кластер / аддоны / прогон с нуля. — Свой код.
- **Д346–347 [П]** Capstone: пайплайны. CI (Actions) начисто + Jenkinsfile-зеркало; CI обновляет тег в GitOps-репо. — Свой код.
- **Д348–349 [П]** Capstone: деплой. Helm-чарт финальный, ArgoCD-приложения dev/prod, TLS, секреты. — Свой код.
- **Д350–351 [П]** Capstone: наблюдаемость. kube-prometheus-stack + Loki + дашборд + SLO-алерты в Telegram — воспроизводимо (values в Git). — Свой код.
- **Д352 [П]** Docs: runbook «сервис упал — действия дежурного», SLO-документ, постмортем из М10 — в docs/. — Репозиторий.
- **Д353 [П]** README финальный: диаграмма, quick start, стек, решения; вычитка глазами «незнакомого инженера». — Репозиторий.
- **Д354 [П]** Демо: 2–3-минутное видео или GIF — коммит → автодеплой → метрики. — OBS/peek.
- **Д355 [П]** Генеральная репетиция: destroy всего → подъём с нуля по README. Что не поднялось по инструкции — чинится в инструкции. — Свой код.
- **Д356–357 [—]** Буфер. Плюс отрепетируй 5-минутный рассказ о проекте вслух.

---

## МОДУЛЬ 12. Поиск работы (с Д358, недели 73+)

Здесь план становится недельным ритмом, а не поурочным (2–3 часа в день сохраняются):

- **Пн [П]** Отклики: 10–15 вакансий (джун/мидл DevOps, Platform, Cloud Engineer), адаптация резюме под 2–3 ключевые. — LinkedIn, hh, локальные борды; резюме-ревью: r/EngineeringResumes wiki (принципы).
- **Вт [П]** Троблшутинг-форма: 1–2 сценария sadservers (Medium/Hard). — sadservers.com.
- **Ср [Т]** Банк вопросов: раздел из bregman-arie/devops-exercises (Linux → Networking → Docker → K8s → AWS, по кругу), отвечай вслух до подглядывания. — github.com/bregman-arie/devops-exercises.
- **Чт [П]** Мок-интервью (раз в 1–2 недели: pramp/знакомый инженер) или репетиция рассказа о capstone. — pramp.com.
- **Пт [П]** Разбор недели: вопросы с реальных собеседований → в notes/, закрытие пробелов.
- **Параллельно, 2 дня в неделю по 40–60 мин:** старт LeetCode — NeetCode Roadmap с Arrays & Hashing, easy-задачи (TS или Python). Это задел под бигтех-этап. — neetcode.io.

**После оффера** — переходишь в режим модуля 13 из основного курса: продакшен-опыт + 4–6 ч/нед подготовки к SRE-интервью бигтеха (NeetCode 150, SRE Workbook, Systems Performance Грегга, поведенческие истории). Когда дойдёшь — попроси меня, распишу поурочный план и для этого этапа.

---

## Как жить по этому плану

1. **Ритм важнее объёма.** 2 часа каждый будний день бьют 10 часов в воскресенье.
2. **Правило сдвига.** Отстал на неделю — не «нагоняй», просто сдвинь всё. План рассчитан с буферами именно под это.
3. **Метка «сделано».** Скопируй план в Notion/таблицу и отмечай дни — видимый прогресс лучший мотиватор на 16 месяцев.
4. **Английский — вне этих часов.** 3×30 мин в неделю разговорной практики с первого дня, это отдельная строка расписания.
5. **Пересборка раз в модуль.** Закончил модуль — 30 минут ретроспективы: что шло тяжело, где менять темп. План живой.
