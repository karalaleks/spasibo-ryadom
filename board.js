"use strict";

// This campaign has ended and its form has been closed by the owner.
const campaignEnded = true;

function element(tag, text, className) {
  const result = document.createElement(tag);
  if (text) result.textContent = text;
  if (className) result.className = className;
  return result;
}

function makeList(entries, className, renderEntry) {
  const list = element("ul", "", className);
  for (const entry of entries) {
    const item = element("li");
    renderEntry(item, entry);
    list.append(item);
  }
  return list;
}

const givenNames = new Map();
const namesByGender = {
  female: `Александра:Александре Алёна:Алёне Алена:Алене Алина:Алине Алиса:Алисе Алла:Алле Анастасия:Анастасии
    Ангелина:Ангелине Анна:Анне Антонина:Антонине Валентина:Валентине Валерия:Валерии Варвара:Варваре
    Василиса:Василисе Вера:Вере Вероника:Веронике Виктория:Виктории Галина:Галине Дарья:Дарье Диана:Диане
    Дина:Дине Евгения:Евгении Екатерина:Екатерине Елена:Елене Елизавета:Елизавете Жанна:Жанне
    Зинаида:Зинаиде Злата:Злате Зоя:Зое Инна:Инне Ирина:Ирине Карина:Карине Кира:Кире Кристина:Кристине
    Ксения:Ксении Лариса:Ларисе Лидия:Лидии Лилия:Лилии Любовь:Любови Людмила:Людмиле Майя:Майе
    Маргарита:Маргарите Марина:Марине Мария:Марии Милана:Милане Надежда:Надежде Наталия:Наталии
    Наталья:Наталье Нина:Нине Оксана:Оксане Олеся:Олесе Ольга:Ольге Полина:Полине Раиса:Раисе
    Регина:Регине Светлана:Светлане София:Софии Софья:Софье Тамара:Тамаре Татьяна:Татьяне Ульяна:Ульяне
    Элина:Элине Эльвира:Эльвире Эльнара:Эльнаре Юлия:Юлии Яна:Яне Асель:Асель Марьям:Марьям Сабрие:Сабрие
    Аня:Ане Даша:Даше Катя:Кате Лена:Лене Лиличка:Лиличке Маша:Маше Наташа:Наташе Оля:Оле Олечка:Олечке Света:Свете Таня:Тане Юля:Юле`,
  male: `Александр:Александру Алексей:Алексею Анатолий:Анатолию Андрей:Андрею Антон:Антону Аркадий:Аркадию
    Арсений:Арсению Артём:Артёму Артем:Артему Артур:Артуру Борис:Борису Вадим:Вадиму Валентин:Валентину
    Валерий:Валерию Василий:Василию Виктор:Виктору Виталий:Виталию Владимир:Владимиру Владислав:Владиславу
    Вячеслав:Вячеславу Геннадий:Геннадию Георгий:Георгию Глеб:Глебу Григорий:Григорию Даниил:Даниилу
    Данил:Данилу Денис:Денису Дмитрий:Дмитрию Евгений:Евгению Егор:Егору Иван:Ивану Игорь:Игорю
    Илья:Илье Кирилл:Кириллу Константин:Константину Лев:Льву Леонид:Леониду Максим:Максиму
    Матвей:Матвею Михаил:Михаилу Никита:Никите Николай:Николаю Олег:Олегу Павел:Павлу Пётр:Петру
    Петр:Петру Роман:Роману Руслан:Руслану Семён:Семёну Семен:Семену Сергей:Сергею Станислав:Станиславу
    Степан:Степану Тимофей:Тимофею Фёдор:Фёдору Федор:Федору Эльдар:Эльдару Юрий:Юрию Ярослав:Ярославу
    Дима:Диме Коля:Коле Лёша:Лёше Леша:Леше Миша:Мише Паша:Паше Петя:Пете
    Серёжа:Серёже Сережа:Сереже Тёма:Тёме`,
};
for (const [gender, entries] of Object.entries(namesByGender)) {
  for (const pair of entries.split(/\s+/)) {
    const [given, dative] = pair.toLowerCase().split(":");
    givenNames.set(given, { dative, gender });
  }
}
givenNames.set("саша", { dative: "саше" });
givenNames.set("женя", { dative: "жене" });
givenNames.set("валя", { dative: "вале" });

