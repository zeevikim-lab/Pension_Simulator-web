import {createLookup, sensitivityPoints} from "./grid.mjs";

const el = id => document.getElementById(id);
const labels = {
  sex: ["מין", ["גבר", "אישה"]],
  wage: ["פרופיל שכר", ["⅔ מהשכר המייצג", "שכר מייצג", "פי 1.5", "פי 2", "לפי גיל ומין (הלמ״ס)"]],
  market_return: ["תשואה ריאלית בשוק ההון"],
  retirement: ["גיל פרישה", ["גיל הייחוס (67 לגברים, 65 לנשים)", "לפי תוחלת חיים (68 וחצי)", "70"]],
  wage_growth: ["צמיחת השכר הריאלית במשק"],
  benefit_indexation: ["הצמדת קצבת הזקנה", ["למחירים", "שליש מגידול השכר הריאלי", "מלוא גידול השכר הריאלי"]],
  tax_indexation: ["הצמדת מדרגות המס ודמי הביטוח", ["למחירים", "שליש מגידול השכר הריאלי", "מלוא גידול השכר הריאלי"]],
  fees: ["דמי ניהול", ["תקרה חוקית", "ממוצע בפועל ב־2024", "הסדר עובדי מדינה (דוגמה)"]],
  severance_withdrawal: ["שיעור משיכת הפיצויים", ["0%", "שליש", "50%", "100%"]],
  insured_pay: ["שיעור השכר המבוטח", ["משתנה לפי השכר – לפי מחקר במימון הביטוח הלאומי (נתוני 2019)", "85%", "100%"]],
  severance_contribution: ["שיעור ההפרשה לפיצויים"],
  career: ["מסלול תעסוקה וחיסכון", ["רציף מגיל 30", "רציף מגיל 25", "מגיל 25 עם חמש הפסקות של שנה"]],
  employee_policy: ["הפרשות העובד עד גיל 40", ["6% כרגיל", "0% עד גיל 40"]],
};
const groups = [
  ["תעסוקה והפקדות", ["career", "employee_policy"]],
  ["הנחות כלכליות", ["wage_growth", "market_return"]],
  ["החלטות החוסכים והמעסיקים", ["insured_pay", "fees", "severance_contribution", "severance_withdrawal"]],
  ["גיל הפרישה", ["retirement"]],
  ["מדיניות הממשלה", ["benefit_indexation", "tax_indexation"]],
];
const helpText = {
  career: "מסלולי גיל 25 מתארים ילידי 2001 שנכנסים ב־2026. במסלול עם הפסקות אין שכר או הפקדות בגילים 30, 35, 40, 45 ו־50. הכיסוי נמשך חמישה חודשים אוטומטית ועוד שבעה בהסדר שנבחר בזמן. הפרמיה ממומנת מצבירת התגמולים.",
  employee_policy: "בחלופת ההשעיה, העובד אינו מפקיד ואינו מקבל זיכוי על הפקדה בשנות העבודה עד גיל 40. בגיל 40 חוזרת הפקדת העובד ל־6%. הפקדות המעסיק והפיצויים ממשיכות בשנות העבודה. בתרגיל המדיניות נשמר בסיס הכיסוי הביטוחי הרגיל.",

  sex: "הבחירה משפיעה על גיל הייחוס לפרישה, מקדמי המרה, ביטוח ופרופיל השכר לפי גיל ומין.",
  wage: "מכפלה קבועה של השכר המייצג או מסלול לפי גיל ומין מנתוני הלמ״ס לשנת 2024. בגילים 25–29 משתמשים ביחס השכר של קבוצת הגיל הצעירה ביותר הזמינה. שכר גבוה מגדיל הפקדות, אך גם את השכר שלפיו נמדד יחס התחלופה.",
  wage_growth: "קצב העלייה של שכר המשק מעבר לעליית המחירים. הוא משפיע על השכר לאורך הקריירה ועל סכומים שנבחר להצמיד לשכר.",
  market_return: "תשואה שנתית של רכיב השוק אחרי אינפלציה ולפני דמי ניהול. תשואה גבוהה מגדילה את הצבירה. מנגנון הבטחת התשואה מיוצג בנפרד בקירוב.",
  insured_pay: "רק חלק זה של השכר משמש לחישוב ההפקדות. במחקר, השכר המבוטח היה 75.9%–90.7% מהשכר במשרות עם כיסוי. אין זה שיעור העובדים המכוסים. המיפוי משכר מייצג לנתוני המחקר הוא להמחשה. השכר המבוטח בפועל תלוי ברכיבי השכר ובהסדר החל.",
  severance_withdrawal: "משיכה מפחיתה את הכסף שנשאר לצבור תשואה ולממן קצבה. האפשרויות מתארות שיעורים בתרחיש, בכפוף לזכויות ולתנאים החלים בפועל.",
  fees: "דמי ניהול מההפקדה ומהצבירה מקטינים את החיסכון. התקרה היא מגבלה חוקית. הממוצע הוא נתון שנצפה וההסדר הוא דוגמה חוזית.",
  severance_contribution: "במודל 6% הוא שיעור ההפקדה המזערי לפי הסדר פנסיית חובה. 8.33% מדגים הפקדה מלאה בהסדר מתאים. הזכויות וההפקדות בפועל תלויות בדין ובהסכם החל.",
  retirement: "דחיית פרישה מאריכה את תקופת החיסכון ומשנה את מקדם הקצבה. במודל הזכאות לקצבת אזרח ותיק מתחילה בפרישה בכפוף להנחות הזכאות, גם בחלופות המדיניות. גיל 68 וחצי בחלופת תוחלת החיים משותף גם למסלולי הכניסה בגיל 25.",
  benefit_indexation: "הצמדה קובעת איך קצבת אזרח ותיק גדלה עם הזמן. מעבר להצמדה למחירים אפשר להוסיף חלק מגידול השכר הריאלי או את כולו.",
  tax_indexation: "הצמדה קובעת כיצד ספי מס ודמי ביטוח מתקדמים ביחס לשכר. כשהספים עולים לאט מהשכר, חלק גדול יותר מהשכר עשוי להתחייב בשיעורים גבוהים יותר.",
};
const denominators = ["שכר אחרון", "שכר בגיל 60 (ריאלי קבוע)", "שכר בגיל 60 (מקודם לפרישה)", "ממוצע שכר בעשר השנים האחרונות", "שכר בגיל 65 (ריאלי קבוע)"];
const pct = new Intl.NumberFormat("he-IL", {style: "percent", maximumFractionDigits: 2});
const money = new Intl.NumberFormat("he-IL", {style: "currency", currency: "ILS", maximumFractionDigits: 0});
const percent = value => value == null ? "—" : pct.format(value);
const optionLabel = (axis, value) => labels[axis][1]?.[manifest.axes[axis].indexOf(value)] ?? percent(value);
let manifest, lookup, selection, request = 0;
let chartSeries = [];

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

