#!/usr/bin/env python3
"""Generates index.html. Edit texts and prices here, then run: python3 build.py
Every text is given in three languages, in this order: Russian, Ukrainian, English."""
from html import escape
from urllib.parse import quote
from pathlib import Path

SITE = "https://tatianapanova.github.io/"
TG = "https://t.me/tatifomichova"
IG = "https://www.instagram.com/tatiii_panova"
BOT = "https://t.me/RestartClub_womencircle_bot"
PRICE = dict(session="1 777 €", journey="17 777 €", more1="977 €", more2="1 977 €", club="25 €", black="333 €")
PRICE = {k: v.replace(" ", "\u00a0") for k, v in PRICE.items()}
LANGS = ("ru", "uk", "en")

def data(prefix, texts):
    return " ".join(f'data-{prefix}{l}="{escape(x)}"' for l, x in zip(LANGS, texts, strict=True))
def t(tag, ru, uk, en, attrs=""):
    return f'<{tag} {attrs} {data("", (ru, uk, en))}>{ru}</{tag}>'
def tg(label, msg, cls="btn"):
    urls = [f"{TG}?text={quote(m)}" for m in msg]
    return t("a", *label, f'class="{cls}" target="_blank" rel="noopener" href="{urls[0]}" {data("href-", urls)}')
def ext(label, url, cls="link"):
    return t("a", *label, f'class="{cls}" target="_blank" rel="noopener" href="{url}"')
def ticks(*items):
    return '<ul class="ticks">' + "".join(t("li", *i) for i in items) + "</ul>"
def img(name, w, h, *alt, lazy=True):
    return f'<img src="img/{name}.webp" width="{w}" height="{h}" alt="{escape(alt[0])}" {data("alt-", alt)}{" loading=lazy" if lazy else " fetchpriority=high"}>'
def week(n, name, *text):
    return f'<li><div class="num">{n}</div><h3 lang="en">{name}</h3>{t("p", *text)}</li>'
def date(until, d, title, text, msg):
    return (f'<li data-until="{until}"><time datetime="{until}">{d}</time><div>{t("h3", *title)}{t("p", *text)}</div>'
            + tg(("Занять место", "Зайняти місце", "Save my place"), msg, "link") + "</li>")

CHANNELS = ("Telegram, WhatsApp или Zoom", "Telegram, WhatsApp або Zoom", "Telegram, WhatsApp or Zoom")
PRIVATE = ("Личный бренд, своё дело и видимость", "Особистий бренд, своя справа і видимість", "Personal brand, business and visibility")