function preserveCapitalization(source, inflected) {
  if (source === source.toUpperCase()) return inflected.toUpperCase();
  if (source[0] === source[0].toUpperCase()) return inflected[0].toUpperCase() + inflected.slice(1);
  return inflected;
}

function genitiveGivenName(given, dative) {
  if (given.endsWith("а")) {
    const stem = given.slice(0, -1);
    return stem + (/[гкхжчшщ]$/.test(stem) ? "и" : "ы");
  }
  if (given.endsWith("я")) return given.slice(0, -1) + "и";
  if (dative.endsWith("у")) return dative.slice(0, -1) + "а";
  if (dative.endsWith("ю")) return dative.slice(0, -1) + "я";
  return dative;
}

const obliqueGivenNames = new Map();
for (const [given, name] of givenNames) {
  for (const form of new Set([name.dative, genitiveGivenName(given, name.dative)])) {
    if (givenNames.has(form)) continue;
    const previous = obliqueGivenNames.get(form);
    obliqueGivenNames.set(form, previous && previous.gender !== name.gender ? { gender: null } : name);
  }
}

const femaleFamilyEndings = [
  [/(?:овна|евна|ёвна|инична|ична)$/, 1, "е", "ы"],
  [/(?:ова|ева|ёва|ина|ына)$/, 1, "ой", "ой"],
  [/(?:яя|[жчшщ]ая)$/, 2, "ей", "ей"],
  [/ая$/, 2, "ой", "ой"],
];

const maleFamilyEndings = [
  [/(?:[гкх]ий|ый|ой)$/, 2, "ому", "ого"],
  [/ий$/, 2, "ему", "его"],
  [/[ьй]$/, 1, "ю", "я"],
  [/[бвгджзклмнпрстфхцчшщ]$/, 0, "у", "а"],
];

const indeclinableVowelSurnames = new Set(["дюма", "золя", "делакруа", "дега", "ферма"]);
const vowelFamilyEndings = [
  [/ия$/, 1, "и", "и"],
  [/я$/, 1, "е", "и"],
  [/[гкхжчшщ]а$/, 1, "е", "и"],
  [/[бвдзлмнпрстфц]а$/, 1, "е", "ы"],
];

function inflectFamilyNamePart(part, gender, nameCase, givenAlreadyInflected) {
  const lower = part.toLowerCase();
  if (/(?:ых|их)$/.test(lower) || indeclinableVowelSurnames.has(lower)) return part;
  // After a declined male given name, -а or -я may already be a genitive ending.
  const commonEndings = gender === "male" && givenAlreadyInflected ? [] : vowelFamilyEndings;
  const endings = gender === "female" ? femaleFamilyEndings : maleFamilyEndings;
  const ending = [...endings, ...commonEndings].find(([pattern]) => pattern.test(lower));
  if (!ending) return part;
  const [, trim, dative, genitive] = ending;
  const suffix = nameCase === "genitive" ? genitive : dative;
  return preserveCapitalization(part, lower.slice(0, lower.length - trim) + suffix);
}

function inflectPersonName(personName, nameCase) {
  const parts = personName.trim().split(/\s+/);
  if (parts.length > 3 || !parts.every(part => /^[а-яё]+(?:-[а-яё]+)*\.?$/iu.test(part))) return personName;
  const lowerParts = parts.map(part => part.toLowerCase());
  let knownNames = lowerParts.map(part => givenNames.get(part));
  const givenAlreadyInflected = !knownNames.some(Boolean);
  if (givenAlreadyInflected) knownNames = lowerParts.map(part => obliqueGivenNames.get(part));
  if (knownNames.filter(Boolean).length !== 1) return personName;
  const nameIndex = knownNames.findIndex(Boolean);
  const name = knownNames[nameIndex];
  const given = lowerParts[nameIndex];
  const inflected = nameCase === "genitive" ? genitiveGivenName(given, name.dative) : name.dative;
  return parts.map((part, index) => {
    if (index === nameIndex) return givenAlreadyInflected ? part : preserveCapitalization(part, inflected);
    if (!name.gender) return part;
    return part.split("-").map(word => inflectFamilyNamePart(word, name.gender, nameCase, givenAlreadyInflected)).join("-");
  }).join(" ");
}