function axisControl(axis) {
  const field = node("fieldset");
  field.id = axis;
  const legend = node("legend", labels[axis][0]);
  const info = node("button", "ⓘ", "info-button");
  info.type = "button";
  info.setAttribute("aria-label", `הסבר: ${labels[axis][0]}`);
  info.setAttribute("aria-expanded", "false");
  info.setAttribute("aria-controls", `${axis}-help`);
  const help = node("p", helpText[axis], "control-help");
  help.id = `${axis}-help`;
  help.hidden = true;
  if (axis === "insured_pay") {
    const source = node("a", "למחקר השכר המבוטח");
    source.href = "https://www.btl.gov.il/Mediniyut/BakashatNetunim/dohot/Documents/Spivak2023.pdf";
    help.append(" ", source);
  }
  info.onclick = () => {
    help.hidden = !help.hidden;
    info.setAttribute("aria-expanded", String(!help.hidden));
  };
  legend.append(info);
  field.append(legend, help);
  const options = node("div", undefined, "options");
  for (const [index, value] of manifest.axes[axis].entries()) {
    const label = node("label", undefined, "choice");
    const radio = node("input");
    radio.type = "radio";
    radio.name = axis;
    radio.value = index;
    radio.onchange = () => {
      selection = {...selection, [axis]: value};
      refresh();
    };
    label.append(radio, node("span", optionLabel(axis, value)));
    options.append(label);
  }
  field.append(options);
  if (axis === "insured_pay") field.append(node("p", undefined, "insured-rate"));
  return field;
}

