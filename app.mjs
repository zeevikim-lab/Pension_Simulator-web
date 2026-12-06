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
  insured_pay: ["שיעור השכר המבוטח", ["משתנה לפי השכר – לפי מחקר במימון הביטוח הלאומי (נתוני 2019)", "90%", "100%"]],
  severance_contribution: ["שיעור ההפרשה לפיצויים"],
};
const groups = [
  ["הנחות כלכליות", ["wage_growth", "market_return"]],
  ["החלטות החוסכים והמעסיקים", ["insured_pay", "fees", "severance_contribution", "severance_withdrawal"]],
  ["גיל הפרישה", ["retirement"]],
  ["מדיניות הממשלה", ["benefit_indexation", "tax_indexation"]],
];
const helpText = {
  sex: "הבחירה משפיעה על גיל הייחוס לפרישה, מקדמי המרה, ביטוח ופרופיל השכר לפי גיל ומין.",
  wage: "מכפלה קבועה של השכר המייצג או מסלול לפי גיל ומין מנתוני הלמ״ס לשנת 2024. שכר גבוה מגדיל הפקדות, אך גם את השכר שלפיו נמדד יחס התחלופה.",
  wage_growth: "קצב העלייה של שכר המשק מעבר לעליית המחירים. הוא משפיע על השכר לאורך הקריירה ועל סכומים שנבחר להצמיד לשכר.",
  market_return: "תשואה שנתית של רכיב השוק אחרי אינפלציה ולפני דמי ניהול. תשואה גבוהה מגדילה את הצבירה. מנגנון הבטחת התשואה מיוצג בנפרד בקירוב.",
  insured_pay: "רק חלק זה של השכר משמש לחישוב ההפקדות. במחקר, השכר המבוטח היה 75.9%–90.7% מהשכר במשרות עם כיסוי. אין זה שיעור העובדים המכוסים. המיפוי משכר מייצג לנתוני המחקר הוא להמחשה. השכר המבוטח בפועל תלוי ברכיבי השכר ובהסדר החל.",
  severance_withdrawal: "משיכה מפחיתה את הכסף שנשאר לצבור תשואה ולממן קצבה. האפשרויות מתארות שיעורים בתרחיש, בכפוף לזכויות ולתנאים החלים בפועל.",
  fees: "דמי ניהול מההפקדה ומהצבירה מקטינים את החיסכון. התקרה היא מגבלה חוקית. הממוצע הוא נתון שנצפה וההסדר הוא דוגמה חוזית.",
  severance_contribution: "במודל 6% הוא שיעור ההפקדה המזערי לפי הסדר פנסיית חובה. 8.33% מדגים הפקדה מלאה בהסדר מתאים. הזכויות וההפקדות בפועל תלויות בדין ובהסכם החל.",
  retirement: "דחיית פרישה מאריכה את תקופת החיסכון ומשנה את מקדם הקצבה. במודל הזכאות לקצבת אזרח ותיק מתחילה בפרישה בכפוף להנחות הזכאות, גם בחלופות המדיניות.",
  benefit_indexation: "הצמדה קובעת איך קצבת אזרח ותיק גדלה עם הזמן. מעבר להצמדה למחירים אפשר להוסיף חלק מגידול השכר הריאלי או את כולו.",
  tax_indexation: "הצמדה קובעת כיצד ספי מס ודמי ביטוח מתקדמים ביחס לשכר. כשהספים עולים לאט מהשכר, חלק גדול יותר מהשכר עשוי להתחייב בשיעורים גבוהים יותר.",
};
const packageNotes = {
  reference_2026: "החבילה מחזירה את הנחות המדיניות והכלכלה לייחוס 2026. מאפייני העובד בטבלה נבחרים בנפרד.",
  custom: "ההנחות שונו ביחס לחבילת הייחוס של 2026.",
  oecd_israel_2025: "חבילה להפעלה אינה זמינה. מכפלות 1 ו־2 זמינות במודל; מכפלת 0.5, תחילת עבודה בגיל 22 ותשואה נטו של 2.5% אינן שקולות להגדרות שבמודל. המדדים שפורסמו מוצגים בנפרד.",
  mof_2016: "חבילה להפעלה אינה זמינה. גיל הכניסה 30 וגיל פרישה 67 לגברים זמינים, אך גיל 62 לנשים והכיול ההיסטורי אינם זמינים ברשת. מוצגים המדדים שפורסמו והשחזור המקורב בנפרד.",
  simhon_zupnik_2026: "חבילה להפעלה אינה זמינה. ביטול הפקדות עובד עד גיל 40 ומסלולי שכר לפי חמישונים אינם זמינים ברשת. אימות המקור הטכני עדיין נדרש.",
};
const denominators = ["שכר אחרון", "שכר בגיל 60 (ריאלי קבוע)", "שכר בגיל 60 (מקודם לפרישה)", "ממוצע שכר בעשר השנים האחרונות"];
const pct = new Intl.NumberFormat("he-IL", {style: "percent", maximumFractionDigits: 2});
const money = new Intl.NumberFormat("he-IL", {style: "currency", currency: "ILS", maximumFractionDigits: 0});
const percent = value => pct.format(value);
const optionLabel = (axis, value) => labels[axis][1]?.[manifest.axes[axis].indexOf(value)] ?? percent(value);
let manifest, studies, lookup, selection, comparison, request = 0;
let chartSeries = [];

