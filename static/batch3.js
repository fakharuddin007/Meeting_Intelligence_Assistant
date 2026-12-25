const norm = (s) => s.replace(/[\u2018\u2019]/g, "'").replace(/[\u201c\u201d]/g, '"')
  .replace(/\s+/g, " ").trim().toLowerCase();

function redraw(data) {
  const y = scrollY;
  $("results").replaceChildren();
  render(data);
  scrollTo({ top: y, behavior: "instant" });
}

function download(name, content, type) {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([content], { type }));
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  notify(`${name} exported`);
}

function toCsv(data) {
  const cell = (v) => {
    let s = String(v || "");
    if (/^[=+\-@]/.test(s)) s = "'" + s;
    return `"${s.replace(/"/g, '""')}"`;
  };
  const rows = [["type", "item", "owner", "deadline", "priority", "details", "evidence"],
    ["summary", data.summary]];
  for (const [key, label, field] of sections) {
    for (const x of data[key]) {
      rows.push([label, x[field], x.owner, x.deadline, x.priority, x.why_ambiguous, x.evidence]);
    }
  }
  return "\ufeff" + rows.map((r) => r.map(cell).join(",")).join("\r\n");
}

function editCard(card, data, key, item, field) {
  card.replaceChildren();
  const inputs = {};
  for (const name of [field, "why_ambiguous", "owner", "deadline", "priority"]) {
    if (!(name in item)) continue;
    const label = add(card, "label", name.replace("_", " "), "edit-field");
    const input = add(label, name === "priority" ? "select" : "input");
    if (name === "priority") {
      ["", "high", "medium", "low"].forEach((v) => (add(input, "option", v || "not set").value = v));
    }
    input.value = item[name] || "";
    inputs[name] = input;
  }
  add(card, "button", "Save", "chip-button on").onclick = () => {
    for (const name of [field, "why_ambiguous"]) {
      if (inputs[name] && !inputs[name].value.trim()) return notify("Please fill in " + name.replace("_", " "));
    }
    for (const name in inputs) item[name] = inputs[name].value.trim() || null;
    redraw(data);
  };
  add(card, "button", "Cancel", "chip-button").onclick = () => redraw(data);
}

const stepRender = render;
render = (data) => {
  stepRender(data);
  const source = $("input").value;
  const results = $("results");
  const bar = results.querySelector(".toolbar");

  const summary = results.querySelector("p");
  summary.contentEditable = "true";
  summary.title = "Click to edit";
  summary.oninput = () => (data.summary = summary.textContent.trim() || data.summary);

  const panel = document.createElement("details");
  panel.className = "transcript";
  panel.open = true;
  add(panel, "summary", "Transcript (click any evidence to find it)");
  const lines = source.split("\n").filter((l) => l.trim()).map((l) => add(panel, "div", l));
  bar.before(panel);

  function highlight(snippet) {
    const wanted = norm(snippet).replace(/^["']+|["']+$/g, "");
    lines.forEach((l) => l.classList.remove("hit"));
    const hits = lines.filter((l) => {
      const line = norm(l.textContent);
      return line.includes(wanted) || (line.length > 15 && wanted.includes(line));
    });
    if (!hits.length) return notify("Not found in the transcript");
    panel.open = true;
    hits.forEach((l) => l.classList.add("hit"));
    hits[0].scrollIntoView({ block: "center", behavior: "smooth" });
  }

  const cards = [];
  for (const [key, , field] of sections) {
    results.querySelectorAll(`[data-key="${key}"] .card`).forEach((card, i) => {
      const item = data[key][i];
      const quote = card.querySelector("blockquote");
      quote.tabIndex = 0;
      quote.onclick = () => highlight(item.evidence);
      quote.onkeydown = (e) => e.key === "Enter" && highlight(item.evidence);
      cards.push({ card, item });
      add(card, "button", "Edit", "chip-button").onclick = () => editCard(card, data, key, item, field);
      add(card, "button", "Delete", "chip-button").onclick = () => {
        data[key].splice(data[key].indexOf(item), 1);
        redraw(data);
      };
    });
  }

  add(bar, "button", "Export JSON", "chip-button").onclick = () =>
    download("meeting.json", JSON.stringify(data, null, 2), "application/json");
  add(bar, "button", "Export CSV", "chip-button").onclick = () =>
    download("meeting.csv", toCsv(data), "text/csv");

  getJson("/api/evidence", { method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text: source, snippets: cards.map((c) => c.item.evidence) }) })
    .then((found) => cards.forEach(({ card }, i) => {
      if (found[i]) return;
      card.dataset.attention = "true";
      add(card, "span", "Evidence not found: please review", "badge missing");
    }))
    .catch(() => showError("Could not check the evidence. Please review it yourself."));
};