function controls() {
  const form = el("controls");
  form.replaceChildren();
  form.onsubmit = event => event.preventDefault();
  for (const [title, axes] of groups) {
    const group = node("section", undefined, "control-group");
    group.append(node("h3", title));
    group.append(...axes.map(axisControl));
    form.append(group);
  }
  el("worker-controls").replaceChildren(axisControl("sex"));

  const benchmark = el("benchmark");
  benchmark.replaceChildren();
  denominators.forEach((label, index) => benchmark.add(new Option(label, index)));
  benchmark.onchange = () => {
    refresh();
    refreshSensitivity();
  };
  benchmark.disabled = el("reset").disabled = false;
  el("reset").onclick = resetAssumptions;
  for (const radio of document.querySelectorAll('input[name="sensitivity-sex"]')) {
    radio.disabled = false;
    radio.onchange = refreshSensitivity;
  }
  syncControls();
}

function syncControls() {
  for (const axis of manifest.axis_order.filter(axis => axis !== "wage")) {
    el(axis).querySelectorAll("input")[manifest.axes[axis].indexOf(selection[axis])].checked = true;
  }
}

function resetAssumptions() {
  selection = {...manifest.baseline, sex: selection.sex, wage: selection.wage};
  syncControls();
  refresh();
}

function renderResults(results, benchmark) {
  const table = node("table", undefined, "results-table");
  table.append(node("caption", `שכר להשוואה: ${denominators[benchmark]}`));
  const header = table.createTHead().insertRow();
  ["מדד", ...wageLabels].forEach((heading, index) => {
    const cell = node("th", heading);
    cell.scope = "col";
    if (index) cell.dataset.scenarioId = results[index - 1][0];
    header.append(cell);
  });

  function section(title, rows) {
    const body = table.createTBody();
    const groupHeading = node("th", title);
    groupHeading.scope = "rowgroup";
    groupHeading.colSpan = results.length + 1;
    body.insertRow().append(groupHeading);
    for (const [label, value, format] of rows) {
      const row = body.insertRow();
      const heading = node("th", label);
      heading.scope = "row";
      row.append(heading);
      for (const result of results) {
        const cell = node("td", format(value(result)));
        cell.dir = /[א-ת]/u.test(cell.textContent) ? "rtl" : "ltr";
        row.append(cell);
      }
    }
  }

  const nis = value => value == null ? "—" : money.format(value);
  const wageRows = [
    ["שכר חודשי אחרון ברוטו", row => row[8], nis],
    ["שכר חודשי אחרון נטו", row => row[5], nis],
  ];
  if (benchmark) wageRows.push(
    ["שכר חודשי להשוואה ברוטו", row => row[9][benchmark - 1]?.[0], nis],
    ["שכר חודשי להשוואה נטו", row => row[9][benchmark - 1]?.[1], nis],
  );
  section("לפני הפרישה", wageRows);
  section("הכנסה חודשית בפרישה", [
    ["פנסיה תעסוקתית ברוטו", row => row[7], nis],
    ["פנסיה תעסוקתית נטו", row => row[3], nis],
    ["קצבת אזרח ותיק נטו", row => row[4], nis],
    ["סך ההכנסה נטו", row => row[10], nis],
  ]);
  section("יחסי תחלופה", [
    ["תעסוקתי ברוטו", row => row[6][benchmark]?.[0], percent],
    ["תעסוקתי נטו", row => row[6][benchmark]?.[1], percent],
    ["נטו כולל קצבת אזרח ותיק", row => row[6][benchmark]?.[2], percent],
  ]);
  section("צבירה וגיל פרישה", [
    ["נכסים שנצברו לפרישה", row => row[1], nis],
    ["גיל פרישה", row => row[2], months => months % 12
      ? `${Math.floor(months / 12)} שנים ו־${months % 12} חודשים` : String(months / 12)],
  ]);
  const container = el("result-table");
  container.replaceChildren(table);

}