const studyLabels = {
  reference_2026: "תרחיש הייחוס של 2026",
  mof_2016: "משרד האוצר (2016)",
  oecd_israel_2025: "OECD — ישראל (2025)",
  simhon_zupnik_2026: "שמחון וזופניק (2026)",
};
const studyNotes = {
  reference_2026: "מודל לעובד או לעובדת מייצגים, ילידי 1996, המתחילים לחסוך בגיל 30. כפתור החזרה לייחוס מחזיר את הנחות 2026. מאפייני העובד בטבלה נבחרים בנפרד.",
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

const workerAxes = ["sex", "wage"];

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
    source.href = studies.presets.reference_2026.sources[2];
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
      if (!workerAxes.includes(axis)) syncPackage();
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
  el("worker-controls").replaceChildren(...workerAxes.map(axisControl));

  const benchmark = el("benchmark");
  benchmark.replaceChildren();
  denominators.forEach((label, index) => benchmark.add(new Option(label, index)));
  const study = el("study");
  const packageSelect = el("package");
  study.replaceChildren();
  packageSelect.replaceChildren();
  for (const id of ["reference_2026", "oecd_israel_2025", "mof_2016", "simhon_zupnik_2026"]) {
    study.add(new Option(studyLabels[id], id));
    packageSelect.add(new Option(studyLabels[id], id));
  }
  const custom = new Option("הנחות מותאמות", "custom");
  custom.disabled = true;
  packageSelect.add(custom);
  study.value = studies.default;
  study.onchange = renderStudy;
  benchmark.onchange = () => {
    refresh();
    refreshSensitivity();
  };
  el("show-reference").onchange = refresh;
  for (const control of [study, packageSelect, benchmark, el("show-reference"), el("reset"), el("compare")]) {
    control.disabled = false;
  }
  packageSelect.onchange = () => {
    const id = packageSelect.value;
    if (id === studies.default) resetAssumptions();
    else {
      study.value = id;
      renderStudy();
      showPackageStatus(id);
    }
  };
  el("reset").onclick = resetAssumptions;
  el("compare").onclick = () => {
    comparison = comparison ? null : {...selection};
    el("compare").textContent = comparison ? "הסרת תרחיש ההשוואה" : "שמירה להשוואה";
    refresh();
  };
  for (const radio of document.querySelectorAll('input[name="sensitivity-sex"]')) {
    radio.disabled = false;
    radio.onchange = refreshSensitivity;
  }
  syncControls();
}

function showPackageStatus(id) {
  const status = el("package-status");
  status.textContent = packageNotes[id];
  if (id !== studies.default && id !== "custom") {
    const link = node("a", "למחקר ולמקורות");
    link.href = "#studies";
    status.append(" ", link);
  }
}

function syncPackage() {
  const isReference = Object.entries(manifest.baseline).every(([axis, value]) => workerAxes.includes(axis) || selection[axis] === value);
  const id = isReference ? studies.default : "custom";
  el("package").value = id;
  showPackageStatus(id);
}

function syncControls() {
  for (const axis of manifest.axis_order) {
    el(axis).querySelectorAll("input")[manifest.axes[axis].indexOf(selection[axis])].checked = true;
  }
  syncPackage();
}

function resetAssumptions() {
  selection = {...manifest.baseline, sex: selection.sex, wage: selection.wage};
  syncControls();
  el("study").value = studies.default;
  refresh();
}

