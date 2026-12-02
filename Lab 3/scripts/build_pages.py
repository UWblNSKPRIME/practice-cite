"""Build the static HTML pages, preserving the six validated Lab2 cards.

Run from any directory: python scripts/build_pages.py
Output HTML has no CSS or JavaScript. This offline helper is not used by the site.
"""
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parents[1]

HEADER = '''  <a href="#main">Перейти до основного вмісту</a>
  <header id="top" class="site-header">
    <p><strong>Українське кіно</strong> — навчальний каталог</p>
    <p>Бабич Кирило, група ІН-42/2. Лабораторна робота №3.</p>
    <nav aria-label="Основна навігація">
      <ul>
        <li><a href="index.html">Каталог</a></li>
        <li><a href="details.html">Фільм «Мавка. Лісова пісня»</a></li>
        <li><a href="about.html">Про проєкт</a></li>
      </ul>
    </nav>
  </header>'''
FOOTER = '''  <footer id="contacts" class="site-footer">
    <p>Автор: Бабич Кирило, група ІН-42/2.</p>
    <p>© <time datetime="2026">2026</time> Навчальний проєкт «Українське кіно». Права на постери належать їхнім правовласникам.</p>
    <p><a href="about.html#contact">Навчальний контакт</a> · <a href="images/sources.md">Джерела зображень та умови використання</a> · <a href="#top">До початку сторінки</a></p>
  </footer>'''


def page(name, title, description, body):
    header = HEADER.replace(f'href="{name}"', f'href="{name}" aria-current="page"')
    html = f'''<!DOCTYPE html>
<html lang="uk">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="description" content="{description}">
  <meta name="author" content="Бабич Кирило">
  <title>{title} — Українське кіно</title>
  <link rel="icon" href="favicon.ico" type="image/x-icon">
</head>
<body>
{header}
  <main id="main" tabindex="-1">
{body}
  </main>
{FOOTER}
</body>
</html>
'''
    (ROOT / name).write_text(html, encoding="utf-8")


def build_catalog():
    source = (ROOT.parent / "Lab2/index.html").read_text(encoding="utf-8")
    cards = re.findall(r'<article class="card".*?</article>', source, re.S)
    assert len(cards) == 6, "Expected six original Lab2 cards"
    cards = [re.sub(r'(<h3[^>]*>)(.*?)(</h3>)', r'\1<a href="details.html">\2</a>\3', card).replace('assets/img/', 'images/') for card in cards]
    catalog = '\n'.join('<li>\n' + card + '\n</li>' for card in cards)
    filters = re.search(r'<section id="filters".*?</section>', source, re.S).group(0)
    filters = filters.replace('action="#catalog"', 'action="index.html#catalog"')
    author = re.search(r'<article id="about".*?</article>', source, re.S).group(0)
    author = author.replace('id="about"', 'id="author"').replace('assets/img/', 'images/')
    body = '''    <h1>Каталог українських фільмів</h1>
    <nav aria-label="Хлібні крихти"><ol><li aria-current="page">Каталог</li></ol></nav>
    <nav aria-label="На цій сторінці">
      <ul><li><a href="#author">Про автора</a></li><li><a href="#filters">Фільтри</a></li><li><a href="#catalog">Список фільмів</a></li></ul>
    </nav>
''' + author + '\n' + filters + '''
    <section id="catalog" aria-labelledby="catalog-title">
      <h2 id="catalog-title">Список фільмів</h2>
      <p>Усього: <data value="6">6 фільмів</data>.</p>
      <p><strong>Навчальне обмеження:</strong> поки всі назви карток ведуть на одну демонстраційну сторінку — фільм «Мавка. Лісова пісня». Окремі деталі кожного фільму з’являться після підключення даних.</p>
      <ul class="film-list">
''' + catalog + '\n      </ul>\n    </section>'
    page("index.html", "Каталог", "Каталог шести українських фільмів: жанри, роки, тривалість, сюжети та переходи до деталей.", body)


