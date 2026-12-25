const $ = (id) => document.getElementById(id);
const titles = ["Launch readiness", "Release planning", "Sales pipeline", "Warehouse escalation", "Product strategy"];
const sections = [["decisions", "Decisions", "decision"], ["action_items", "Action items", "task"],
  ["risks", "Risks", "risk"], ["open_questions", "Open questions", "question"],
  ["ambiguities", "Ambiguities", "issue"]];
let busy = false;

function add(parent, tag, text = "", className = "") {
  const element = document.createElement(tag);
  element.textContent = text;
  element.className = className;
  parent.appendChild(element);
  return element;
}
const save = (key, value) => { try { localStorage.setItem(key, value); } catch {} };
const load = (key) => { try { return localStorage.getItem(key) || ""; } catch { return ""; } };

function update() {
  const text = $("input").value;
  $("counter").textContent = `${text.length} / 20000`;
  $("analyze").disabled = busy || !text.trim();
  save("draft", text);
}
function reset(text = "") {
  $("input").value = text;
  $("results").replaceChildren();
  $("title").textContent = "New analysis";
  $("error").hidden = true;
  $("sidebar").classList.remove("open");
  document.querySelectorAll("#samples button").forEach((b) => b.classList.remove("active"));
  update();
}
function showError(message) {
  $("error").textContent = message;
  $("error").hidden = false;
}
function setBusy(value) {
  busy = value;
  $("loading").hidden = !value;
  for (const element of document.querySelectorAll("aside button, #input, #upload")) element.disabled = value;
  update();
}
async function getJson(url, options) {
  const response = await fetch(url, options);
  const data = await response.json();
  if (!response.ok) throw new Error(typeof data.detail === "string" ? data.detail : "Invalid input.");
  return data;
}

const observer = new IntersectionObserver((entries) =>
  entries.forEach((e) => e.isIntersecting && e.target.classList.add("show")));

function render(data) {
  const results = $("results");
  $("title").textContent = data.meeting_title || "Meeting summary";
  add(results, "p", data.summary);
  for (const [key, label, field] of sections) {
    add(results, "h3", `${label} (${data[key].length})`);
    if (!data[key].length) add(results, "p", "Nothing found.");
    for (const item of data[key]) {
      const card = add(results, "div", "", "card reveal");
      add(card, "strong", item[field]);
      if (item.why_ambiguous) add(card, "p", item.why_ambiguous);
      const tags = add(card, "div");
      for (const name of ["owner", "deadline", "priority"]) {
        if (!(name in item) || (name === "priority" && !item[name])) continue;
        add(tags, "span", item[name] ? `${name}: ${item[name]}` : `No ${name}`,
          item[name] ? "badge" : "badge missing");
      }
      add(card, "blockquote", item.evidence);
      observer.observe(card);
    }
  }
  $("title").scrollIntoView();
}

$("analyze").onclick = async () => {
  $("results").replaceChildren();
  $("error").hidden = true;
  setBusy(true);
  try {
    render(await getJson("/api/analyze", { method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: $("input").value }) }));
  } catch (error) {
    showError(error.message);
  } finally {
    setBusy(false);
  }
};

async function loadSample(number, button) {
  try {
    reset((await getJson(`/api/samples/${number}`)).text);
    button.classList.add("active");
  } catch (error) {
    showError(error.message);
  }
}
const samples = titles.map((title, i) => {
  const button = add($("samples"), "button", title);
  button.onclick = () => loadSample(i + 1, button);
  return button;
});

async function readFile(file) {
  if (!file || busy) return;
  if (!file.name.toLowerCase().endsWith(".txt")) return showError("Please choose a .txt file.");
  const text = await file.text();
  if (text.length > 20000) return showError("That file is over 20,000 characters.");
  reset(text);
}
$("upload").onclick = () => $("file").click();
$("file").onchange = () => { readFile($("file").files[0]); $("file").value = ""; };
$("input").ondragover = (e) => e.preventDefault();
$("input").ondrop = (e) => {
  if (!e.dataTransfer.files.length) return;
  e.preventDefault();
  readFile(e.dataTransfer.files[0]);
};
$("input").oninput = update;
$("input").onkeydown = (e) => { if ((e.ctrlKey || e.metaKey) && e.key === "Enter") $("analyze").click(); };

const enter = () => { $("welcome").hidden = true; $("workspace").hidden = false; };
$("start").onclick = enter;
$("try").onclick = () => { enter(); samples[0].click(); };
$("new").onclick = () => reset();
$("menu").onclick = () => matchMedia("(max-width: 700px)").matches
  ? $("sidebar").classList.toggle("open") : $("workspace").classList.toggle("collapsed");

function setTheme(theme) {
  document.documentElement.dataset.theme = theme;
  $("theme").textContent = theme === "dark" ? "Light mode" : "Dark mode";
  save("theme", theme);
}
$("theme").onclick = () => setTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark");
setTheme(load("theme") || "light");
reset(load("draft"));
getJson("/health").then((data) => ($("model").textContent = data.model));

{
  document.querySelector("header").append($("title"), $("model"), $("theme"));

  $("theme").onclick = () => {
    const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (document.startViewTransition && !calm) document.startViewTransition(() => setTheme(next));
    else setTheme(next);
  };
}