function renderResults(cases, results, benchmark) {
  const table = node("table", undefined, "results-table");
  table.append(node("caption", `שכר להשוואה: ${denominators[benchmark]}`));
  const header = table.createTHead().insertRow();
  ["מדד", ...cases.map(([title]) => title)].forEach((heading, index) => {
    const cell = node("th", heading);
    cell.scope = "col";
    if (index) cell.dataset.scenarioId = results[index - 1][0];
    header.append(cell);
  });

  function section(title, rows) {
    const body = table.createTBody();
    const groupHeading = node("th", title);
    groupHeading.scope = "rowgroup";
    groupHeading.colSpan = cases.length + 1;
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

  const nis = value => money.format(value);
  const wageRows = [
    ["שכר חודשי אחרון ברוטו", row => row[8], nis],
    ["שכר חודשי אחרון נטו", row => row[5], nis],
  ];
  if (benchmark) wageRows.push(
    ["שכר חודשי להשוואה ברוטו", row => row[9][benchmark - 1][0], nis],
    ["שכר חודשי להשוואה נטו", row => row[9][benchmark - 1][1], nis],
  );
  section("לפני הפרישה", wageRows);
  section("הכנסה חודשית בפרישה", [
    ["פנסיה תעסוקתית ברוטו", row => row[7], nis],
    ["פנסיה תעסוקתית נטו", row => row[3], nis],
    ["קצבת אזרח ותיק נטו", row => row[4], nis],
    ["סך ההכנסה נטו", row => row[10], nis],
  ]);
  section("יחסי תחלופה", [
    ["תעסוקתי ברוטו", row => row[6][benchmark][0], percent],
    ["תעסוקתי נטו", row => row[6][benchmark][1], percent],
    ["נטו כולל קצבת אזרח ותיק", row => row[6][benchmark][2], percent],
  ]);
  section("צבירה וגיל פרישה", [
    ["נכסים שנצברו לפרישה", row => row[1], nis],
    ["גיל פרישה", row => row[2], months => months % 12
      ? `${Math.floor(months / 12)} שנים ו־${months % 12} חודשים` : String(months / 12)],
  ]);
  const container = el("result-table");
  container.replaceChildren(table);
  // A saved comparison can make the table wider than the smallest screen.
  if (comparison) {
    container.tabIndex = 0;
    container.setAttribute("role", "region");
    container.setAttribute("aria-labelledby", "numerical");
  } else {
    container.removeAttribute("tabindex");
    container.removeAttribute("role");
    container.removeAttribute("aria-labelledby");
  }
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
  "combined-one": "שילוב א׳",
  "combined-two": "שילוב ב׳",
  "retire-longevity": "פרישה בגיל 68½",
  "benefit-third": "קצבה צמודה לשליש",
  "return-mid-low": "תשואה 3.3%",
  "return-mid-high": "תשואה 5.7%",
  "withdraw-third": "משיכת שליש",
};
let sensitivityData, sensitivityPending;
let sensitivityVersion = 0;
let plotPoints = [];
let plotTicks = [];

function sensitivityDescription(point) {
  const assumptions = Object.entries(point.changes);
  if (!assumptions.length) {
    return `הנחות ייחוס 2026. צמיחת השכר הריאלית בייחוס היא ${percent(manifest.baseline.wage_growth)}, הגבוהה מבין האפשרויות במודל.`;
  }
  return assumptions.map(([axis, value]) => `${labels[axis][0]}: ${optionLabel(axis, value)}`)
    .join(" · ") + ". יתר ההנחות לפי ייחוס 2026.";
}

function positionSensitivity() {
  const plot = el("sensitivity-plot");
  const width = plot.clientWidth;
  if (!width || !plotPoints.length) return;
  const padding = 32;
  const x = fraction => padding + fraction * (width - 2 * padding);
  const labelWidth = 116;
  const lanes = [[], []];
  for (const [index, point] of plotPoints.entries()) {
    point.x = x(point.fraction);
    point.center = Math.max(labelWidth / 2, Math.min(width - labelWidth / 2, point.x));
    const firstSide = index % 2;
    const available = rightEdges => {
      const lane = rightEdges.findIndex(edge => edge + 5 <= point.center - labelWidth / 2);
      return lane < 0 ? rightEdges.length : lane;
    };
    const firstLane = available(lanes[firstSide]);
    const otherLane = available(lanes[1 - firstSide]);
    point.side = firstLane <= otherLane ? firstSide : 1 - firstSide;
    point.lane = Math.min(firstLane, otherLane);
    lanes[point.side][point.lane] = point.center + labelWidth / 2;
  }
  const laneHeight = 42;
  const axis = lanes[0].length * laneHeight + 20;
  plot.style.height = `${axis + 30 + lanes[1].length * laneHeight}px`;
  plot.style.setProperty("--axis-y", `${axis}px`);
  for (const [tick, fraction] of plotTicks) tick.style.left = `${x(fraction)}px`;
  for (const {button, dot, leader, x: px, center, side, lane} of plotPoints) {
    const up = side === 0;
    const labelY = up ? axis - 22 - laneHeight * lane : axis + 35 + laneHeight * lane;
    const dx = center - px;
    const dy = labelY - axis;
    button.style.left = `${center}px`;
    button.style.top = `${labelY}px`;
    button.style.width = `${labelWidth}px`;
    dot.style.left = leader.style.left = `${px}px`;
    leader.style.width = `${Math.hypot(dx, dy)}px`;
    leader.style.transform = `rotate(${Math.atan2(dy, dx)}rad)`;
  }
}

function renderSensitivity(benchmark) {
  const plot = el("sensitivity-plot");
  const more = el("sensitivity-more").getAttribute("aria-expanded") === "true";
  const sex = document.querySelector('input[name="sensitivity-sex"]:checked').value;
  const all = sensitivityData.map(point => ({...point, rate: point.rates[benchmark]}));
  // The domain includes both sexes and the additional points, so revealing
  // alternatives or switching sex never changes the scale for this denominator.
  const tickStep = 10;
  const low = Math.floor(Math.min(...all.map(point => point.rate)) * 100 / tickStep) * tickStep;
  const high = Math.ceil(Math.max(...all.map(point => point.rate)) * 100 / tickStep) * tickStep;
  const fraction = rate => (rate * 100 - low) / (high - low);
  plot.replaceChildren(node("span", undefined, "sensitivity-axis"));
  plotTicks = [];
  for (let tick = low; tick <= high; tick += tickStep) {
    const label = node("span", `${tick}%`, "plot-tick");
    plotTicks.push([label, fraction(tick / 100)]);
    plot.append(label);
  }

  plotPoints = all.filter(point => point.sex === sex && (more || !point.extra))
    .sort((a, b) => a.rate - b.rate).map(point => {
      const kind = point.id === "reference" ? "reference" : Object.keys(point.changes).length > 1 ? "combined" : "single";
      const button = node("button", undefined, `point-label ${kind}`);
      button.type = "button";
      button.dataset.point = point.id;
      button.dataset.rate = point.rate;
      const title = kind === "reference"
        ? `ייחוס · צמיחה ${percent(manifest.baseline.wage_growth)}`
        : sensitivityLabels[point.id];
      button.append(node("span", title), node("strong", percent(point.rate)));
      const description = sensitivityDescription(point);
      button.title = description;
      button.onclick = button.onfocus = () => {
        el("point-detail").textContent = `${title} · ${description}`;
      };
      const dot = node("span", undefined, `plot-dot dot ${kind}`);
      const leader = node("span", undefined, "plot-leader");
      dot.setAttribute("aria-hidden", "true");
      leader.setAttribute("aria-hidden", "true");
      plot.append(leader, dot, button);
      return {fraction: fraction(point.rate), button, dot, leader};
    });
  el("point-detail").textContent = "בחרו תווית בתרשים להצגת ההנחות.";
  el("sensitivity-content").hidden = false;
  positionSensitivity();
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

const wageLabels = ["⅔", "1", "1.5", "2"];
const colors = {male: "#086953", female: "#9b481f"};

async function wageSeries(scenario, benchmark, showReference) {
  const cases = manifest.axes.sex.map(sex => ({...scenario, sex}));
  const lines = cases.map(item => ({scenario: item, reference: false}));
  if (showReference) {
    for (const {sex} of cases) lines.push({scenario: {...manifest.baseline, sex}, reference: true});
  }
  return Promise.all(lines.map(async line => {
    const {sex} = line.scenario;
    const values = await Promise.all(manifest.axes.wage.filter(wage => typeof wage === "number")
      .map(async wage => (await lookup({...line.scenario, wage}))[6][benchmark][2]));
    return {...line, sex, values, label: `${optionLabel("sex", sex)}${line.reference ? " · ייחוס 2026" : ""}`};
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

  const left = 44, right = width - 18, top = 14, bottom = height - 31;
  const values = chartSeries.flatMap(line => line.values);
  const interval = .1;
  const low = Math.floor(Math.min(...values) / interval) * interval;
  const high = Math.max(low + 2 * interval, Math.ceil(Math.max(...values) / interval) * interval);
  const wages = manifest.axes.wage.filter(wage => typeof wage === "number");
  const x = wage => left + (wage - wages[0]) / (wages.at(-1) - wages[0]) * (right - left);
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

  for (const line of [...chartSeries].reverse()) {
    ctx.strokeStyle = ctx.fillStyle = colors[line.sex];
    ctx.lineWidth = line.reference ? 5 : 2.5;
    ctx.globalAlpha = line.reference ? .53 : 1;
    ctx.setLineDash(line.reference ? [6, 5] : []);
    ctx.beginPath();
    wages.forEach((wage, index) => ctx.lineTo(x(wage), y(line.values[index])));
    ctx.stroke();
    if (line.reference) continue;
    wages.forEach((wage, index) => {
      const px = x(wage), py = y(line.values[index]);
      ctx.beginPath();
      if (line.sex === "male") ctx.arc(px, py, 4, 0, Math.PI * 2);
      else ctx.rect(px - 4, py - 4, 8, 8);
      ctx.fill();
    });
  }
}

function renderChart(series) {
  chartSeries = series;
  const legend = el("chart-legend");
  legend.replaceChildren(...series.map(line => {
    const item = node("li", line.label, `${line.sex}${line.reference ? " reference" : ""}`);
    const swatch = node("span");
    swatch.setAttribute("aria-hidden", "true");
    item.prepend(swatch);
    return item;
  }));
  el("chart-table").replaceChildren(studyTable("נטו כולל קצבה לפי מכפלת שכר",
    ["תרחיש", ...wageLabels], series.map(line => [line.label, ...line.values])));
  el("chart-content").hidden = false;
  drawChart();
}

async function refresh() {
  const version = ++request;
  const scenario = selection;
  renderStudy();
  const benchmark = Number(el("benchmark").value);
  const reference = {...manifest.baseline, sex: scenario.sex};
  const cases = [["נוכחי", scenario], ["ייחוס 2026", reference]];
  if (comparison) cases.push(["השוואה שמורה", comparison]);
  el("retry").hidden = true;
  el("status").textContent = "טוען נתוני תרחישים…";
  el("chart-content").setAttribute("aria-busy", "true");
  el("result-table").setAttribute("aria-busy", "true");
  const insuredRate = el("insured_pay").querySelector(".insured-rate");
  try {
    const [results, series] = await Promise.all([
      Promise.all(cases.map(([, item]) => lookup(item))),
      wageSeries(scenario, benchmark, el("show-reference").checked),
    ]);
    if (version !== request) return;
    renderChart(series);
    renderResults(cases, results, benchmark);
    const rate = results[0][6][benchmark][2];
    const note = el("empirical-note");
    note.hidden = scenario.wage !== "empirical";
    note.textContent = note.hidden ? "" :
      `פרופיל השכר לפי גיל ומין (${optionLabel("sex", scenario.sex)}): ${percent(rate)}. לפרופיל זה אין מכפלת שכר קבועה.`;
    el("selected-rate").textContent = percent(rate);
    el("selected-label").textContent = `התרחיש הנבחר · ${optionLabel("sex", scenario.sex)} · ${optionLabel("wage", scenario.wage)}`;
    el("selected-result").hidden = false;
    el("status").textContent = "";
    el("chart-content").removeAttribute("aria-busy");
    el("result-table").removeAttribute("aria-busy");
    insuredRate.hidden = scenario.insured_pay !== "study_2019";
    if (scenario.insured_pay === "study_2019") {
      const basis = scenario.wage === "empirical" ?
        "לאורך הקריירה, משוקלל לפי שכר וחודשי עבודה" : "בחודש העבודה האחרון";
      insuredRate.textContent = `שיעור מבוטח לעובד שבטבלה ${basis}: ${percent(results[0][11])}`;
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
  el("selected-result").hidden = true;
  el("result-table").replaceChildren();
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
    refreshSensitivity();
  } catch (error) {
    showError(error);
  }
}

if (matchMedia("(max-width: 760px)").matches) el("assumption-panel").open = false;
document.querySelector(".assumptions-link").onclick = () => { el("assumption-panel").open = true; };
new ResizeObserver(drawChart).observe(el("wage-chart"));
new ResizeObserver(positionSensitivity).observe(el("sensitivity-plot"));
el("sensitivity-more").onclick = event => {
  const button = event.currentTarget;
  const more = button.getAttribute("aria-expanded") === "false";
  button.setAttribute("aria-expanded", String(more));
  button.textContent = more ? "הסתרת חלופות נוספות" : "הצגת חלופות נוספות";
  refreshSensitivity();
};
el("sensitivity-retry").onclick = refreshSensitivity;
el("retry").onclick = () => lookup ? refresh() : start();
start();
