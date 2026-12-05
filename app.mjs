import {createLookup, locate, tornado} from "./grid.mjs";

const el = id => document.getElementById(id);
const labels = {
  sex: ["מין", ["גבר", "אישה"]],
  wage: ["פרופיל שכר", ["⅔ מהשכר המייצג", "השכר המייצג", "פי 1.5 מהשכר המייצג", "פי 2 מהשכר המייצג", "לפי גיל ומין (הלמ״ס)"]],
  market_return: ["תשואת שוק ריאלית"],
  retirement: ["גיל פרישה", ["גיל הייחוס (67 לגברים, 65 לנשים)", "לפי תוחלת חיים (68 וחצי)", "70"]],
  wage_growth: ["גידול שכר ריאלי במשק"],
  benefit_indexation: ["הצמדת קצבת אזרח ותיק", ["למחירים", "שליש מגידול השכר הריאלי", "מלוא גידול השכר הריאלי"]],
  tax_indexation: ["הצמדת ספי מס ודמי ביטוח", ["למחירים", "שליש מגידול השכר הריאלי", "מלוא גידול השכר הריאלי"]],
  fees: ["דמי ניהול", ["תקרה חוקית", "ממוצע בפועל ב־2024", "הסדר עובדי מדינה (דוגמה)"]],
  severance_withdrawal: ["משיכת פיצויים", ["0%", "שליש", "50%", "100%"]],
  insured_pay: ["שיעור השכר המבוטח", ["לפי נתוני ביטוח לאומי ב־2019", "90%", "100%"]],
  severance_contribution: ["הפרשה לפיצויים"],
};
const groups = [
  ["עובד ושכר", ["sex", "wage"]],
  ["מדיניות פנסיה והצמדות", ["retirement", "insured_pay", "severance_contribution", "benefit_indexation", "tax_indexation"]],
  ["כלכלה והתנהגות", ["market_return", "wage_growth", "fees", "severance_withdrawal"]],
];
const denominators = ["שכר אחרון", "שכר בגיל 60 (ריאלי קבוע)", "שכר בגיל 60 (מקודם לפרישה)", "ממוצע שכר בעשר השנים האחרונות"];
const pct = new Intl.NumberFormat("he-IL", {style: "percent", maximumFractionDigits: 2});
const money = new Intl.NumberFormat("he-IL", {style: "currency", currency: "ILS", maximumFractionDigits: 0});
const percent = value => pct.format(value);
const optionLabel = (axis, value) => labels[axis][1]?.[manifest.axes[axis].indexOf(value)] ?? percent(value);
let manifest, studies, lookup, selection, comparison, request = 0;

const studyLabels = {
  reference_2026: "תרחיש הייחוס של 2026",
  mof_2016: "משרד האוצר (2016)",
  oecd_israel_2025: "OECD — ישראל (2025)",
  simhon_zupnik_2026: "שמחון וזופניק (2026)",
};
const studyNotes = {
  reference_2026: "מודל לעובד או לעובדת מייצגים, ילידי 1996, המתחילים לחסוך בגיל 30. כפתור החזרה לייחוס מחזיר את הנחות 2026 עבור המין שנבחר.",
  mof_2016: "שחזור היסטורי מקורב לילידי 1986. שכר התחלתי, מסים, דמי ביטוח, עלויות ביטוח וקצבת אזרח ותיק לנשים מסתמכים בחלקם על אומדנים. הקצה העליון של רגישות התשואה טרם שוחזר. הנתונים כאן מחושבים ביחס לשכר האחרון במודל ההיסטורי.",
  oecd_israel_2025: "נתונים שפורסמו בטבלאות 4.1 ו־4.4. המודל של OECD מניח עובד יחיד שמתחיל בגיל 22 ומשתכר מכפלה קבועה של השכר הממוצע. יחסי התחלופה כוללים קצבאות ומחושבים ביחס לשכר האישי לפני הפרישה.",
  simhon_zupnik_2026: "הסימולציה אינה זמינה עד לאימות המקור הטכני המלא. גילי הקריירה, מסלולי השכר, מימון הביטוח, התשואות, המסים והגדרת השכר להשוואה טרם אומתו.",
};
const sourceLabels = {
  reference_2026: ["מדריך מס הכנסה ל־2026", "עדכון קצבאות ביטוח לאומי ל־2026", "מחקר השכר המבוטח"],
  mof_2016: ["המחקר המקורי של משרד האוצר"],
  oecd_israel_2025: ["הדוח המלא", "שיטת החישוב", "טבלת יחסי תחלופה ברוטו", "טבלת יחסי תחלופה נטו"],
  simhon_zupnik_2026: ["הודעת המועצה הלאומית לכלכלה", "קובץ שמופיע בהודעה", "ערוץ הפרסומים של משרד ראש הממשלה"],
};
const measureLabels = {
  gross_occupational: "תעסוקתי ברוטו",
  net_occupational: "תעסוקתי נטו",
  net_with_benefit: "נטו כולל קצבה",
};