const sensitivityLabels = {
  "return-low": "תשואה 1.6%",
  "return-high": "תשואה 7.5%",
  "growth-low": "צמיחת שכר 0.75%",
  "growth-mid": "צמיחת שכר 1.2%",
  "withdraw-all": "משיכה מלאה",
  "withdraw-none": "ללא משיכה",
  "retire-70": "פרישה בגיל 70",
  "benefit-prices": "קצבה צמודה למחירים",
  "retire-longevity": "פרישה בגיל 68½",
  "benefit-third": "קצבה צמודה לשליש",
  "return-mid-low": "תשואה 3.3%",
  "return-mid-high": "תשואה 5.7%",
  "withdraw-third": "משיכת שליש",
};
let sensitivityData, sensitivityPending;
let sensitivityVersion = 0;
const signed = new Intl.NumberFormat("he-IL", {maximumFractionDigits: 2, signDisplay: "exceptZero"});

function renderSensitivity(benchmark) {
  const sex = document.querySelector('input[name="sensitivity-sex"]:checked').value;
  const references = Object.fromEntries(sensitivityData.filter(point => point.id === "reference")
    .map(point => [point.sex, point.rates[benchmark]]));
  const alternatives = sensitivityData.filter(point => point.id !== "reference" &&
    point.rates[benchmark] != null && references[point.sex] != null).map(point => ({
    ...point, rate: point.rates[benchmark],
    delta: (point.rates[benchmark] - references[point.sex]) * 100,
  }));
  const limit = Math.max(5, Math.ceil(Math.max(...alternatives.map(point => Math.abs(point.delta))) / 5) * 5);
  const reference = el("sensitivity-reference");
  reference.textContent = `יחס תחלופה בייחוס 2026: ${percent(references[sex])}`;
  reference.dataset.rate = references[sex];
  const plot = el("sensitivity-plot");
  if (references[sex] == null) {
    plot.replaceChildren(node("p", "אין שכר בגיל ההשוואה בתרחיש הייחוס."));
    el("sensitivity-content").hidden = false;
    return;
  }
  plot.dataset.scale = limit;
  const axis = node("div", undefined, "bar-axis");
  axis.dir = "ltr";
  axis.append(node("span", signed.format(-limit)), node("span", "0"), node("span", signed.format(limit)));
  const heading = node("div", undefined, "bar-row bar-heading");
  heading.append(node("span", "חלופה"), axis, node("span", "פער · תוצאה"));
  plot.replaceChildren(heading);
  const sorted = alternatives.filter(point => point.sex === sex).sort((a, b) => Math.abs(b.delta) - Math.abs(a.delta));
  for (const point of sorted) {
    const row = node("div", undefined, "bar-row");
    row.dataset.point = point.id;
    row.dataset.rate = point.rate;
    row.dataset.delta = point.delta;
    const track = node("span", undefined, "bar-track");
    track.setAttribute("aria-hidden", "true");
    const bar = node("span", undefined, point.delta < 0 ? "bar negative" : "bar positive");
    bar.style.width = `${Math.abs(point.delta) / (2 * limit) * 100}%`;
    track.append(bar);
    const numbers = node("span", undefined, "bar-numbers");
    const delta = node("strong", signed.format(point.delta));
    delta.dir = "ltr";
    const rate = node("span", percent(point.rate));
    rate.dir = "ltr";
    numbers.append(delta, rate);
    const description = Object.entries(point.changes).map(([key, value]) => `${labels[key][0]}: ${optionLabel(key, value)}`).join("");
    row.title = description;
    row.append(node("span", sensitivityLabels[point.id]), track, numbers);
    plot.append(row);
  }
  el("sensitivity-content").hidden = false;
}