// Derive a stable per-entry fragment from the public feed, never from row order.
function gratitudeFragment(entry) {
  const key = JSON.stringify([entry.to, entry.from, entry.text, entry.unit].map(value =>
    String(value ?? "").normalize("NFC").replace(/\r\n?/g, "\n").trim()));
  let hash = 14695981039346656037n;
  for (let i = 0; i < key.length; i++) {
    hash = BigInt.asUintN(64, (hash ^ BigInt(key.charCodeAt(i))) * 1099511628211n);
  }
  return "thanks-" + hash.toString(16).padStart(16, "0");
}

const shareTimers = new WeakMap();

function gratitudeShareControl(item) {
  const footer = element("div", "", "gratitude-share");
  const button = element("button", "", "gratitude-share-button");
  button.type = "button";
  button.title = "Скопировать ссылку на эту благодарность";
  const mark = element("span", "↗", "gratitude-share-mark");
  mark.setAttribute("aria-hidden", "true");
  const label = element("span", "Скопировать ссылку");
  button.append(mark, label);
  const announcement = element("span", "", "gratitude-share-announcement");
  announcement.setAttribute("role", "status");
  const fallback = element("div", "", "gratitude-share-fallback");
  fallback.hidden = true;
  const fallbackLabel = element("label", "Скопируйте ссылку вручную:");
  const field = element("input");
  field.type = "url";
  field.readOnly = true;
  field.id = "link-" + item.id;
  fallbackLabel.htmlFor = field.id;
  fallback.append(fallbackLabel, field);
  footer.append(button, announcement, fallback);
  button.addEventListener("click", async () => {
    const url = new URL(location.pathname, location.origin);
    url.hash = "#" + item.id;
    let copied = false;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url.href);
        copied = true;
      }
    } catch { /* Clipboard permissions vary by browser. */ }
    if (!copied) {
      field.value = url.href;
      fallback.hidden = false;
      field.focus();
      field.select();
      try { copied = Boolean(document.execCommand?.("copy")); } catch { /* Manual copy remains available. */ }
      if (!copied) {
        announcement.textContent = "Ссылка выделена. Её можно скопировать вручную.";
        return;
      }
      button.focus();
    }
    fallback.hidden = true;
    label.textContent = "Ссылка скопирована";
    mark.textContent = "✓";
    announcement.textContent = "Ссылка на благодарность скопирована.";
    clearTimeout(shareTimers.get(button));
    shareTimers.set(button, setTimeout(() => {
      label.textContent = "Скопировать ссылку";
      mark.textContent = "↗";
      announcement.textContent = "";
    }, 2300));
  });
  return footer;
}

let openedSharedCard = "";

function wrapPostcardText(ctx, text, width) {
  const rows = [];
  for (const paragraph of text.replace(/\r\n?/g, "\n").split("\n")) {
    let line = "";
    for (const word of paragraph.trim().split(/\s+/).filter(Boolean)) {
      const proposed = line ? line + " " + word : word;
      if (ctx.measureText(proposed).width <= width) {
        line = proposed;
        continue;
      }
      if (line) rows.push(line);
      line = "";
      if (ctx.measureText(word).width <= width) {
        line = word;
        continue;
      }
      for (const letter of Array.from(word)) {
        if (line && ctx.measureText(line + letter).width > width) {
          rows.push(line);
          line = "";
        }
        line += letter;
      }
    }
    rows.push(line);
  }
  return rows;
}

