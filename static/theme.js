{
  const sidebar = $("sidebar");
  const logo = sidebar.querySelector(".logo");
  const recent = [...sidebar.children].find((c) => c.tagName === "DIV" && !c.id && c !== logo);
  const wrap = (className, ...items) => {
    const box = document.createElement("div");
    box.className = className;
    items[0].before(box);
    box.append(...items);
  };
  wrap("brand", logo, $("new"));
  wrap("panel", sidebar.querySelector("small"), $("samples"));
  if (recent) recent.className = "panel";
  wrap("composer", $("input"), $("counter"), $("analyze"), $("upload"), $("file"));
}