function studyTable(caption, headings, rows) {
  const table = node("table");
  table.append(node("caption", caption));
  const header = table.createTHead().insertRow();
  for (const heading of headings) {
    const cell = node("th", heading);
    cell.scope = "col";
    header.append(cell);
  }
  const body = table.createTBody();
  for (const [label, ...values] of rows) {
    const row = body.insertRow();
    const cell = node("th", label);
    cell.scope = "row";
    row.append(cell);
    for (const value of values) row.append(node("td", percent(value)));
  }
  return table;
}

function renderStudy() {
  const id = el("study").value;
  const study = studies.presets[id];
  const panel = el("study-content");
  panel.replaceChildren(node("p", studyNotes[id]));
  const sex = selection.sex;
  const sexLabel = optionLabel("sex", sex);
  if (id === "mof_2016") {
    const {published, proxy} = study.by_sex[sex];
    panel.append(studyTable(`שכר אחרון · ${sexLabel}`, ["יחס תחלופה", "פורסם", "שחזור מקורב"],
      Object.entries(published).map(([key, value]) => [measureLabels[key], value, proxy[key]])));
  }
  if (id === "oecd_israel_2025") {
    panel.append(studyTable(`מדדים שפורסמו · ${sexLabel}`, ["מכפלת שכר", "ברוטו", "נטו"],
      Object.entries(study.published_by_multiple).sort(([a], [b]) => Number(a) - Number(b))
        .map(([multiple, values]) => [`×${multiple}`, values[sex].gross_with_benefit, values[sex].net_with_benefit])));
  }
  const sources = node("ul", undefined, "study-sources");
  for (const [index, url] of study.sources.entries()) {
    const item = node("li");
    const link = node("a", sourceLabels[id][index]);
    link.href = url;
    item.append(link);
    sources.append(item);
  }
  panel.append(sources);
}

function node(tag, value, className) {
  const element = document.createElement(tag);
  if (value !== undefined) element.textContent = value;
  if (className) element.className = className;
  return element;
}

async function fetchFile(name) {
  const response = await fetch(new URL(`data/${name}`, import.meta.url));
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response;
}

async function fetchShard(name) {
  if (typeof DecompressionStream === "function") {
    try {
      const bytes = await (await fetchFile(name)).arrayBuffer();
      const gzip = new Uint8Array(bytes, 0, Math.min(2, bytes.byteLength));
      if (gzip[0] !== 31 || gzip[1] !== 139) return JSON.parse(new TextDecoder().decode(bytes));
      const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip"));
      return await new Response(stream).json();
    } catch {
      // Older Safari versions and some hosts cannot decode a static gzip shard.
    }
  }
  return (await fetchFile(name.replace(/\.gz$/, ""))).json();
}

function controls() {
  const form = el("controls");
  form.replaceChildren();
  form.onsubmit = event => event.preventDefault();
  for (const [title, axes] of groups) {
    const fieldset = node("fieldset");
    fieldset.append(node("legend", title));
    for (const axis of axes) {
      const field = node("div");
      const label = node("label", labels[axis][0]);
      const select = node("select");
      select.id = label.htmlFor = axis;
      for (const value of manifest.axes[axis]) select.add(new Option(optionLabel(axis, value)));
      select.onchange = () => {
        selection = {...selection, [axis]: manifest.axes[axis][select.selectedIndex]};
        refresh();
      };
      field.append(label, select);
      fieldset.append(field);
    }
    form.append(fieldset);
  }
  const benchmark = el("benchmark");
  benchmark.replaceChildren();
  denominators.forEach((label, index) => benchmark.add(new Option(label, index)));
  const study = el("study");
  study.replaceChildren();
  for (const id of Object.keys(studies.presets)) study.add(new Option(studyLabels[id], id));
  study.value = studies.default;
  study.disabled = false;
  study.onchange = renderStudy;
  benchmark.onchange = refresh;
  benchmark.disabled = el("reset").disabled = el("compare").disabled = false;
  el("reset").onclick = () => {
    selection = {...manifest.baseline, sex: selection.sex};
    syncControls();
    study.value = studies.default;
    refresh();
  };
  el("compare").onclick = () => {
    comparison = comparison ? null : {...selection};
    el("compare").textContent = comparison ? "הסרת תרחיש ההשוואה" : "שמירה להשוואה";
    refresh();
  };
  syncControls();
}