DETAILS = '''    <nav aria-label="Хлібні крихти">
      <ol><li><a href="index.html">Каталог</a></li><li><a href="index.html#film-3">Анімація</a></li><li aria-current="page">Мавка. Лісова пісня</li></ol>
    </nav>
    <h1>Мавка. Лісова пісня</h1>
    <nav aria-label="На цій сторінці">
      <ul>
        <li><a href="#poster">Постер</a></li>
        <li><a href="#description">Про фільм</a></li>
        <li><a href="#characteristics">Характеристики</a></li>
        <li><a href="#versions">Мовні версії</a></li>
      </ul>
    </nav>
    <figure id="poster">
      <picture>
        <source type="image/webp" srcset="images/mavka-361.webp 361w, images/mavka-723.webp 723w" sizes="361px">
        <img src="images/mavka-723.jpg" srcset="images/mavka-361.jpg 361w, images/mavka-723.jpg 723w" sizes="361px" alt="Постер українського мультфільму «Мавка. Лісова пісня»" title="Постер мультфільму 2023 року" width="361" height="511" fetchpriority="high">
      </picture>
      <figcaption>Промоційне зображення української анімації. <a href="https://commons.wikimedia.org/wiki/File:POSTER_MAVKA._THE_FOREST_SONG.png">Оригінал і відомості про права на Wikimedia Commons</a>.</figcaption>
    </figure>
    <section id="description" aria-labelledby="description-title">
      <h2 id="description-title">Про фільм</h2>
      <p><cite>Мавка. Лісова пісня</cite> — український повнометражний анімаційний фільм студії Animagrad, випущений у <time datetime="2023">2023 році</time>. В основі історії — мотиви драми-феєрії Лесі Українки <cite>Лісова пісня</cite> та української міфології. Це <em>вільна адаптація</em>, а не дослівне відтворення літературного твору.</p>
      <p>Мавка береже ліс та його мешканців. Зустріч із талановитим музикантом Лукашем відкриває для неї світ людей і нові почуття. Водночас прагнення людей отримати багатства лісу загрожує рівновазі між двома світами.</p>
      <p>Героїні доводиться обирати між особистим щастям та відповідальністю перед своєю спільнотою. <strong>Головна тема огляду — турбота про природу та наслідки власного вибору.</strong> Опис не розкриває фіналу.</p>
      <p>У каталозі фільм належить до категорії <mark>Анімація</mark>. Ознака «заплановано» стосується особистого списку перегляду автора, а не прокатного статусу картини.</p>
      <p>Довідкові джерела: <a href="https://mavka.ua/">офіційний сайт проєкту «Мавка»</a> та <a href="https://en.wikipedia.org/wiki/Mavka:_The_Forest_Song">стаття про мультфільм</a>.</p>
    </section>
    <section id="characteristics" aria-labelledby="characteristics-title">
      <h2 id="characteristics-title">Характеристики</h2>
      <dl>
        <dt>Назва</dt><dd>Мавка. Лісова пісня</dd>
        <dt>Категорія</dt><dd>Анімація</dd>
        <dt>Рік виходу</dt><dd><time datetime="2023">2023</time></dd>
        <dt>Тривалість</dt><dd><data value="99">99 хвилин</data></dd>
        <dt>Короткий опис</dt><dd>Берегиня лісу Мавка знайомиться з музикантом Лукашем і намагається примирити світ природи зі світом людей.</dd>
        <dt>Статус у списку автора</dt><dd>Заплановано; фільм ще не позначено як переглянутий.</dd>
        <dt>Країна виробництва</dt><dd>Україна</dd>
        <dt>Студія</dt><dd>Animagrad</dd>
      </dl>
    </section>
    <section id="versions" aria-labelledby="versions-title">
      <h2 id="versions-title">Мовні версії</h2>
      <p id="versions-note">Наведено приклади мовних версій одного повнометражного фільму. Рік і довідкова тривалість належать самому фільму, а не даті місцевого релізу чи конкретному виданню. Тривалість окремих прокатних копій може відрізнятися.</p>
      <table aria-describedby="versions-note">
        <caption>Порівняння мовних версій мультфільму «Мавка. Лісова пісня»</caption>
        <thead>
          <tr><th scope="col">Мовна версія</th><th scope="col">Рік фільму</th><th scope="col">Довідкова тривалість</th></tr>
        </thead>
        <tbody>
          <tr><th scope="row">Українська</th><td><time datetime="2023">2023</time></td><td><data value="99">99 хв</data></td></tr>
          <tr><th scope="row">Англійська</th><td><time datetime="2023">2023</time></td><td><data value="99">99 хв</data></td></tr>
          <tr><th scope="row">Польська</th><td><time datetime="2023">2023</time></td><td><data value="99">99 хв</data></td></tr>
        </tbody>
      </table>
      <p>На відміну від списку характеристик, тут можна порівнювати кілька версій за однаковими стовпцями. Каталог не надає доступу до копій фільму.</p>
    </section>
    <p><a href="about.html#overview">Переглянути навчальний відеоогляд про «Мавку»</a>.</p>
    <p><a href="index.html#film-3">Повернутися до картки «Мавка. Лісова пісня» в каталозі</a>.</p>'''