async function refreshSensitivity() {
  const version = ++sensitivityVersion;
  const status = el("sensitivity-status");
  const benchmark = Number(el("benchmark").value);
  el("sensitivity-retry").hidden = true;
  try {
    sensitivityPending ??= sensitivityPoints(manifest, lookup).catch(error => {
      sensitivityPending = undefined;
      throw error;
    });
    sensitivityData = await sensitivityPending;
    if (version !== sensitivityVersion) return;
    renderSensitivity(benchmark);
    status.textContent = "";
  } catch (error) {
    if (version !== sensitivityVersion) return;
    console.error(error);
    status.textContent = "לא ניתן לטעון את נתוני הרגישות.";
    el("sensitivity-content").hidden = true;
    el("sensitivity-retry").hidden = false;
  }
}

const wageLabels = ["⅔", "1", "1.5", "2", "לפי גיל ומין"];
const colors = {male: "#086953", female: "#9b481f"};

async function wageSeries(scenario, benchmark) {
  return Promise.all(manifest.axes.sex.map(async sex => {
    const rows = await Promise.all(manifest.axes.wage.map(wage => lookup({...scenario, sex, wage})));
    return {sex, rows, values: rows.map(row => row[6][benchmark]?.[2]), label: optionLabel("sex", sex)};
  }));
}

function drawChart() {
  const canvas = el("wage-chart");
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  if (!width || !height || !chartSeries.length) return;
  const scale = window.devicePixelRatio || 1;
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);
  const ctx = canvas.getContext("2d");
  ctx.scale(scale, scale);

  const left = 45, right = width - 12, top = 25, bottom = height - 35;
  const split = left + (right - left) * .75;
  const empiricalX = (split + right) / 2;
  const values = chartSeries.flatMap(line => line.values).filter(value => value != null);
  const interval = .1;
  const low = Math.floor(Math.min(...values) / interval) * interval;
  const high = Math.max(low + 2 * interval, Math.ceil(Math.max(...values) / interval) * interval);
  const wages = manifest.axes.wage.filter(wage => typeof wage === "number");
  const x = wage => left + (wage - wages[0]) / (wages.at(-1) - wages[0]) * (split - left - 48) + 22;
  const y = rate => bottom - (rate - low) / (high - low) * (bottom - top);
  ctx.font = "13px system-ui";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#425c54";
  for (let rate = low; rate <= high + 1e-8; rate += interval) {
    ctx.strokeStyle = "#dce6e2";
    ctx.beginPath();
    ctx.moveTo(left, y(rate));
    ctx.lineTo(right, y(rate));
    ctx.stroke();
    ctx.textAlign = "right";
    ctx.fillText(percent(rate), left - 6, y(rate));
  }
  ctx.textAlign = "center";
  wages.forEach((wage, index) => ctx.fillText(wageLabels[index], x(wage), bottom + 19));
  ctx.fillText("לפי גיל ומין", empiricalX, bottom + 19);
  ctx.strokeStyle = "#a9bcb4";
  ctx.beginPath();
  ctx.moveTo(split, top);
  ctx.lineTo(split, bottom);
  ctx.stroke();

  for (const line of [...chartSeries].reverse().filter(line => line.values.some(value => value != null))) {
    ctx.strokeStyle = ctx.fillStyle = colors[line.sex];
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    wages.forEach((wage, index) => ctx.lineTo(x(wage), y(line.values[index])));
    ctx.stroke();
    [...wages.map(x), empiricalX].forEach((px, index) => {
      const py = y(line.values[index]);
      ctx.beginPath();
      if (line.sex === "male") ctx.arc(px, py, 4, 0, Math.PI * 2);
      else ctx.rect(px - 4, py - 4, 8, 8);
      ctx.fill();
    });
  }
  ctx.font = width < 440 ? "600 10px system-ui" : "600 12px system-ui";
  const [male, female] = chartSeries;
  [...wages.map(x), empiricalX].forEach((px, index) => {
    const ordered = [male, female].filter(line => line.values[index] != null)
      .sort((a, b) => b.values[index] - a.values[index]);
    ordered.forEach((line, position) => {
      ctx.fillStyle = colors[line.sex];
      const label = percent(line.values[index]);
      const py = y(line.values[index]) + (position === 0 ? -12 : 12);
      ctx.strokeStyle = "white";
      ctx.lineWidth = 3;
      ctx.strokeText(label, px, py);
      ctx.fillText(label, px, py);
    });
  });
}

