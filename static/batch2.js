const icons = { decisions: "\u2713", action_items: "\u279C", risks: "\u26A0",
  open_questions: "?", ambiguities: "\u2248" };
const tabNames = { all: "All", decisions: "Decisions", action_items: "Actions",
  risks: "Risks", open_questions: "Questions", ambiguities: "Ambiguities" };

const toast = add(document.body, "div");
toast.id = "toast";
toast.setAttribute("role", "status");
let toastTimer;
function notify(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2200);
}

const skeleton = add($("results").parentNode, "div");
skeleton.id = "skeleton";
skeleton.hidden = true;
for (let i = 0; i < 3; i++) add(skeleton, "div", "", "shimmer");
$("loading").after(skeleton);
const baseSetBusy = setBusy;
setBusy = (value) => { baseSetBusy(value); skeleton.hidden = !value; };

function initials(name) {
  const words = name.trim().split(/\s+/);
  const letters = words.length > 1 ? words[0][0] + words[1][0] : words[0].slice(0, 2);
  return letters.toUpperCase();
}

function followUp(data) {
  const lines = [data.meeting_title || "Meeting summary", "", data.summary];
  const list = (label, items, format) => {
    if (items.length) lines.push("", `${label}:`, ...items.map((x) => `- ${format(x)}`));
  };
  list("Decisions", data.decisions, (x) => x.decision);
  list("Action items", data.action_items,
    (x) => `${x.task} (owner: ${x.owner || "not set"}, deadline: ${x.deadline || "not set"})`);
  list("Risks", data.risks, (x) => x.risk);
  list("Open questions", data.open_questions, (x) => x.question);
  list("To clarify", data.ambiguities, (x) => x.issue);
  return lines.join("\n");
}

const baseRender = render;
render = (data) => {
  baseRender(data);
  const groups = [...$("results").querySelectorAll("h3")].map((heading, i) => {
    const key = sections[i][0];
    const group = document.createElement("div");
    group.dataset.key = key;
    heading.before(group);
    let node = heading;
    do {
      const next = node.nextElementSibling;
      group.append(node);
      node = next;
    } while (node && node.tagName !== "H3");
    heading.textContent = `${icons[key]}  ${heading.textContent}`;

    group.querySelectorAll(".card").forEach((card, j) => {
      const item = data[key][j];
      if (item.priority) card.classList.add(`p-${item.priority}`);
      card.dataset.attention = key === "ambiguities" ||
        ["owner", "deadline"].some((n) => n in item && !item[n]);
      const badge = [...card.querySelectorAll(".badge")]
        .find((b) => b.textContent.startsWith("owner:"));
      if (badge) {
        const avatar = add(badge, "span", initials(item.owner), "avatar");
        badge.prepend(avatar);
      }
    });
    return group;
  });

  const bar = document.createElement("div");
  bar.className = "toolbar";
  groups[0].before(bar);
  const search = add(bar, "input");
  search.type = "search";
  search.placeholder = "Search results or owner...";
  search.setAttribute("aria-label", "Search results");
  const attention = add(bar, "button", "Needs attention", "chip-button");
  const copy = add(bar, "button", "Copy summary", "chip-button");
  const tabs = add(bar, "div", "", "tabs");
  const empty = add($("results"), "p", "No matching items.");
  let tab = "all";
  let onlyAttention = false;

  function filter() {
    const query = search.value.trim().toLowerCase();
    groups.forEach((group) => {
      let shown = 0;
      group.querySelectorAll(".card").forEach((card) => {
        card.hidden = !card.textContent.toLowerCase().includes(query) ||
          (onlyAttention && card.dataset.attention !== "true");
        if (!card.hidden) shown++;
      });
      group.hidden = (tab !== "all" && tab !== group.dataset.key) ||
        ((query || onlyAttention) && !shown);
    });
    empty.hidden = groups.some((g) => !g.hidden);
  }

  Object.entries(tabNames).forEach(([key, name]) => {
    const button = add(tabs, "button", name, key === tab ? "chip-button on" : "chip-button");
    button.onclick = () => {
      tab = key;
      tabs.querySelectorAll("button").forEach((b) => b.classList.toggle("on", b === button));
      filter();
    };
  });
  search.oninput = filter;
  attention.onclick = () => {
    onlyAttention = !onlyAttention;
    attention.classList.toggle("on", onlyAttention);
    filter();
  };
  copy.onclick = async () => {
    try {
      await navigator.clipboard.writeText(followUp(data));
      notify("Summary copied");
    } catch {
      notify("Could not copy");
    }
  };
  filter();
};

const tidyRender = render;
render = (data) => { tidyRender(data); $("results").scrollIntoView(); };