ABOUT = '''    <nav aria-label="Хлібні крихти">
      <ol><li><a href="index.html">Каталог</a></li><li aria-current="page">Про проєкт</li></ol>
    </nav>
    <h1>Про проєкт «Українське кіно»</h1>
    <p>Мета каталогу — зібрати короткі відомості про українські фільми та навчитися будувати доступний багатосторінковий сайт засобами <abbr title="HyperText Markup Language, мова гіпертекстової розмітки">HTML</abbr>5. Це продовження лабораторної роботи №2, виконане <strong>без CSS і JavaScript</strong>.</p>
    <nav aria-label="На цій сторінці">
      <ul>
        <li><a href="#guide">Як користуватися каталогом</a></li>
        <li><a href="#plans">Плани розвитку</a></li>
        <li><a href="#overview">Відеоогляд</a></li>
        <li><a href="#faq">Часті запитання</a></li>
        <li><a href="#contact">Контакт автора</a></li>
      </ul>
    </nav>
    <section id="guide" aria-labelledby="guide-title">
      <h2 id="guide-title">Як користуватися каталогом</h2>
      <ol>
        <li>Відкрийте <a href="index.html#catalog">список фільмів</a> і прочитайте назви та короткі описи.</li>
        <li>Перегляньте жанр, рік виходу, тривалість і статус у картці.</li>
        <li>Натисніть назву картки, щоб перейти на демонстраційну сторінку фільму «Мавка. Лісова пісня».</li>
        <li>На сторінці деталей перейдіть до характеристик або таблиці через меню «На цій сторінці».</li>
        <li>Поверніться до каталогу через основне меню або посилання під описом фільму.</li>
      </ol>
      <p>Поки всі картки відкривають один приклад деталей. Форма фільтрів є макетом і не змінює список.</p>
    </section>
    <section id="plans" aria-labelledby="plans-title">
      <h2 id="plans-title">Можливості наступних робіт</h2>
      <ul>
        <li>Адаптивне оформлення за допомогою CSS.</li>
        <li>Пошук за назвою, фільтрація за жанром і статусом перегляду.</li>
        <li>Сортування за роком виходу та тривалістю.</li>
        <li>Завантаження фільмів із <abbr title="Representational State Transfer Application Programming Interface">REST API</abbr> та окремі деталі кожного запису.</li>
        <li>Форми реєстрації, входу та персональний список перегляду.</li>
        <li>Спільні шаблони шапки, меню й підвалу замість ручного дублювання.</li>
      </ul>
    </section>
    <section id="overview" aria-labelledby="overview-title">
      <h2 id="overview-title">Навчальний відеоогляд «Мавки»</h2>
      <p id="overview-description">Власний 18-секундний графічний огляд: три титри про фільм, його героїв і тему вибору. <strong>Відео без звуку</strong>, без кадрів оригінального мультфільму та без сторонньої музики. Це не офіційний трейлер.</p>
      <figure>
        <video controls width="640" height="360" preload="metadata" poster="media/overview.jpg" aria-labelledby="overview-title" aria-describedby="overview-description">
          <source src="media/overview.webm" type="video/webm">
          <source src="media/overview.mp4" type="video/mp4">
          <track kind="captions" src="media/overview.uk.vtt" srclang="uk" label="Українська — текст титрів" default>
          <p>Браузер не підтримує вбудоване відео. <a href="media/overview.mp4">Завантажити відеоогляд у MP4</a> або <a href="#transcript">прочитати текстову версію огляду</a>.</p>
        </video>
        <figcaption>Графічний відеоогляд, створений спеціально для цієї лабораторної роботи. Два формати: WebM і MP4.</figcaption>
      </figure>
      <p><a href="media/overview.mp4" download>Завантажити MP4</a> · <a href="media/overview.webm" download>Завантажити WebM</a> · <a href="media/overview.uk.vtt">Відкрити текстову доріжку WebVTT</a>.</p>
      <section id="transcript" aria-labelledby="transcript-title">
        <h3 id="transcript-title">Текстова версія відео</h3>
        <ol>
          <li><time datetime="PT0S">00:00</time>–<time datetime="PT6S">00:06</time>: «Мавка. Лісова пісня». Українська анімація, 2023 рік. Тривалість фільму — 99 хвилин.</li>
          <li><time datetime="PT6S">00:06</time>–<time datetime="PT12S">00:12</time>: Мавка береже ліс. Музикант Лукаш відкриває їй світ людей.</li>
          <li><time datetime="PT12S">00:12</time>–<time datetime="PT18S">00:18</time>: Кохання та відповідальність. Чи можна зберегти гармонію двох світів?</li>
        </ol>
        <p>На тлі кожного титру — умовні силуети дерев і місяць. Звуковий супровід відсутній; уся змістова інформація наведена вище.</p>
      </section>
      <p>Вихідні матеріали та умови використання: <a href="media/sources.md">опис створення відео</a>. Для перевірки субтитрів відкривайте сайт через локальний HTTP-сервер: браузер може обмежувати завантаження WebVTT через <code>file://</code>.</p>
    </section>
    <section id="faq" aria-labelledby="faq-title">
      <h2 id="faq-title">Часті запитання</h2>
      <details name="faq" open>
        <summary>Чому сторінки не мають стилів?</summary>
        <p>У цій роботі перевіряється змістова структура HTML. Оформлення CSS буде додано в наступних темах.</p>
      </details>
      <details name="faq">
        <summary>Чому всі картки відкривають «Мавку»?</summary>
        <p>Це дозволене завданням навчальне спрощення. Після підключення JavaScript і даних сторінка деталей відображатиме обраний фільм.</p>
      </details>
      <details name="faq">
        <summary>Як користуватися сайтом із клавіатури?</summary>
        <p>Tab переходить до наступного інтерактивного елемента, Shift+Tab — до попереднього. Enter активує посилання, Enter або пробіл розгортає запитання. Перший пункт дозволяє перейти безпосередньо до основного вмісту.</p>
      </details>
      <details name="faq">
        <summary>Чи можна використовувати всі постери без дозволу?</summary>
        <p>Ні. Вікіпедія містить і невільні зображення. <a href="images/sources.md">Джерела та застереження щодо прав на постери</a> потрібно перевірити перед публікацією. Власне навчальне відео не використовує цих постерів.</p>
      </details>
    </section>
    <section id="contact" aria-labelledby="contact-title">
      <h2 id="contact-title">Навчальний контакт автора</h2>
      <address>
        <p>Бабич Кирило, група ІН-42/2.</p>
        <p>Email для демонстрації розмітки: <a href="mailto:kyrylo.babych@example.com">kyrylo.babych@example.com</a>.</p>
      </address>
      <p>Домен <code>example.com</code> використано лише як навчальний приклад. Це не справжня скринька автора; перед публікацією її потрібно замінити власною адресою.</p>
    </section>'''


def main():
    build_catalog()
    page("details.html", "Мавка. Лісова пісня", "Сюжет Мавки, характеристики, постер у WebP та JPEG і порівняння мовних версій українського мультфільму.", DETAILS)
    page("about.html", "Про проєкт", "Інструкція користування каталогом, плани розвитку, власний відеоогляд Мавки, відповіді на запитання та контакт автора.", ABOUT)
    print("Generated three static pages from shared navigation and original Lab2 cards.")


if __name__ == "__main__":
    main()