html = f"""<!DOCTYPE html>
<html lang="ru">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Tatiana Panova</title>
<meta name="description" content="Татьяна Панова, основательница Women Circle. Личные сессии, сопровождение, закрытый клуб RESTART и женские круги.">
<link rel="canonical" href="{SITE}">
<link rel="alternate" hreflang="ru" href="{SITE}?lang=ru"><link rel="alternate" hreflang="uk" href="{SITE}?lang=uk"><link rel="alternate" hreflang="en" href="{SITE}?lang=en"><link rel="alternate" hreflang="x-default" href="{SITE}">
<meta property="og:title" content="Tatiana Panova">
<meta property="og:description" content="Women Circle · RESTART Club · Personal sessions">
<meta property="og:type" content="website"><meta property="og:url" content="{SITE}">
<meta property="og:image" content="{SITE}img/og.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#0c0a09">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='16' fill='%23962733'/%3E%3Cpath d='M9 10h14M16 10v13' stroke='%23f4efe8' stroke-width='2.4'/%3E%3C/svg%3E">
<link rel="stylesheet" href="fonts.css"><link rel="stylesheet" href="style.css?v=5">
</head>
<body>
<header id="head"><a href="#top">Tatiana Panova</a>
<nav>{t("a","Сессии","Сесії","Sessions",'href="#sessions"')}{t("a","Проект","Проєкт","Project",'href="#more"')}{t("a","Клуб","Клуб","Club",'href="#club"')}{t("a","Встречи","Зустрічі","Gatherings",'href="#dates"')}{t("a","Связаться","Контакт","Contact",'href="#contact"')}</nav>
<div id="lang" role="group" aria-label="Language"><button data-set="uk" aria-label="Українська">UA</button><button data-set="ru" aria-label="Русский">RU</button><button data-set="en" aria-label="English">EN</button></div></header>

<main>
<section class="hero" id="top">
<figure>{img("hero",1200,1600,"Татьяна Панова улыбается, белый костюм на тёмном фоне","Тетяна Панова усміхається, білий костюм на темному тлі","Tatiana Panova smiling in a white suit on a dark background",lazy=False)}</figure>
<div><h1><span>Tatiana</span><span>Panova</span></h1>
{t("p","Жизнь, в&nbsp;которой возможно всё. И&nbsp;Вы в&nbsp;ней настоящая.","Життя, в&nbsp;якому можливо все. І&nbsp;Ви в&nbsp;ньому справжня.","A life where everything is possible. And You, in it, entirely Yourself.",'class="lead"')}
<div class="row">{tg(("Написать Татьяне","Написати Тетяні","Write to Tatiana"),("Здравствуйте, Татьяна! Хочу познакомиться и узнать о работе с Вами.","Вітаю, Тетяно! Хочу познайомитися й дізнатися про роботу з Вами.","Hello Tatiana! I would like to meet You and learn about working with You."),"btn light")}{t("a","Выбрать свой формат","Обрати свій формат","Find Your format",'class="link" href="#sessions"')}</div></div>
</section>

<section class="about">
<figure>{img("shell",1200,1600,"Татьяна на фоне большой белой раковины","Тетяна на тлі великої білої мушлі","Tatiana in front of a large white shell")}</figure>
<div>{t("h2","Я работаю с&nbsp;теми, кто готов к&nbsp;большему","Я працюю з&nbsp;тими, хто готовий до&nbsp;більшого","I work with those who are ready for more")}
{t("p","Я основательница международного сообщества Women Circle, эксперт по личному бренду, автор проектов, бранчей и ретритов. Помогаю женщинам запускать своё дело, создавать сильные сообщества, становиться заметными и увеличивать доход.","Я засновниця міжнародної спільноти Women Circle, експертка з особистого бренду, авторка проєктів, бранчів і ретритів. Допомагаю жінкам запускати свою справу, створювати сильні спільноти, ставати помітними та збільшувати дохід.","I am the founder of the international Women Circle community, a personal brand expert, and the author of projects, brunches and retreats. I help women launch their own work, build strong communities, become visible and grow their income.")}
{t("p","Мой подход не только о стратегии. Он о состоянии, глубине и честности с собой. О лёгкости и внутренней опоре.","Мій підхід не лише про стратегію. Він про стан, глибину й чесність із собою. Про легкість і внутрішню опору.","My approach goes beyond strategy. It is about Your state, depth and honesty with Yourself. About lightness and inner strength.")}
{t("p","Я знаю, как это: чувствовать, что внутри есть больше. И знаю, как воплотить это в реальность.","Я знаю, як це: відчувати, що всередині є більше. І знаю, як втілити це в реальність.","I know how it feels to sense there is more inside You. And I know how to bring it into reality.",'class="say"')}
<div class="facts"><div><b>10+</b>{t("span","лет опыта","років досвіду","years of experience")}</div><div><b>700+</b>{t("span","проведённых событий","проведених подій","events hosted")}</div><div><b>100</b>{t("span","стран мира","країн світу","countries visited")}</div></div>
</div></section>

<section class="mani"><img src="img/motion.webp" alt="" loading="lazy">
<div>{t("p","Больше&nbsp;свободы. Больше&nbsp;возможностей. Больше&nbsp;Себя настоящей.","Більше&nbsp;свободи. Більше&nbsp;можливостей. Більше&nbsp;Себе справжньої.","More freedom. More possibility. More of the real You.")}
{t("p","Возможно, Вы здесь не случайно. Возможно, это тот самый момент, когда стоит выбрать большее.","Можливо, Ви тут не випадково. Можливо, це саме той момент, коли варто обрати більше.","Perhaps You are not here by accident. Perhaps this is the moment to choose more.")}</div></section>

<section class="sessions" id="sessions">{t("h2","Наедине с&nbsp;Татьяной","Наодинці з&nbsp;Тетяною","One to one with Tatiana")}
{t("p","Индивидуальная работа над Вашими целями. Ваш вопрос, Ваш масштаб, Ваш темп.","Індивідуальна робота над Вашими цілями. Ваше питання, Ваш масштаб, Ваш темп.","Individual work on Your goals. Your question, Your scale, Your pace.")}
<article class="offer"><figure>{img("laugh",1200,1600,"Татьяна смеётся в солнечном свете","Тетяна сміється в сонячному світлі","Tatiana laughing in the sunlight")}</figure><div>
{t("h3","Личная сессия","Особиста сесія","Personal session")}
{t("p","Одна встреча, чтобы услышать себя, назвать своё желание по имени и увидеть следующий шаг.","Одна зустріч, щоб почути себе, назвати своє бажання на ім’я і побачити наступний крок.","One meeting to hear Yourself, call Your desire by its name and see the next step.")}
{ticks(("1 онлайн-встреча, 1–2 часа","1 онлайн-зустріч, 1–2 години","1 online meeting, 1–2 hours"),CHANNELS,PRIVATE)}
<div class="price">{PRICE['session']}</div>
{tg(("Записаться на сессию","Записатися на сесію","Book a session"),("Здравствуйте, Татьяна! Хочу записаться на личную сессию.","Вітаю, Тетяно! Хочу записатися на особисту сесію.","Hello Tatiana! I would like to book a personal session."))}</div></article>
<article class="offer"><figure>{img("mentoring",1152,2048,"Крупный портрет Татьяны","Великий портрет Тетяни","Close portrait of Tatiana")}</figure><div>
{t("h3","Личное сопровождение","Особистий супровід","Personal mentoring")}
{t("p","Месяц рядом. От внутреннего разрешения до решений, которые меняют Вашу жизнь и Ваше дело.","Місяць поруч. Від внутрішнього дозволу до рішень, які змінюють Ваше життя і Вашу справу.","A month side by side. From inner permission to the decisions that change Your life and Your work.")}
{ticks(("5 онлайн-встреч по 1–2 часа","5 онлайн-зустрічей по 1–2 години","5 online meetings, 1–2 hours each"),("1 месяц личного сопровождения","1 місяць особистого супроводу","1 month of personal support"),CHANNELS,PRIVATE)}
<div class="price">{PRICE['journey']}</div>
{tg(("Обсудить сопровождение","Обговорити супровід","Discuss mentoring"),("Здравствуйте, Татьяна! Хочу обсудить личное сопровождение.","Вітаю, Тетяно! Хочу обговорити особистий супровід.","Hello Tatiana! I would like to discuss personal mentoring."),"btn light")}</div></article>
</section>

<section class="big" id="more"><figure>{img("crimson",1080,1436,"Портрет Татьяны у красной стены","Портрет Тетяни біля червоної стіни","Portrait of Tatiana by a red wall")}</figure><div>
{t("h2","Больше","Більше","More")}
{t("p","Онлайн-практикум для тех, кто разрешает себе большее сейчас, а не когда-нибудь потом. О смелых желаниях и о ценности, которую не нужно доказывать.","Онлайн-практикум для тих, хто дозволяє собі більше зараз, а не колись потім. Про сміливі бажання і про цінність, яку не потрібно доводити.","An online practicum for those who allow themselves more now, not someday. About bold desires and a worth that needs no proof.")}
<div class="tier">{t("h3","Разрешение","Дозвіл","Permission")}
{ticks(("1 прямой эфир с практикой, 2–3 часа","1 прямий ефір із практикою, 2–3 години","1 live session with practice, 2–3 hours"),("Запись доступна 1 месяц","Запис доступний 1 місяць","Recording available for 1 month"))}
<div class="price">{PRICE['more1']}</div>{tg(("Выбрать «Разрешение»","Обрати «Дозвіл»","Choose Permission"),("Здравствуйте, Татьяна! Хочу в проект «Больше», формат «Разрешение».","Вітаю, Тетяно! Хочу в проєкт «Більше», формат «Дозвіл».","Hello Tatiana! I would like to join the More project, Permission format."),"btn light")}</div>
<div class="tier">{t("h3","Погружение","Занурення","Immersion")}
{ticks(("2 прямых эфира с практикой, по 2–3 часа","2 прямі ефіри з практикою, по 2–3 години","2 live sessions with practice, 2–3 hours each"),("Работа в группе и обратная связь Татьяны","Робота в групі та зворотний зв’язок Тетяни","Group work and feedback from Tatiana"),("Записи доступны 1 месяц","Записи доступні 1 місяць","Recordings available for 1 month"))}
<div class="price">{PRICE['more2']}</div>{tg(("Выбрать «Погружение»","Обрати «Занурення»","Choose Immersion"),("Здравствуйте, Татьяна! Хочу в проект «Больше», формат «Погружение».","Вітаю, Тетяно! Хочу в проєкт «Більше», формат «Занурення».","Hello Tatiana! I would like to join the More project, Immersion format."),"btn light")}</div>
</div></section>

<section class="club" id="club"><figure>{img("stairs",1366,2048,"Татьяна поднимается по лестнице в тёплом свете","Тетяна піднімається сходами в теплому світлі","Tatiana walking up a staircase in warm light")}</figure>
<div class="top">{t("h2","RESTART. Ваша новая глава начинается с&nbsp;Вас","RESTART. Ваш новий розділ починається з&nbsp;Вас","RESTART. Your new chapter begins with You")}
{t("p","Закрытое онлайн-пространство для женщин. 31 день, который Вы посвящаете Себе: своим желаниям, своей энергии, своему будущему. Старт 1&nbsp;января 2027.","Закритий онлайн-простір для жінок. 31 день, який Ви присвячуєте Собі: своїм бажанням, своїй енергії, своєму майбутньому. Старт 1&nbsp;січня 2027.","A private online space for women. 31 days devoted to You: Your desires, Your energy, Your future. Starts 1&nbsp;January 2027.")}</div>
<ol class="weeks">
{week(1,"Yourself","Самоценность, уверенность, личные границы и внутренние опоры.","Самоцінність, упевненість, особисті межі та внутрішні опори.","Self-worth, confidence, personal boundaries and inner strength.")}
{week(2,"Your energy","Тело и ресурс. Медитации, дыхание и забота о Себе.","Тіло і ресурс. Медитації, дихання і турбота про Себе.","Body and vitality. Meditation, breath and self-care.")}
{week(3,"Your mindset","Деньги, мышление, убеждения и страхи, которые мешают идти вперёд.","Гроші, мислення, переконання і страхи, які заважають рухатися вперед.","Money, thinking, and the beliefs and fears that hold You back.")}
{week(4,"Your future","Цели, желания и план действий. Образ Вашей новой реальности.","Цілі, бажання і план дій. Образ Вашої нової реальності.","Goals, desires and a plan. A vision of Your new reality.")}
</ol>
<div class="join"><div class="price" data-until="2026-12-25">{PRICE['club']}</div>
<div class="inside">{t("p","Цена до 25 декабря, или 117&nbsp;zł.","Ціна до 25 грудня, або 117&nbsp;zł.","Price until 25 December, or 117&nbsp;zł.",'data-until="2026-12-25"')}
{t("p","4 эфира с приглашёнными экспертами, подкасты, практики, дневник RESTART и поддерживающее женское окружение.","4 ефіри із запрошеними експертами, подкасти, практики, щоденник RESTART і підтримка жіночого кола.","4 live sessions with guest experts, podcasts, practices, the RESTART journal and a supportive circle of women.")}</div>
{ext(("Вступить в клуб","Приєднатися до клубу","Join the club"),BOT,"btn")}</div></section>

<div class="strip" tabindex="0" role="region" aria-label="Tatiana Panova, photos">{img("gold",1152,2048,"Татьяна в золотом свете","Тетяна в золотому світлі","Tatiana in golden light")}{img("mono",1152,2048,"Чёрно-белый портрет Татьяны","Чорно-білий портрет Тетяни","Black and white portrait of Tatiana")}{img("profile",1080,1436,"Татьяна в профиль","Тетяна у профіль","Tatiana in profile")}{img("candles",1200,1799,"Татьяна на лестнице со свечами","Тетяна на сходах зі свічками","Tatiana on a staircase with candles")}{img("garden",1200,1600,"Татьяна в саду","Тетяна в саду","Tatiana in a garden")}{img("direct",1200,1600,"Татьяна в белом костюме смотрит в камеру","Тетяна в білому костюмі дивиться в камеру","Tatiana in a white suit looking into the camera")}{img("halo",1152,2048,"Солнце в кудрях Татьяны","Сонце в кучерях Тетяни","Sunlight in Tatiana’s curls")}{img("sofa",1200,1600,"Татьяна на диване","Тетяна на дивані","Tatiana on a sofa")}{img("sun",1200,1600,"Татьяна смеётся на солнце","Тетяна сміється на сонці","Tatiana laughing in the sun")}</div>

<section class="dates" id="dates">{t("h2","Встретимся вживую","Зустріньмося наживо","Let us meet in person")}
<ol>
{date("2026-12-21","21.12",("Женский круг «Живая Я»","Жіноче коло «Жива Я»","Women’s circle “The Living Me”"),
("Круг в день зимнего солнцестояния ведёт Татьяна. Практики завершения, церемония благодарности и 21 желание. Варшава, Eneryoga Studio, 14:00–16:00.","Коло в день зимового сонцестояння веде Тетяна. Практики завершення, церемонія вдячності та 21 бажання. Варшава, Eneryoga Studio, 14:00–16:00.","A winter solstice circle led by Tatiana. Practices of completion, a gratitude ceremony and 21 wishes. Warsaw, Eneryoga Studio, 14:00–16:00."),
("Здравствуйте, Татьяна! Хочу на женский круг «Живая Я» 21 декабря.","Вітаю, Тетяно! Хочу на жіноче коло «Жива Я» 21 грудня.","Hello Tatiana! I would like to join the women’s circle on 21 December."))}
{date("2026-12-31","31.12",("Big New Year’s Party",)*3,
("Новый год вместе с Women Circle. Подробности в личных сообщениях.","Новий рік разом із Women Circle. Деталі в особистих повідомленнях.","New Year’s Eve with Women Circle. Details by direct message."),
("Здравствуйте, Татьяна! Расскажите, пожалуйста, о вечеринке 31 декабря.","Вітаю, Тетяно! Розкажіть, будь ласка, про вечірку 31 грудня.","Hello Tatiana! Please tell me about the party on 31 December."))}
<li><time>2027</time><div>{t("h3","Следующие круги","Наступні кола","The next circles")}{t("p","Новые даты Татьяна объявляет в Instagram.","Нові дати Тетяна оголошує в Instagram.","Tatiana announces new dates on Instagram.")}</div>{ext(("Открыть Instagram","Відкрити Instagram","Open Instagram"),IG)}</li>
</ol></section>

<section class="black" id="black"><figure>{img("gold",1152,2048,"Татьяна с закрытыми глазами в тёплом свете свечей","Тетяна із заплющеними очима в теплому світлі свічок","Tatiana with eyes closed in warm candlelight")}</figure><div>
{t("h2","Сессии чёрной магии","Сесії чорної магії","Black magic sessions")}
{t("p","Индивидуальная сессия о&nbsp;внутренних блоках: страхах и&nbsp;убеждениях, которые Вас сдерживают, и&nbsp;о&nbsp;том, как превратить их в&nbsp;силу.","Індивідуальна сесія про внутрішні блоки: страхи й переконання, які Вас стримують, і&nbsp;про те, як перетворити їх на&nbsp;силу.","An individual session on inner blocks: the fears and beliefs that hold You back, and how to turn them into strength.")}
{t("p","Вашей тьмы не нужно бояться. В&nbsp;ней отдыхает Ваш свет.","Вашої темряви не треба боятися. У&nbsp;ній відпочиває Ваше світло.","There is no need to fear Your darkness. It is where Your light rests.",'class="say"')}
{ticks(("1 встреча, 1–2 часа","1 зустріч, 1–2 години","1 meeting, 1–2 hours"),CHANNELS)}
<div class="price">{PRICE['black']}</div>
{tg(("Записаться на сессию","Записатися на сесію","Book a session"),("Здравствуйте, Татьяна! Хочу записаться на сессию чёрной магии.","Вітаю, Тетяно! Хочу записатися на сесію чорної магії.","Hello Tatiana! I would like to book a black magic session."),"link")}</div></section>

<section class="after"><div>{t("h2","Что просыпается внутри","Що прокидається всередині","What awakens within")}
<ul>{t("li","Вкус к&nbsp;жизни","Смак до&nbsp;життя","A taste for life")}{t("li","Уверенность в&nbsp;себе","Упевненість у&nbsp;собі","Confidence in Yourself")}{t("li","Решения из внутреннего «да»","Рішення з&nbsp;внутрішнього «так»","Decisions made from an inner “yes”")}{t("li","Тепло и&nbsp;энергия в&nbsp;теле","Тепло й&nbsp;енергія в&nbsp;тілі","Warmth and energy in the body")}{t("li","Ясность, куда идти дальше","Ясність, куди йти далі","Clarity on where to go next")}{t("li","Смелость быть видимой","Сміливість бути видимою","The courage to be seen")}</ul>
{t("small","Опыт каждой женщины индивидуален. Сессии и практики не заменяют медицинскую или психологическую помощь.","Досвід кожної жінки індивідуальний. Сесії та практики не замінюють медичної чи психологічної допомоги.","Every woman’s experience is individual. Sessions and practices do not replace medical or psychological care.")}</div>
<figure>{img("smile",1200,1600,"Татьяна улыбается, солнце в волосах","Тетяна усміхається, сонце у волоссі","Tatiana smiling, sun in her hair")}</figure></section>

<section class="contact" id="contact"><div>{t("h2","Расскажите мне о&nbsp;Себе","Розкажіть мені про&nbsp;Себе","Tell me about Yourself")}
{t("p","Я лично читаю каждое сообщение. Напишите мне в Telegram, чего Вы хотите на самом деле. С этого и начнём.","Я особисто читаю кожне повідомлення. Напишіть мені в Telegram, чого Ви насправді хочете. Із цього й почнемо.","I personally read every message. Write to me on Telegram about what You truly want. We will start there.")}
<div class="row">{tg(("Написать в Telegram","Написати в Telegram","Message on Telegram"),("Здравствуйте, Татьяна! Хочу рассказать Вам о себе.","Вітаю, Тетяно! Хочу розповісти Вам про себе.","Hello Tatiana! I would like to tell You about myself."))}<a class="link" target="_blank" rel="noopener" href="{IG}">Instagram @tatiii_panova</a></div></div>
<a class="qr" href="{TG}" target="_blank" rel="noopener"><img src="img/telegram-qr.png" width="400" height="400" alt="Telegram QR" loading="lazy">@tatifomichova</a></section>
</main>
<footer><span>© 2026 Tatiana Panova</span><a class="link" target="_blank" rel="noopener" href="https://www.instagram.com/womencircle.warsaw">Women Circle Warsaw</a><a class="link" target="_blank" rel="noopener" href="https://www.instagram.com/womencircle.barcelona">Women Circle Barcelona</a><a class="credit" href="mailto:tastefulwebdesign@proton.me?subject=A%20page%20like%20that">tastefulwebdesign@proton.me{t("span","Хотите такую же страницу? Напишите мне.","Бажаєте таку саму сторінку? Напишіть мені.","Would You like a page like that? Contact me.",'class="tip"')}</a>{t("a","Политика конфиденциальности","Політика конфіденційності","Privacy policy",'class="link priv" href="privacy.html"')}</footer>
<script src="main.js"></script>
<script type="module" src="track.js"></script>
</body></html>"""
Path(__file__).with_name("index.html").write_text(html, encoding="utf-8")
