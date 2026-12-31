# Channel Lab web

Statický web Channel Lab v angličtině a češtině. Čisté HTML, CSS a JavaScript: žádný framework, žádný build, žádné závislosti.

Náhled: https://jkaizr.github.io/channel-lab-web-demo/ (anglicky) a https://jkaizr.github.io/channel-lab-web-demo/cs/ (česky)

## Spuštění

```bash
python3 -m http.server 8000
```

Pak otevřít http://localhost:8000/. Odkazy a cesty k souborům jsou relativní, web běží v kořeni domény i v podsložce. Výjimkou jsou stránky 404 (viz níže).

## Struktura

```
index.html                 homepage anglicky
vision/ science/ portfolio/ people/ media/ contact/ privacy/ cookies/
                           podstránky anglicky, firmy jsou v portfolio/<firma>/
cs/                        totéž česky
404.html, cs/404.html      chybové stránky
assets/css/                site.css je společný základ, subpages.css společný pro podstránky,
                           nav, footer a buttons-and-headings jsou společné části,
                           ostatní soubory patří stránce podle názvu
assets/js/                 site.js a nav.js jsou na všech stránkách, ostatní podle názvu stránky
assets/fonts/              Lufga (nadpisy) a Inter (text)
assets/brand/              loga firem, favicony
assets/img/                fotky podle místa na webu
assets/og/                 obrázky pro sdílení na sociálních sítích
assets/press/              náhledy článků, loga médií, press kity (ZIP)
```

Homepage má svoje styly a skript přímo v `index.html`, úvod s obíhajícími fotkami je v `home-hero.css` a `home-hero.js`.

## Obrázky

Název anglicky popisuje, co na obrázku je. Číslo na konci je šířka v pixelech (`neurona-team-1200.webp`), portréty jsou podle příjmení. Styly vybírají fotky firem podle složky `/img/ventures/`, při přesunu je potřeba upravit i je.

Za adresami souborů je `?v=` s otiskem obsahu. Při změně souboru hodnotu změňte, jinak si prohlížeče nechají starou verzi.

## Ikony

V `assets/icons` jsou původní soubory ikon i s licencemi: `lucide/` (Lucide 1.98.0, lucide.dev, licence ISC) a `remix/` (Remix Icon 4.6.0, remixicon.com, Apache 2.0) pro LinkedIn, protože Lucide loga firem nemá. Do stránek jsou vložené přímo jako SVG beze změny tvaru, nastavená je jen velikost a čára 1,5 px. Novou ikonu berte ze stejné sady, soubor uložte sem a nic nekreslete.

Šipka vede na obsah, zobáček posouvá carousely. Šipky u odkazů a zobáček u výběru jsou v `site.css` (`--arrow`, `--arrow-left`, `--chevron`). Menu a plus u otázek se po otevření přetočí.

## Přepnutí na ostrý provoz

Web je teď schovaný před vyhledávači a odkazuje na adresu náhledu. Před spuštěním:

1. Ve všech souborech `.html` a v `sitemap.xml` nahradit `https://jkaizr.github.io/channel-lab-web-demo/` produkční adresou.
2. V `404.html` smazat `<script>` na začátku (přesměrovává starší adresy náhledu `/v2/…` a českou chybovou stránku, obojí jen kvůli GitHub Pages). Pak v `404.html` a `cs/404.html` nahradit zbylé `/channel-lab-web-demo/` cestou, kde web poběží, v kořeni domény `/`.
3. Na všech stránkách kromě 404 změnit `<meta name="robots" content="noindex">` na `index, follow`.
4. Do `robots.txt` přidat řádek `Sitemap: https://<doména>/sitemap.xml`.
5. Na serveru nastavit `404.html` jako chybovou stránku, pro adresy pod `/cs/` pak `cs/404.html`.
