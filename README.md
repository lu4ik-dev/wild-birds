<div align="center">
  <img src="public/art/logo.png" width="100" alt="Пиксельный силуэт птицы">
  <h1>Дикие птицы / Wild Bird</h1>
  <p>Пиксельный заповедник, иллюстрированный атлас и тест личности.</p>
  <p>Pixel-art reserve, illustrated bird atlas, and personality quiz.</p>
  <img src="public/art/reserve.webp" width="780" alt="Изометрическая карта заповедника с рекой, домиками и смотровой вышкой">
</div>

## О проекте

На полноэкранной карте заповедника три остановки. У каждой свой крупный план с анимацией приближения. При переходах между атласом и журналом маршрут проходит через карту. Домик орнитолога на западе открывает атлас из 36 видов с поиском по русским, английским и научным названиям и фильтром по местам обитания. На северной смотровой вышке можно пройти тест из 72 вопросов и получить ссылку на результат. Полевой домик на востоке открывает журнал результатов на текущем устройстве.

Тест усредняет ответы по шести чертам с учётом обратных вопросов, затем сравнивает профиль с игровыми профилями птиц по евклидову расстоянию. Если переключить язык или закрыть вкладку, ответы продолжат храниться в браузере.

## Запуск

Установите Node.js 22 или новее, затем выполните команды в корне проекта.

```bash
npm ci
npm run dev
```

Сайт откроется на [localhost:3000](http://localhost:3000). Команда `npm run build` создаёт статическую сборку в `build/`. Команда `npm run check:data` проверяет диапазоны записей, оба языка, характеристики и наличие портретов.

## Локальный редактор базы

```bash
npm run editor
```

Откройте [127.0.0.1:4174](http://127.0.0.1:4174/). Редактор слушает только локальный адрес. Он хранится в `scripts/` и запускается отдельно от сайта.

- Вкладка **Птицы** редактирует карточки, места обитания, портреты и значения шести черт.
- Вкладка **Вопросы** редактирует формулировки, черту и направление шкалы.
- В режиме **Полный JSON** можно править файл целиком. В обоих режимах изменения записывает кнопка **Сохранить файл**.
- Перед сохранением редактор проверяет оба языка, уникальность ID, диапазоны базы и наличие портретов. Новый загруженный портрет записывается в `public/art/birds/`, а ссылка на него применяется при сохранении базы.

## GitHub Pages

Запустите `gh-push.bat` на Windows и укажите владельца и имя существующего GitHub-репозитория, в который у вас есть доступ на запись. BAT проверит данные, соберёт проект и отправит папку `build/` в ветку `gh-pages`. При первой публикации в **Settings → Pages** выберите **Deploy from a branch**, ветку **gh-pages** и папку **/(root)**.

`gh-push.bat --build-only` проверяет и собирает проект локально.

## English

The reserve map connects a searchable atlas of 36 bird species, a personality quiz with 72 questions, and a field journal. The quiz scores six traits and compares the profile to the birds’ game profiles. Progress, language, and results are stored in the browser. Shared results open by URL.

Use `npm ci` and `npm run dev` to run the site. Start the development-only database editor with `npm run editor` at [127.0.0.1:4174](http://127.0.0.1:4174/). For GitHub Pages, run `gh-push.bat` and select the `gh-pages` branch in the repository’s Pages settings.

## Иллюстрации и шрифты / Art and fonts

Изометрические карты и птицы созданы для проекта в пиксельной стилистике. Карта имеет отдельную вертикальную композицию для телефонов. Для интерфейса используются Press Start 2P и Pixelify Sans, для основного текста — Golos Text. Лицензии шрифтов находятся в [public/fonts](public/fonts).

Для полевых заметок использованы справочники [BTO BirdFacts](https://www.bto.org/learn/about-birds/birdfacts), [RSPB](https://www.rspb.org.uk/birds-and-wildlife), [Cornell Lab of Ornithology](https://www.allaboutbirds.org/guide/atlantic_puffin/id), [BirdLife International](https://datazone.birdlife.org/species/factsheet/eurasian-eagle-owl-bubo-bubo), [EAZA](https://eazawebsite-prod.s3.nl-ams.scw.cloud/uploads/SPECIES_FACT_SHEET_Phoenicopterus_roseus_March_2026_0949402d08.pdf) и [Australian Antarctic Program](https://www.antarctica.gov.au/about-antarctica/animals/penguins/emperor-penguin/).

Карта, крупные планы и набор птиц сгенерированы встроенным ImageGen. Для карты задан изометрический лесной заповедник в духе 16-битного пиксель-арта с бирюзовой рекой и настилами между тремя постройками. Для мобильного кадра те же места выстроены по вертикали. Фоны подстраниц показывают каждую постройку крупным планом, а портреты получены из листа 6 × 6, где для каждого вида заданы отдельные силуэт и оперение.