function renderPostcardImage(heading, body, unit, byline) {
  const width = 640, margin = 52, contentWidth = width - margin * 2;
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  const serif = '"Lora", Georgia, serif';
  const sans = '"Nunito Sans", Arial, sans-serif';
  const f = {
    heading: "600 43px " + serif, unit: "400 24px " + sans,
    body: "400 32px " + sans, byline: "700 22px " + sans,
  };
  const measure = (str, font) => {
    ctx.font = font;
    return str ? wrapPostcardText(ctx, str, contentWidth) : [];
  };
  const titles = measure(heading, f.heading);
  const departments = measure(unit, f.unit);
  const text = measure(body, f.body);
  const signatures = measure(byline, f.byline);
  const titleY = 162;
  const afterTitle = titleY + titles.length * 52;
  const textY = afterTitle + departments.length * 30 + 35;
  const afterText = textY + text.length * 46;
  const signatureY = afterText + 16;
  const footerY = signatureY + signatures.length * 28 + 29;
  const height = Math.max(505, footerY + 86);
  if (height > 6200) return null; // Keep the readable HTML fallback for unusually long entries.
  canvas.width = width * 2;
  canvas.height = height * 2;
  ctx.scale(2, 2);
  const paper = ctx.createLinearGradient(36, 0, width - 18, height);
  paper.addColorStop(0, "#fff9ec");
  paper.addColorStop(.52, "#fbf1db");
  paper.addColorStop(1, "#eaeedc");
  ctx.fillStyle = paper;
  ctx.fillRect(0, 0, width, height);
  const light = ctx.createRadialGradient(width - 90, 67, 2, width - 90, 67, 230);
  light.addColorStop(0, "#f5d5a5");
  light.addColorStop(1, "#f5d5a500");
  ctx.fillStyle = light;
  ctx.fillRect(0, 0, width, height);
  ctx.strokeStyle = "#bba171";
  ctx.lineWidth = 1;
  ctx.strokeRect(17.5, 17.5, width - 35, height - 35);
  ctx.strokeStyle = "#a76d49";
  ctx.beginPath(); ctx.arc(width - 110, 81, 29, 0, Math.PI * 2);
  ctx.setLineDash([2, 3]); ctx.stroke(); ctx.setLineDash([]);
  ctx.lineWidth = 1.15;
  ctx.strokeRect(width - 129, 68, 38, 25);
  ctx.beginPath(); ctx.moveTo(width - 129, 69); ctx.lineTo(width - 110, 83); ctx.lineTo(width - 91, 69); ctx.stroke();
  const paint = (rows, font, color, y, step, x = margin) => {
    ctx.font = font;
    ctx.fillStyle = color;
    for (let i = 0; i < rows.length; i++) ctx.fillText(rows[i], x, y + i * step);
  };
  paint(["СПАСИБО РЯДОМ"], "700 18px " + sans, "#915733", 67, 0);
  paint(["Открытка от коллеги"], "700 22px " + sans, "#4b6656", 111, 0);
  paint(titles, f.heading, "#173c2e", titleY, 52);
  paint(departments, f.unit, "#4b6255", afterTitle - 14, 30);
  ctx.strokeStyle = "#c67948"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(margin - 12, textY - 30);
  ctx.lineTo(margin - 12, afterText - 34); ctx.stroke();
  paint(text, f.body, "#283e32", textY, 46);
  paint(signatures, f.byline, "#4b6153", signatureY, 28);
  ctx.strokeStyle = "#bba171"; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(margin, footerY); ctx.lineTo(width - margin, footerY); ctx.stroke();
  paint(["Слова, которые греют"], "600 21px " + serif, "#8d5232", footerY + 41, 0);
  const logo = document.querySelector(".brand");
  if (logo?.complete && logo.naturalWidth) {
    const logoW = 135, logoH = logoW * logo.naturalHeight / logo.naturalWidth;
    ctx.drawImage(logo, width - margin - logoW, footerY + 33 - logoH / 2, logoW, logoH);
  } else {
    ctx.textAlign = "right";
    paint(["Экономная Аптека"], "700 17px " + sans, "#914b27", footerY + 40, 0, width - margin);
  }
  return { src: canvas.toDataURL("image/png"), width, height };
}

