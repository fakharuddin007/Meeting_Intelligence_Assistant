{
  // How it works
  const how = document.createElement("div");
  how.id = "how";
  [["1. Paste", "Add your meeting notes or upload a .txt file."],
   ["2. Analyze", "Find decisions, actions and risks."],
   ["3. Review", "Check evidence, edit and export."]].forEach(([title, text]) => {
    const card = add(how, "div", "", "how-card");
    add(card, "strong", title);
    add(card, "p", text);
  });
  $("input").before(how);

  // Cancel and Retry
  let controller;
  let failed = false;
  const cancel = add($("loading").parentNode, "button", "Cancel", "chip-button");
  cancel.hidden = true;
  $("loading").after(cancel);
  cancel.onclick = () => controller.abort();
  const retry = document.createElement("button");
  retry.textContent = "Retry";
  retry.className = "chip-button retry";
  retry.onclick = () => $("analyze").click();

  const oldGet = getJson;
  getJson = async (url, options) => {
    if (url !== "/api/analyze") return oldGet(url, options);
    controller = new AbortController();
    failed = false;
    try {
      return await oldGet(url, { ...options, signal: controller.signal });
    } catch (error) {
      failed = true;
      throw controller.signal.aborted ? new Error("Analysis cancelled.") : error;
    }
  };
  const oldBusy = setBusy;
  setBusy = (value) => {
    oldBusy(value);
    cancel.hidden = !value;
    if (!value && failed) $("error").append(retry);
  };

  // Recent analyses
  const ids = new WeakMap();
  const box = add($("sidebar"), "div");
  const stored = () => {
    try { return JSON.parse(load("recent")) || []; } catch { return []; }
  };
  function showRecent() {
    box.replaceChildren();
    const list = stored();
    if (!list.length) return;
    add(box, "small", "Recent");
    list.forEach((entry) => {
      const button = add(box, "button", entry.data.meeting_title || entry.data.summary.split(". ")[0], "recent");
      button.title = entry.title;
      button.onclick = () => {
        reset(entry.text);
        ids.set(entry.data, entry.id);
        render(entry.data);
      };
    });
    add(box, "button", "Clear recent", "recent").onclick = () => {
      save("recent", "[]");
      showRecent();
    };
  }
  function remember(data, text) {
    const id = ids.get(data) || Date.now();
    ids.set(data, id);
    const title = data.meeting_title || data.summary.slice(0, 40);
    const others = stored().filter((e) => e.id !== id);
    save("recent", JSON.stringify([{ id, title, text, data }, ...others].slice(0, 5)));
    showRecent();
  }

  // Summary tiles and side-by-side view
  const oldRender = render;
  render = (data) => {
    oldRender(data);
    const results = $("results");
    const text = $("input").value;
    const summary = results.querySelector("p");
    const tiles = document.createElement("div");
    tiles.className = "tiles";
    const missing = data.action_items.filter((a) => !a.owner || !a.deadline).length;
    [[data.decisions.length, "Decisions"], [data.action_items.length, "Actions"],
     [data.risks.length, "Risks"], [missing, "Missing details"]].forEach(([count, label]) => {
      const tile = add(tiles, "div", "", "tile");
      add(tile, "strong", String(count));
      add(tile, "span", label);
    });
    summary.after(tiles);

    results.classList.toggle("split", load("split") === "yes");
    const split = add(results.querySelector(".toolbar"), "button", "Side by side",
      "chip-button split-button");
    split.classList.toggle("on", results.classList.contains("split"));
    split.onclick = () => {
      const on = results.classList.toggle("split");
      split.classList.toggle("on", on);
      save("split", on ? "yes" : "no");
    };
    summary.addEventListener("input", () => remember(data, text));
    remember(data, text);
  };
  showRecent();
}

