{
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const done = new WeakSet();
  const counted = new WeakSet();
  const oldRender = render;

  render = (data) => {
    oldRender(data);
    const results = $("results");

    results.querySelectorAll(".tile").forEach((tile) => {
      const number = tile.querySelector("strong");
      const label = tile.querySelector("span").textContent;
      const total = Number(number.textContent);
      if (!calm && !counted.has(data)) {
        const start = performance.now();
        const step = (now) => {
          const part = Math.max(0, Math.min((now - start) / 700, 1));
          number.textContent = Math.round(total * part);
          if (part < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      }
      tile.tabIndex = 0;
      tile.setAttribute("role", "button");
      tile.onclick = () => {
        const wanted = label === "Missing details" ? "Needs attention" : label;
        [...results.querySelectorAll(".toolbar button")]
          .find((b) => b.textContent === wanted)?.click();
      };
      tile.onkeydown = (e) => e.key === "Enter" && tile.click();
    });
    counted.add(data);

    const group = results.querySelector('[data-key="action_items"]');
    if (!group || !data.action_items.length) return;
    const progress = document.createElement("div");
    progress.className = "progress";
    const label = add(progress, "small");
    const bar = add(add(progress, "div", "", "track"), "div", "", "fill");
    group.querySelector("h3").after(progress);
    const update = () => {
      const count = data.action_items.filter((a) => done.has(a)).length;
      label.textContent = `${count} of ${data.action_items.length} done`;
      bar.style.width = `${(count / data.action_items.length) * 100}%`;
    };
    group.querySelectorAll(".card").forEach((card, i) => {
      const item = data.action_items[i];
      const button = add(card, "button", "", "chip-button");
      const paint = () => {
        card.classList.toggle("done", done.has(item));
        button.textContent = done.has(item) ? "Undo done" : "Mark done";
      };
      button.onclick = () => {
        done.has(item) ? done.delete(item) : done.add(item);
        paint();
        update();
      };
      paint();
    });
    update();
  };

  document.addEventListener("pointermove", (e) => {
    const card = e.target.closest(".card, .how-card, .tile");
    if (!card) return;
    const box = card.getBoundingClientRect();
    card.style.setProperty("--x", `${e.clientX - box.left}px`);
    card.style.setProperty("--y", `${e.clientY - box.top}px`);
  });

  document.addEventListener("pointerdown", (e) => {
    const button = e.target.closest("button");
    if (calm || !button || button.disabled) return;
    const box = button.getBoundingClientRect();
    const ripple = add(button, "span", "", "ripple");
    ripple.style.left = `${e.clientX - box.left}px`;
    ripple.style.top = `${e.clientY - box.top}px`;
    setTimeout(() => ripple.remove(), 600);
  });

  const input = $("input");
  input.addEventListener("dragover", () => input.classList.add("dragging"));
  ["dragleave", "drop"].forEach((name) =>
    input.addEventListener(name, () => input.classList.remove("dragging")));

  document.addEventListener("keydown", (e) => {
    const typing = e.target.closest("input, textarea, select, [contenteditable='true']");
    if (typing || $("workspace").hidden || e.ctrlKey || e.metaKey || e.altKey) return;
    const search = document.querySelector(".toolbar input");
    if (e.key === "/" && search) { e.preventDefault(); search.focus(); }
    if (e.key === "n" && !$("new").disabled) { reset(); input.focus(); }
  });
}