function postcardDownloadName(heading) {
  const name = heading.normalize("NFC").replace(/[^\p{L}\p{M}\p{N} .–—-]+/gu, " ")
    .replace(/\s+/g, " ").trim().slice(0, 72).replace(/[.\s]+$/g, "");
  return "Спасибо рядом — " + (name || "открытка") + ".png";
}

let activePostcardDownload = "";

function setPostcardDownload(picture, heading) {
  if (activePostcardDownload) URL.revokeObjectURL(activePostcardDownload);
  activePostcardDownload = "";
  sharedDownload.hidden = true;
  sharedDownload.removeAttribute("href");
  if (!picture) return;
  const png = atob(picture.src.slice(picture.src.indexOf(",") + 1));
  const bytes = new Uint8Array(png.length);
  for (let i = 0; i < png.length; i++) bytes[i] = png.charCodeAt(i);
  activePostcardDownload = URL.createObjectURL(new Blob([bytes], { type: "image/png" }));
  sharedDownload.href = activePostcardDownload;
  sharedDownload.download = postcardDownloadName(heading);
  sharedDownload.hidden = false;
}

function showPostcardArtwork(heading, body, unit, byline) {
  let picture;
  try { picture = renderPostcardImage(heading, body, unit, byline); } catch { /* The original letter stays readable. */ }
  sharedArtwork.replaceChildren();
  sharedArtwork.hidden = !picture;
  try { setPostcardDownload(picture, heading); } catch { setPostcardDownload(null, heading); }
  sharedTextVersion.classList.toggle("shared-text-alternative", Boolean(picture));
  sharedNote.classList.toggle("has-artwork", Boolean(picture));
  if (!picture) return;
  const img = element("img");
  img.alt = ""; // The adjacent accessible text provides the same content.
  img.width = picture.width;
  img.height = picture.height;
  img.src = picture.src;
  sharedArtwork.append(img);
}

function showPostcardFromBoard(item) {
  if (location.hash !== "#" + item.id) history.pushState(history.state, "", "#" + item.id);
  openedSharedCard = "";
  revealSharedGratitude(true);
}

function openSharedPostcard(target) {
  if (typeof sharedNote.showModal !== "function") return false;
  const heading = target.querySelector(".card-heading")?.textContent?.trim();
  const body = target.querySelector(".message-text")?.textContent?.trim();
  if (!heading || !body) return false;
  sharedRecipient.textContent = heading;
  sharedText.textContent = body;
  for (const [field, selector] of [[sharedUnit, ".recipient-unit"], [sharedByline, ".byline"]]) {
    const value = target.querySelector(selector)?.textContent?.trim();
    field.textContent = value || "";
    field.hidden = !value;
  }
  showPostcardArtwork(heading, body, sharedUnit.textContent, sharedByline.textContent);
  sharedLinkAction.replaceChildren(gratitudeShareControl(target));
  try {
    if (!sharedNote.open) sharedNote.showModal();
  } catch {
    return false;
  }
  sharedNote.dataset.card = target.id;
  const logo = document.querySelector(".brand");
  if (logo && !logo.complete) logo.addEventListener("load", () => {
    if (sharedNote.open && sharedNote.dataset.card === target.id) {
      showPostcardArtwork(heading, body, sharedUnit.textContent, sharedByline.textContent);
    }
  }, { once: true });
  sharedNote.scrollTop = 0;
  sharedRecipient.focus({ preventScroll: true });
  return true;
}

function returnFromSharedPostcard() {
  if (sharedNote.open) return;
  const cardId = sharedNote.dataset.card;
  delete sharedNote.dataset.card;
  if (!cardId || location.hash !== "#" + cardId) return;
  history.replaceState(history.state, "", "#board");
  openedSharedCard = "";
  messagesContainer.querySelector(".is-shared-target")?.classList.remove("is-shared-target");
  const board = document.getElementById("board");
  board.focus({ preventScroll: true });
  board.scrollIntoView({ block: "start" });
}