function syncControls() {
  for (const axis of manifest.axis_order) el(axis).selectedIndex = manifest.axes[axis].indexOf(selection[axis]);
}

function resultCard(title, row, benchmark, className) {
  const [id, assets, months, pension, benefit, wage, benchmarks, grossPension, grossWage] = row;
  const [gross, occupational, total] = benchmarks[benchmark];
  const oldAge = total - occupational;
  const card = node("article", undefined, `card ${className}`);
  card.dataset.scenarioId = id;
  card.append(node("h3", title), node("strong", percent(total), "stat"), node("p", "נטו כולל קצבת אזרח ותיק"));
  const stack = node("div", undefined, "stack");
  stack.setAttribute("aria-hidden", "true");
  for (const portion of [occupational, oldAge]) {
    const segment = node("span");
    segment.style.flexGrow = Math.max(0, portion);
    stack.append(segment);
  }
  card.append(stack);
  const items = node("dl");
  for (const [label, value] of [
    ["פנסיה תעסוקתית נטו", percent(occupational)], ["קצבת אזרח ותיק נטו", percent(oldAge)],
    ["יחס תחלופה תעסוקתי ברוטו", percent(gross)],
    ["פנסיה נטו לחודש", money.format(pension)], ["קצבה נטו לחודש", money.format(benefit)],
    ["פנסיה ברוטו לחודש", money.format(grossPension)],
    ["שכר אחרון נטו לחודש", money.format(wage)], ["שכר אחרון ברוטו לחודש", money.format(grossWage)],
    ["נכסים בפרישה", money.format(assets)],
    ["גיל פרישה", months % 12 ? `${Math.floor(months / 12)} שנים ו־${months % 12} חודשים` : String(months / 12)],
  ]) {
    const entry = node("div");
    entry.append(node("dt", label), node("dd", value));
    items.append(entry);
  }
  card.append(items);
  return card;
}

function renderTornado(ranges, current) {
  const min = Math.min(...ranges.map(range => range.low.rate));
  const max = Math.max(...ranges.map(range => range.high.rate));
  const position = rate => (rate - min) / (max - min || 1) * 100;
  const rows = ranges.map(({axis, low, high}) => {
    const row = node("div", undefined, "range");
    row.dataset.axis = axis;
    const track = node("div", undefined, "track");
    track.setAttribute("aria-hidden", "true");
    const span = node("span", undefined, "interval");
    span.style.left = `${position(low.rate)}%`;
    span.style.width = `${position(high.rate) - position(low.rate)}%`;
    const marker = node("span", undefined, "marker");
    marker.style.left = `${position(current)}%`;
    track.append(span, marker);
    row.append(node("strong", labels[axis][0]), track,
      node("small", `${percent(low.rate)} (${optionLabel(axis, low.value)}) עד ${percent(high.rate)} (${optionLabel(axis, high.value)})`));
    return row;
  });
  el("tornado").replaceChildren(...rows);
}

async function refresh() {
  const version = ++request;
  const scenario = selection;
  renderStudy();
  const benchmark = Number(el("benchmark").value);
  const reference = {...manifest.baseline, sex: scenario.sex};
  const cards = [["תרחיש נוכחי", scenario, "current"], ["תרחיש ייחוס", reference, ""]];
  if (comparison) cards.push(["תרחיש שנשמר להשוואה", comparison, ""]);
  el("retry").hidden = true;
  el("status").textContent = "טוען נתוני תרחישים…";
  el("cards").replaceChildren();
  el("tornado").replaceChildren();
  try {
    const results = await Promise.all(cards.map(([, item]) => lookup(item)));
    if (version !== request) return;
    el("cards").replaceChildren(...cards.map(([title, , style], index) =>
      resultCard(title, results[index], benchmark, style)));
    el("status").textContent = `תרחיש ${locate(manifest, scenario).id} · הסכומים בשקלים ריאליים של 2026`;
    const ranges = await tornado(manifest, lookup, scenario, benchmark);
    if (version === request) renderTornado(ranges, results[0][6][benchmark][2]);
  } catch (error) {
    if (version === request) showError(error);
  }
}

function showError(error) {
  console.error(error);
  el("status").textContent = "לא ניתן לטעון את כל נתוני התרחיש.";
  el("retry").hidden = false;
}

async function start() {
  try {
    [manifest, studies] = await Promise.all(
      ["manifest.json", "studies.json"].map(async name => (await fetchFile(name)).json()),
    );
    selection = {...manifest.baseline, sex: manifest.axes.sex[0]};
    lookup = createLookup(manifest, fetchShard);
    controls();
    refresh();
  } catch (error) {
    showError(error);
  }
}

el("retry").onclick = () => lookup ? refresh() : start();
start();