function renderChart(series) {
  chartSeries = series;
  const legend = el("chart-legend");
  legend.replaceChildren(...series.filter(line => line.values.some(value => value != null)).map(line => {
    const item = node("li", line.label, `${line.sex}`);
    const swatch = node("span");
    swatch.setAttribute("aria-hidden", "true");
    item.prepend(swatch);
    return item;
  }));
  el("chart-content").hidden = false;
  drawChart();
}

async function refresh() {
  const version = ++request;
  const scenario = selection;
  const benchmark = Number(el("benchmark").value);
  el("retry").hidden = true;
  el("status").textContent = "טוען נתוני תרחישים…";
  el("chart-content").setAttribute("aria-busy", "true");
  el("result-table").setAttribute("aria-busy", "true");
  const insuredRate = el("insured_pay").querySelector(".insured-rate");
  try {
    const series = await wageSeries(scenario, benchmark);
    if (version !== request) return;
    renderChart(series);
    const {rows} = series.find(line => line.sex === scenario.sex);
    renderResults(rows, benchmark);
    el("status").textContent = "";
    el("chart-content").removeAttribute("aria-busy");
    el("result-table").removeAttribute("aria-busy");
    insuredRate.hidden = scenario.insured_pay !== "study_2019";
    if (scenario.insured_pay === "study_2019") {
      insuredRate.textContent = `שיעור מבוטח בשכר המייצג בחודש העבודה האחרון (${optionLabel("sex", scenario.sex)}): ${percent(rows[1][11])}`;
    }
  } catch (error) {
    if (version === request) showError(error);
  }
}

function showError(error) {
  console.error(error);
  el("chart-content").removeAttribute("aria-busy");
  el("result-table").removeAttribute("aria-busy");
  el("chart-content").hidden = true;
  el("result-table").replaceChildren();
  el("status").textContent = "לא ניתן לטעון את כל נתוני התרחיש.";
  el("retry").hidden = false;
}

async function start() {
  try {
    manifest = await (await fetchFile("manifest.json")).json();
    selection = {...manifest.baseline, sex: manifest.axes.sex[0]};
    lookup = createLookup(manifest, fetchShard);
    controls();
    refresh();
    refreshSensitivity();
  } catch (error) {
    showError(error);
  }
}

if (matchMedia("(max-width: 760px)").matches) el("assumption-panel").open = false;
document.querySelector(".assumptions-link").onclick = () => { el("assumption-panel").open = true; };
new ResizeObserver(drawChart).observe(el("wage-chart"));
el("sensitivity-retry").onclick = refreshSensitivity;
el("methodology-link").onclick = () => { el("methodology").open = true; };
el("retry").onclick = () => lookup ? refresh() : start();
start();