function revealSharedGratitude(resetFilter = false) {
  const match = /^#(thanks-[0-9a-f]{16}(?:-[1-9][0-9]*)?)$/.exec(location.hash);
  const target = match ? document.getElementById(match[1]) : null;
  const previous = messagesContainer.querySelector(".is-shared-target");
  if (previous !== target) previous?.classList.remove("is-shared-target");
  if (!target) {
    if (!match) {
      openedSharedCard = "";
      if (sharedNote.open) sharedNote.close();
    }
    return;
  }
  if (target.hidden && resetFilter) {
    gratitudeQuery.value = "";
    applyArchiveSearch();
  }
  target.classList.add("is-shared-target");
  if (target.hidden || openedSharedCard === target.id) return;
  openedSharedCard = target.id;
  if (openSharedPostcard(target)) return;
  target.focus({ preventScroll: true });
  target.scrollIntoView({ block: "start" });
}

function showMessages(messages) {
  if (!Array.isArray(messages)) return;
  const publishableMessages = messages.filter(entry => entry?.to && entry?.text);
  if (!publishableMessages.length) return;
  const fragments = new Map();
  const list = makeList(publishableMessages, "message-list", (item, entry) => {
    const fragment = gratitudeFragment(entry);
    const occurrence = (fragments.get(fragment) || 0) + 1;
    fragments.set(fragment, occurrence);
    item.id = occurrence === 1 ? fragment : fragment + "-" + occurrence;
    item.tabIndex = -1;
    const header = element("header");
    const recipient = entry.to.replace(/(?<!\p{L})(Мавиле\s+)Усеиновна(?!\p{L})/gu, "$1Усеиновне");
    const heading = element("h3", inflectPersonName(recipient, "dative"), "card-heading");
    heading.id = item.id + "-title";
    item.setAttribute("aria-labelledby", heading.id);
    header.append(heading);
    if (entry.unit) header.append(element("p", entry.unit, "recipient-unit"));
    item.append(header, element("p", entry.text, "message-text"));
    if (entry.from) item.append(element("p", `От кого: ${inflectPersonName(entry.from, "genitive")}`, "byline"));
    item.dataset.searchable = normalizeArchiveText([entry.to, entry.from, entry.unit, item.textContent].join(" "));
    const open = element("button", "Открыть открытку", "gratitude-share-button gratitude-open-button");
    open.type = "button";
    open.setAttribute("aria-haspopup", "dialog");
    open.addEventListener("click", () => showPostcardFromBoard(item));
    item.append(open);
  });
  messagesContainer.replaceChildren(list);
}

function showClosingDetails({ total, stories }) {
  if (Number.isSafeInteger(total) && total >= 0) {
    const format = new Intl.NumberFormat("ru");
    document.getElementById("final-total").textContent = format.format(total);
  }

  if (!Array.isArray(stories)) return;
  const publishableStories = stories.filter(story => story?.title && story?.text).slice(0, 3);
  if (!publishableStories.length) return;
  const container = document.getElementById("closing-stories");
  container.replaceChildren(makeList(publishableStories, "story-list", (item, story) => {
    item.append(element("h3", story.title), element("p", story.text));
  }));
  container.hidden = false;
}

if (campaignEnded) {
  document.getElementById("campaign-invitation").hidden = true;
  document.getElementById("board-actions").hidden = true;
  document.getElementById("campaign-ended").hidden = false;
  document.getElementById("closing-card").hidden = false;
  document.getElementById("board-empty").textContent = "На доске пока нет опубликованных благодарностей.";
}

const formDialog = document.getElementById("form-dialog");
const formFrame = document.getElementById("form-frame");

if (!campaignEnded && typeof formDialog.showModal === "function") {
  for (const id of ["open-form", "open-form-bottom"]) {
    const link = document.getElementById(id);
    link.setAttribute("aria-haspopup", "dialog");
    link.setAttribute("aria-controls", formDialog.id);
    link.addEventListener("click", event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      if (!formFrame.hasAttribute("src")) {
        const url = new URL(link.href);
        url.searchParams.set("embedded", "true");
        url.searchParams.set("hl", "ru");
        formFrame.src = url.href;
      }

      formDialog.showModal();
    });
  }
}

