const el = id => document.getElementById(id);
const snapshot = bundle["schema/snapshot"];
const schema = bundle["schema/input"];
const money = x => "$" + x.toFixed(7).replace(/0+$/, "").replace(/\.$/, "");
const format = obj => JSON.stringify(obj, null, 2);
const groups = [["A", "B", "C", "D"], ["B", "E", "C", "F"]];

function update() {
  const status = el("status");
  try {
    const input = validate(el("payload").value, schema);
    const {rows, start, perRow, total} = estimate(input, snapshot, el("tier").value);
    el("rows").textContent = "Up to " + rows + (rows === 1 ? " row" : " rows");
    el("cost").textContent = money(total);
    el("formula").textContent = input.searchUrls.length + (input.searchUrls.length === 1 ? " URL × " : " URLs × ") + input.maxResults + " per URL";
    el("charges").textContent = money(start) + " to start + " + money(perRow) + " per result";
    status.textContent = new Set(input.searchUrls).size < input.searchUrls.length
      ? "Valid, but a URL repeats." : "Valid input";
    status.className = "";
    el("save").disabled = false;
    el("estimate").hidden = false;
    el("payload").setAttribute("aria-invalid", "false");
  } catch (error) {
    status.textContent = error.message;
    status.className = "error";
    el("save").disabled = true;
    el("estimate").hidden = true;
    el("payload").setAttribute("aria-invalid", "true");
  }
}

function diagram() {
  const limit = Number(el("limit").value);
  el("value").value = limit;
  const states = simulate(groups, limit);
  const tracks = states.map((row, i) => {
    const track = document.createElement("div");
    track.className = "track";
    const title = document.createElement("b");
    title.textContent = "URL " + (i + 1);
    track.append(title);
    row.forEach((state, j) => {
      const tile = document.createElement("span");
      tile.textContent = groups[i][j];
      tile.title = tile.textContent + " " + state;
      tile.setAttribute("aria-label", tile.title);
      tile.className = state.split(" ")[0];
      track.append(tile);
    });
    return track;
  });
  el("diagram").replaceChildren(...tracks);
  const count = states.flat().filter(x => x === "saved").length;
  const skipped = groups[1].filter((_, j) => states[1][j] === "duplicate");
  el("outcome").textContent = count + " saved. " + (skipped.length
    ? skipped.join(" and ") + " already appeared in URL 1. Repeats don’t use a slot."
    : "Each URL stops after one new designer.") +
    (states.flat().includes("past limit") ? " Dashed cells fall past the limit." : "");
}

function filterFields() {
  const query = el("filter").value.trim().toLowerCase();
  const matches = Object.entries(bundle["schema/fields"]).filter(([key, info]) =>
    [key, ...info].join(" ").toLowerCase().includes(query));
  el("dictionary").replaceChildren(...matches.map(([key, info]) => {
    const row = document.createElement("div");
    [key, ...info].forEach((value, i) => {
      const field = document.createElement(i ? "dd" : "dt");
      field.textContent = value;
      row.append(field);
    });
    return row;
  }));
  if (!matches.length) el("dictionary").textContent = "No matching fields. Try a type such as boolean.";
}

function save(name, value) {
  const link = document.createElement("a");
  link.download = name;
  link.href = URL.createObjectURL(new Blob([value], {type: "text/plain"}));
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 5000);
}

for (const tier of Object.keys(snapshot.pricing["apify-actor-start"])) {
  el("tier").add(new Option(tier[0] + tier.slice(1).toLowerCase(), tier));
}
for (const id of ["fields", "code"]) {
  el(id + "Tab").onclick = () => {
    for (const panel of ["fields", "code"]) {
      el(panel).hidden = panel !== id;
      el(panel + "Tab").setAttribute("aria-pressed", String(panel === id));
    }
  };
}
el("schema").textContent = format(schema);
el("script").textContent = bundle.sample;
el("save").onclick = () => save("input.json", format(validate(el("payload").value, schema)) + "\n");
el("python").onclick = () => save("check.py", bundle.sample);
el("limit").oninput = diagram;
el("filter").oninput = filterFields;
el("payload").oninput = el("tier").onchange = update;
el("reset").onclick = () => {
  el("payload").value = format(bundle["examples/input"]);
  el("tier").selectedIndex = 0;
  el("limit").value = 3;
  update();
  diagram();
};
el("reset").click();
filterFields();
