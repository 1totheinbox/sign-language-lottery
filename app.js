const body = document.querySelector("tbody");
const spin = document.querySelector("#spin");
const answers = document.querySelector("#answers");
const statusLine = document.querySelector("#status");
const dialog = document.querySelector("dialog");
const cards = document.querySelector("#cards");
const groups = new Map();
const rows = Array.from({length:5}, () => {
  const row = body.insertRow();
  const week = document.createElement("b");
  const topic = document.createElement("small");
  row.insertCell().append(week, topic);
  const word = document.createElement("span");
  row.insertCell().append(word);
  week.textContent = word.textContent = "—";
  return {week, topic, word};
});
let current = [];

function draw() {
  const weeks = Array.from(groups.values());
  return rows.map(() => {
    const index = Math.floor(Math.random() * weeks.length);
    const [pool] = weeks.splice(index, 1);
    return pool[Math.floor(Math.random() * pool.length)];
  });
}

function render(items) {
  items.forEach((item, i) => {
    rows[i].week.textContent = `第 ${item.weekNum} 週`;
    rows[i].topic.textContent = item.week.replace(/^第\s*\d+\s*週\s*/, "");
    rows[i].word.textContent = item.word;
  });
}

spin.addEventListener("click", () => {
  spin.disabled = answers.disabled = true;
  cards.replaceChildren();
  statusLine.textContent = "抽題中…";
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  body.classList.add("rolling");
  const timer = reduced ? null : setInterval(() => render(draw()), 100);
  setTimeout(() => {
    clearInterval(timer);
    current = draw();
    body.classList.remove("rolling");
    render(current);
    statusLine.textContent = "本輪已抽出 5 題。";
    spin.textContent = "再抽一次";
    spin.disabled = answers.disabled = false;
  }, reduced ? 150 : 1100);
});

answers.addEventListener("click", () => {
  cards.replaceChildren(...current.map(item => {
    const card = document.createElement("figure");
    const caption = document.createElement("figcaption");
    caption.textContent = `第 ${item.weekNum} 週 · ${item.word}`;
    const image = new Image();
    image.alt = item.word + "的手語示範";
    image.onerror = () => image.replaceWith("圖片載入失敗，請重新開啟打法。");
    image.src = item.gif;
    card.append(caption, image);
    return card;
  }));
  dialog.showModal();
  dialog.scrollTop = 0;
});

async function load() {
  try {
    const response = await fetch("words.json");
    if (!response.ok) throw new Error();
    for (const item of await response.json()) {
      if (!groups.has(item.weekNum)) groups.set(item.weekNum, []);
      groups.get(item.weekNum).push(item);
    }
    if (groups.size < rows.length) throw new Error();
    statusLine.textContent = "每輪抽出五個不同週次的單字。";
    spin.disabled = false;
  } catch {
    statusLine.textContent = "題庫載入失敗，請重新整理頁面。";
  }
}
load();