const publicFeedUrl = "https://docs.google.com/spreadsheets/d/e/2PACX-1vRfgxCn2Dr7pyyqJHCTD3zANs1CPolL4Ve9H2PkBSkCUc5P1-OtGkilOW3GmGX_8hb36jQC-3GqmdI7/pub?gid=873401514&single=true&output=csv";
const localResults = fetch("results.json", { cache: "no-cache" })
  .then(response => response.ok ? response.json() : null)
  .catch(() => null);
const feedCacheKey = "spasibo-ryadom.public-feed.v1";
const feedCacheLifetime = 5 * 60 * 1000;
const messagesContainer = document.getElementById("messages");
const emptyMessage = document.getElementById("board-empty");
const emptyState = emptyMessage.parentElement;
const defaultEmptyMessage = emptyMessage.textContent;
const boardSearch = document.getElementById("board-search");
const gratitudeQuery = document.getElementById("gratitude-query");
const gratitudeClear = document.getElementById("gratitude-clear");
const gratitudeStatus = document.getElementById("gratitude-status");
const sharedNote = document.getElementById("shared-note");
const sharedRecipient = document.getElementById("shared-recipient");
const sharedUnit = document.getElementById("shared-unit");
const sharedText = document.getElementById("shared-text");
const sharedByline = document.getElementById("shared-byline");
const sharedArtwork = document.getElementById("shared-artwork");
const sharedDownload = document.getElementById("shared-download");
const sharedTextVersion = document.getElementById("shared-text-version");
const sharedLinkAction = document.getElementById("shared-link-action");
sharedNote.addEventListener("close", returnFromSharedPostcard);
sharedNote.addEventListener("click", event => {
  if (event.target === sharedNote) sharedNote.close();
});

function normalizeArchiveText(value) {
  return String(value || "").toLowerCase().replace(/ё/g, "е").replace(/[^\p{L}\p{N}]+/gu, " ").trim();
}

function applyArchiveSearch() {
  const tokens = normalizeArchiveText(gratitudeQuery.value).split(" ").filter(Boolean);
  const cards = messagesContainer.querySelectorAll("[data-searchable]");
  if (!cards.length) {
    // Don't remove a focused search field when the feed is briefly unavailable.
    gratitudeStatus.textContent = "";
    return;
  }
  boardSearch.hidden = false;
  gratitudeClear.hidden = !gratitudeQuery.value;
  let visible = 0;
  for (const card of cards) {
    card.hidden = !tokens.every(token => card.dataset.searchable.includes(token));
    if (!card.hidden) visible += 1;
  }
  const status = !tokens.length ? `На доске: ${cards.length}` : visible
    ? `Показано: ${visible} из ${cards.length}`
    : "Ничего не нашли. Попробуйте другое имя или подразделение.";
  if (gratitudeStatus.textContent !== status) gratitudeStatus.textContent = status;
}

function resetArchiveSearch() {
  gratitudeQuery.value = "";
  applyArchiveSearch();
  gratitudeQuery.focus();
}
gratitudeQuery.addEventListener("input", applyArchiveSearch);
gratitudeQuery.addEventListener("search", applyArchiveSearch);
gratitudeQuery.addEventListener("keydown", event => {
  if (event.key === "Escape" && gratitudeQuery.value) {
    event.preventDefault();
    resetArchiveSearch();
  }
});
gratitudeClear.addEventListener("click", resetArchiveSearch);

let publicFeed = readCachedFeed();
let smallerFeedKey = null;
let boardRefreshing = false;
let lastRenderKey;

function parsePublicFeed(csv) {
  const rows = [];
  let row = [];
  const fields = /("(?:[^"]|"")*"|[^",\r\n]*)(,|\r\n|\n|\r|$)/gy;
  const source = csv.replace(/^\uFEFF/, "");
  let consumed = 0;
  for (const match of source.matchAll(fields)) {
    const [, raw, separator] = match;
    consumed = match.index + match[0].length;
    row.push(raw.startsWith('"') ? raw.slice(1, -1).replace(/""/g, '"') : raw);
    if (separator !== ",") {
      if (row.some(value => value.trim())) rows.push(row);
      row = [];
    }
  }

  const header = rows.shift();
  const legacyHeader = "Кому,От кого,Благодарность";
  if (![legacyHeader, legacyHeader + ",Аптека или подразделение"].includes(header?.join(","))) {
    throw new Error("The gratitude feed returned an unexpected header");
  }
  if (consumed !== source.length || rows.some(row => row.length < 3 || row.length > header.length)) {
    throw new Error("The gratitude feed returned an incomplete CSV");
  }

  return rows.reverse()
    .filter(row => row.slice(0, 3).every(value => value.trim()))
    .map(([to, from, text, unit = ""]) => ({ to, from, text, unit: unit.trim() }));
}

function feedIsRecent(feed) {
  const age = Date.now() - feed?.checkedAt;
  return age >= 0 && age < feedCacheLifetime;
}

function readCachedFeed() {
  try {
    const cached = JSON.parse(sessionStorage.getItem(feedCacheKey));
    if (feedIsRecent(cached) && typeof cached.csv === "string") {
      return { checkedAt: cached.checkedAt, messages: parsePublicFeed(cached.csv) };
    }
  } catch {
    // Storage is optional, including in browsers that block it.
  }
  return null;
}

function updatePublicFeed(csv) {
  const messages = parsePublicFeed(csv);
  const key = JSON.stringify(messages);
  if (feedIsRecent(publicFeed) && messages.length < publicFeed.messages.length &&
      smallerFeedKey !== key) {
    // Google can alternate between current and older published snapshots.
    smallerFeedKey = key;
    return;
  }

  const checkedAt = Date.now();
  publicFeed = { messages, checkedAt };
  smallerFeedKey = null;
  try {
    sessionStorage.setItem(feedCacheKey, JSON.stringify({ csv, checkedAt }));
  } catch {
    // The current tab can still render the feed without storage.
  }
}

function renderBoard(results, status = "") {
  const recentMessages = feedIsRecent(publicFeed) ? publicFeed.messages : [];
  const staticMessages = Array.isArray(results?.messages) ? results.messages : [];
  const messages = [...recentMessages, ...staticMessages];
  const renderKey = JSON.stringify([messages, status]);
  if (renderKey === lastRenderKey) return;
  lastRenderKey = renderKey;

  if (messages.some(entry => entry?.to && entry?.text)) {
    showMessages(messages);
    if (status) messagesContainer.append(element("p", status, "empty"));
  } else {
    emptyMessage.textContent = status || defaultEmptyMessage;
    messagesContainer.replaceChildren(emptyState);
  }
  applyArchiveSearch();
  revealSharedGratitude();
}

async function refreshBoard() {
  if (boardRefreshing) return;
  boardRefreshing = true;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15000);
  let status = "";
  try {
    const url = new URL(publicFeedUrl);
    url.searchParams.set("_board", String(Date.now()));
    const response = await fetch(url, {
      cache: "no-store",
      credentials: "omit",
      signal: controller.signal,
    });
    if (!response.ok) throw new Error("Could not load the public gratitude feed");
    updatePublicFeed(await response.text());
  } catch (error) {
    smallerFeedKey = null;
    if (!feedIsRecent(publicFeed)) {
      status = "Не удалось обновить ленту. Попробуем снова автоматически.";
    }
    console.warn("Публичная лента благодарностей временно недоступна.", error);
  } finally {
    clearTimeout(timeout);
    renderBoard(await localResults, status);
    boardRefreshing = false;
  }
}

if (feedIsRecent(publicFeed)) {
  renderBoard(null);
} else {
  emptyMessage.textContent = "Загружаем благодарности…";
}

localResults.then(results => {
  if (results && campaignEnded) showClosingDetails(results);
  if (feedIsRecent(publicFeed)) renderBoard(results);
});

window.addEventListener("hashchange", () => {
  openedSharedCard = "";
  revealSharedGratitude(true);
});
refreshBoard();
formDialog.addEventListener("close", refreshBoard);
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) refreshBoard();
});
setInterval(() => {
  if (!document.hidden) refreshBoard();
}, 30000);
