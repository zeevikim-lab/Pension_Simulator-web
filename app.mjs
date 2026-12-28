import { createLookup } from "./grid.mjs";

const el = (id) => document.getElementById(id);
const labels = {
  sex: ["מין", ["גבר", "אישה"]],
  wage: [
    "פרופיל שכר",
    ["⅔ מהשכר הממוצע", "שכר ממוצע", "פי 1.5", "פי 2", "לפי גיל ומין (הלמ״ס)"],
  ],
  market_return: ["תשואה ריאלית בשוק ההון"],
  retirement: [
    "גיל פרישה",
    ["67 לגברים, 65 לנשים", "לפי תוחלת חיים (68 וחצי)", "70"],
  ],
  wage_growth: ["צמיחת השכר הריאלית במשק"],
  benefit_indexation: [
    "הצמדת קצבת אזרח ותיק",
    ["למחירים", "מדד ועוד שליש מגידול השכר הריאלי", "מלוא גידול השכר הריאלי"],
  ],
  tax_indexation: [
    "הצמדת מס ודמי ביטוח",
    ["למחירים", "מדד ועוד שליש מגידול השכר הריאלי", "מלוא גידול השכר הריאלי"],
  ],
  fees: [
    "דמי ניהול",
    ["תקרה חוקית", "ממוצע בפועל ב־2024", "הסדר עובדי מדינה (דוגמה)"],
  ],
  severance_withdrawal: ["שיעור משיכת הפיצויים", ["0%", "שליש", "50%", "100%"]],
  insured_pay: [
    "שיעור השכר המבוטח",
    ["משתנה לפי רמת השכר (82% בממוצע)", "85%", "100%"],
  ],
  severance_contribution: ["שיעור ההפרשה לפיצויים"],
  career: [
    "מסלול תעסוקה וחיסכון",
    ["רציף מגיל 30", "רציף מגיל 25", "מגיל 25 עם חמש הפסקות של שנה"],
  ],
  employee_policy: ["הפרשות העובד עד גיל 40", ["6% כרגיל", "0% עד גיל 40"]],
};
const helpText = {
  career:
    "מסלולי גיל 25 מתארים ילידי 2001 שנכנסים ב־2026. במסלול עם הפסקות אין שכר או הפקדות בגילים 30, 35, 40, 45 ו־50. הכיסוי נמשך חמישה חודשים אוטומטית ועוד שבעה בהסדר שנבחר בזמן. הפרמיה ממומנת מצבירת התגמולים.",
  employee_policy:
    "בחלופת ההשעיה, העובד אינו מפקיד ואינו מקבל זיכוי על הפקדה בשנות העבודה עד גיל 40. בגיל 40 חוזרת הפקדת העובד ל־6%. הפקדות המעסיק והפיצויים ממשיכות בשנות העבודה. בתרגיל המדיניות נשמר בסיס הכיסוי הביטוחי הרגיל.",

  sex: "הבחירה משפיעה על גיל הייחוס לפרישה, מקדמי המרה, ביטוח ופרופיל השכר לפי גיל ומין.",
  wage: "מכפלה קבועה של השכר הממוצע או מסלול לפי גיל ומין מנתוני הלמ״ס לשנת 2024. בגילים 25–29 משתמשים ביחס השכר של קבוצת הגיל הצעירה ביותר הזמינה. שכר גבוה מגדיל הפקדות, אך גם את השכר שלפיו נמדד יחס התחלופה.",
  wage_growth:
    "קצב העלייה של שכר המשק מעבר לעליית המחירים. הוא משפיע על השכר לאורך הקריירה ועל סכומים שנבחר להצמיד לשכר.",
  market_return:
    "תשואה שנתית של רכיב השוק אחרי אינפלציה ולפני דמי ניהול. תשואה גבוהה מגדילה את הצבירה. מנגנון הבטחת התשואה מיוצג בנפרד בקירוב.",
  insured_pay:
    "רק חלק זה של השכר משמש לחישוב ההפקדות. במחקר על נתוני 2019 בתמיכת הביטוח הלאומי, השכר המבוטח במשרות עם הפרשות לפנסיה היה בממוצע 81.7% מהשכר ברוטו (82% בעיגול). לפי עשירון השכר, היחס נע בטווח 75.9%–90.7% מהשכר במשרות עם כיסוי. אין זה שיעור העובדים המכוסים. המיפוי מרמת השכר לעשירונים והחישוב הרציף בין נקודות המחקר הוא להמחשה. השכר המבוטח בפועל תלוי ברכיבי השכר ובהסדר החל.",
  severance_withdrawal:
    "משיכה מפחיתה את הכסף שנשאר לצבור תשואה ולממן קצבה. האפשרויות מתארות שיעורים בתרחיש, בכפוף לזכויות ולתנאים החלים בפועל.",
  fees: "דמי ניהול מההפקדה ומהצבירה מקטינים את החיסכון. התקרה היא מגבלה חוקית. הממוצע הוא נתון שנצפה וההסדר הוא דוגמה חוזית.",
  severance_contribution:
    "במודל 6% הוא שיעור ההפקדה המזערי לפי הסדר פנסיית חובה. 8.33% מדגים הפקדה מלאה בהסדר מתאים. הזכויות וההפקדות בפועל תלויות בדין ובהסכם החל.",
  retirement:
    "בהנחה שממשיכים לעבוד ולהפקיד, דחיית פרישה מאריכה את תקופת החיסכון ומשנה את מקדם הקצבה. במודל הזכאות לקצבת אזרח ותיק מתחילה בפרישה בכפוף להנחות הזכאות, גם בחלופות המדיניות. גיל 68 וחצי בחלופת תוחלת החיים משותף גם למסלולי הכניסה בגיל 25.",
  benefit_indexation:
    "הצמדה קובעת איך קצבת אזרח ותיק גדלה עם הזמן. מעבר להצמדה למחירים אפשר להוסיף חלק מגידול השכר הריאלי או את כולו.",
  tax_indexation:
    "הצמדה קובעת כיצד ספי מס ודמי ביטוח מתקדמים ביחס לשכר. כשהספים עולים לאט מהשכר, חלק גדול יותר מהשכר עשוי להתחייב בשיעורים גבוהים יותר.",
};
const denominators = [
  "שכר אחרון",
  "שכר בגיל 60 (מחירי 2026 קבועים)",
  "שכר בגיל 60 (מקודם לפרישה)",
  "ממוצע שכר בעשר השנים האחרונות",
  "שכר בגיל 65 (מחירי 2026 קבועים)",
];
const pct = new Intl.NumberFormat("he-IL", {
  style: "percent",
  maximumFractionDigits: 2,
});
const money = new Intl.NumberFormat("he-IL", {
  style: "currency",
  currency: "ILS",
  maximumFractionDigits: 0,
});
const percent = (value) => (value == null ? "—" : pct.format(value));
const optionLabel = (axis, value) =>
  labels[axis][1]?.[manifest.axes[axis].indexOf(value)] ?? percent(value);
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
      if (gzip[0] !== 31 || gzip[1] !== 139)
        return JSON.parse(new TextDecoder().decode(bytes));
      const stream = new Blob([bytes])
        .stream()
        .pipeThrough(new DecompressionStream("gzip"));
      return await new Response(stream).json();
    } catch {
      // Older Safari versions and some hosts cannot decode a static gzip shard.
    }
  }
  return (await fetchFile(name.replace(/\.gz$/, ""))).json();
}

const main = [
  "career",
  "retirement",
  "insured_pay",
  "severance_contribution",
  "severance_withdrawal",
  "market_return",
  "fees",
  "employee_policy",
];
const advanced = ["wage_growth", "benefit_indexation", "tax_indexation"];
const axes = [...main, ...advanced];
const presets = [
  [
    "תרחיש הבסיס",
    {},
    "חיסכון רציף מגיל 30, תשואה של 4.5% ומשיכת מחצית מהפיצויים.",
  ],
  [
    "תרחיש נמוך",
    { market_return: 0.033, severance_withdrawal: 1, fees: "maximum" },
    "תשואה של 3.3%, משיכת כל הפיצויים ודמי ניהול מרביים.",
  ],
  [
    "תרחיש גבוה",
    {
      market_return: 0.057,
      severance_withdrawal: 0,
      fees: "civil_service_arrangement",
    },
    "תשואה של 5.7%, ללא משיכת פיצויים ודמי ניהול בהסדר עובדי מדינה.",
  ],
  [
    "פרישה לפי תוחלת החיים",
    { retirement: "longevity" },
    "כמו בבסיס, עם עבודה והפקדות עד גיל 68 וחצי לשני המינים.",
  ],
  [
    "השעיית הפקדות עד גיל 40",
    { employee_policy: "suspend_before_40" },
    "השעיית הפקדות העובד בלבד, בהשראת הצעת שמחון. זהו תרגיל חלקי בלבד.",
  ],
];
let manifest,
  lookup,
  selection,
  reference,
  version = 0,
  sensitivityVersion = 0;
const wageLabels = ["⅔", "1", "1.5", "2", "לפי גיל ומין"];
const rate = (row, index) => row[6][index]?.[2] ?? null;
const difference = (value, base) =>
  value == null || base == null ? null : (value - base) * 100;
const signed = (value) =>
  value == null ? "—" : (value > 0 ? "+" : "") + value.toFixed(2);
const benchmark = () => Number(el("benchmark").value);
const axisValue = (axis, id = axis) =>
  manifest.axes[axis][el(id).selectedIndex];

function options(id, axis) {
  manifest.axes[axis].forEach((value, i) =>
    el(id).add(new Option(optionLabel(axis, value), i)),
  );
}

function control(axis) {
  const box = node("div", undefined, "field");
  const label = node("label", labels[axis][0]);
  label.htmlFor = axis;
  const help = node("button", "i");
  help.setAttribute("aria-label", "מידע על " + label.textContent);
  const note = node("p", helpText[axis]);
  note.hidden = true;
  note.id = axis + "-info";
  help.setAttribute("aria-controls", note.id);
  help.setAttribute("aria-expanded", "false");
  help.onclick = () => {
    note.hidden = !note.hidden;
    help.setAttribute("aria-expanded", String(!note.hidden));
  };
  const select = node("select");
  select.id = axis;
  box.append(label, help, select, note);
  el(advanced.includes(axis) ? "advanced" : "controls").append(box);
  options(axis, axis);
  select.onchange = () =>
    apply({ ...selection, [axis]: axisValue(axis) }, presets.length);
}

function apply(values, preset) {
  selection = Object.freeze(values);
  el("preset").selectedIndex = preset;
  el("description").textContent =
    presets[preset]?.[2] ?? "התוצאות מתעדכנות לפי ההנחות שבחרתם.";
  const changed = (axis) => selection[axis] !== manifest.baseline[axis];
  for (const axis of axes) {
    el(axis).selectedIndex = manifest.axes[axis].indexOf(selection[axis]);
    el(axis).classList.toggle("changed", changed(axis));
  }
  const count = advanced.filter(changed).length;
  el("badge").textContent = count ? "(" + count + " שונו)" : "";
  el("changes").textContent = axes.some(changed) ? "• שינויים בבסיס" : "";
  refresh();
  sensitivity();
}

function choose(i) {
  apply({ ...manifest.baseline, ...presets[i][1] }, i);
}

function compare() {
  reference = reference ? null : selection;
  el("compare").setAttribute("aria-pressed", String(!!reference));
  el("compare").textContent = reference ? "סיום השוואה" : "השוואת תרחישים";
  el("reference").hidden = el("which").hidden = !reference;
  el("snapshot").value = "1";
  refresh();
}

function controls() {
  axes.forEach(control);
  options("sex", "sex");
  options("tsex", "sex");
  options("wage", "wage");
  el("wage").selectedIndex = 1;
  presets.forEach(([title], i) => el("preset").add(new Option(title, i)));
  const custom = new Option("התאמה אישית");
  custom.disabled = true;
  el("preset").add(custom);
  el("preset").onchange = () => choose(el("preset").selectedIndex);
  el("compare").onclick = compare;
  el("benchmark").onchange = () => {
    refresh();
    sensitivity();
  };
  el("sex").onchange = el("snapshot").onchange = refresh;
  for (const id of ["delta", "absolute"]) {
    el(id).onclick = () => {
      setMode(id);
      if (currentColumns) renderHeatmap(currentColumns);
    };
  }
  el("tsex").onchange = el("wage").onchange = sensitivity;
  el("reset").onclick = () => {
    if (reference) compare();
    el("advanced").open = false;
    el("benchmark").value = "0";
    el("wage").selectedIndex = 1;
    el("tsex").selectedIndex = 0;
    setMode("delta");
    choose(0);
  };
  el("panel").open = !matchMedia("(max-width:760px)").matches;
  choose(0);
}
function renderResults(results, benchmark, scenario) {
  const table = node("table", undefined, "results-table");
  table.append(
    node(
      "caption",
      `רמות שכר בכפולות השכר הממוצע · שכר להשוואה: ${denominators[benchmark]}`,
    ),
  );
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

  const nis = (value) => (value == null ? "—" : money.format(value));
  const wageRows = [
    ["שכר חודשי אחרון ברוטו", (row) => row[8], nis],
    ["שכר חודשי אחרון נטו", (row) => row[5], nis],
  ];
  if (benchmark)
    wageRows.push(
      ["שכר חודשי להשוואה ברוטו", (row) => row[9][benchmark - 1]?.[0], nis],
      ["שכר חודשי להשוואה נטו", (row) => row[9][benchmark - 1]?.[1], nis],
    );
  section("לפני הפרישה", wageRows);
  section("הכנסה חודשית בפרישה", [
    ["פנסיה תעסוקתית ברוטו", (row) => row[7], nis],
    ["פנסיה תעסוקתית נטו", (row) => row[3], nis],
    ["קצבת אזרח ותיק נטו", (row) => row[4], nis],
    ["סך ההכנסה נטו", (row) => row[10], nis],
  ]);
  section("יחסי תחלופה", [
    ["נטו כולל ביחס לממוצע העשור האחרון", (row) => rate(row, 3), percent],
    ["תעסוקתי ברוטו", (row) => row[6][benchmark]?.[0], percent],
    ["תעסוקתי נטו", (row) => row[6][benchmark]?.[1], percent],
    ["נטו כולל קצבת אזרח ותיק", (row) => row[6][benchmark]?.[2], percent],
  ]);

  section("צבירה וגיל פרישה", [
    ["נכסים שנצברו לפרישה", (row) => row[1], nis],
    [
      "מקדם המרה משוער",
      (row) => (row[7] > 0 ? (row[1] / row[7]).toFixed(2) : "—"),
      String,
    ],
    [
      "שנות הפקדה",
      (row) =>
        row[2] / 12 -
        { start_30: 30, start_25: 25, start_25_gaps: 25 + 5 }[scenario.career],
      String,
    ],
    [
      "גיל פרישה",
      (row) => row[2],
      (months) =>
        months % 12
          ? `${Math.floor(months / 12)} שנים ו־${months % 12} חודשים`
          : String(months / 12),
    ],
  ]);
  const container = el("result-table");
  container.replaceChildren(table);
}

const colors = ["#087974", "#ba512c"];
const sexes = ["גברים", "נשים"];
async function series(scenario) {
  return Promise.all(
    manifest.axes.sex.map((sex) =>
      Promise.all(
        manifest.axes.wage.map((wage) => lookup({ ...scenario, sex, wage })),
      ),
    ),
  );
}

let chartData;
function draw() {
  if (!chartData) return;
  const { sets, index } = chartData;
  const width = el("charts").clientWidth;
  const narrow = width < 500;
  const height = narrow ? 205 : 237;
  const values = sets.map((rows) =>
    rows.map((group) => group.map((row) => rate(row, index))),
  );
  const max = Math.max(...values.flat(2));
  const step = Math.ceil((max * 100) / 4 / 5) * 5 || 20;
  const left = narrow ? 54 : 67,
    end = width - (narrow ? 76 : 124);
  const x = (i) =>
    i === 4
      ? width - (narrow ? 28 : 51)
      : left + (end - left) * [0, 0.25, 0.625, 1][i];
  const y = (v) => height - (100 * v * (height - 30)) / (4 * step);
  el("charts").replaceChildren();
  values.forEach((lines, k) => {
    const figure = node("figure");
    if (sets.length > 1)
      figure.append(
        node("strong", k ? "ב׳ · התרחיש הנבחר" : "א׳ · תרחיש הייחוס"),
      );
    const divider = (x(3) + x(4)) / 2;
    let svg = `<svg role="img" aria-label="יחס התחלופה לפי רמת שכר. פירוט בטבלה מתחת לתרשים" direction="ltr" width="100%" height="${height + 38}">
      <rect x="${divider}" y="8" width="${width - divider}" height="${height + 26}" rx="9" fill="#f1f5f4"/>`;
    for (let i = 0; i <= 4; i++) {
      const t = y((step * i) / 100);
      svg += `<path d="M37 ${t}H${divider - 6}" stroke="#dae4e4" stroke-dasharray="${i ? "4 4" : "none"}"/>
      <text direction="ltr" x="35" y="${t + 4}" text-anchor="end">${step * i}%</text>`;
    }
    wageLabels.forEach((label, i) => {
      svg += `<text x="${x(i)}" y="${height + 23}" text-anchor="middle">${i === 4 && narrow ? "גיל ומין" : label}</text>`;
    });
    lines.forEach((line, s) => {
      if (line[0] == null) return;
      const color = colors[s];
      svg += `<polyline points="${line
        .slice(0, 4)
        .map((v, i) => x(i) + "," + y(v))
        .join(
          " ",
        )}" fill="none" stroke="${color}" stroke-width="3" stroke-linejoin="round"/>`;
      line.forEach((v, i) => {
        const other = lines[1 - s][i];
        const above = other == null || v > other || (v === other && !s);
        const pos = Math.max(
          14,
          Math.min(height + 5, y(v) + (above ? -12 : 21)),
        );
        svg += `<g transform="translate(${x(i)} ${y(v)})" fill="white" stroke="${color}" stroke-width="3">${s ? '<rect x="-4" y="-4" width="8" height="8" rx="1"/>' : '<circle r="4.5"/>'}</g>
          <text x="${x(i)}" y="${pos}" fill="${color}" text-anchor="middle" font-weight="bold" stroke="${i === 4 ? "#f1f5f4" : "white"}" stroke-width="4" paint-order="stroke">${(100 * v).toFixed(narrow ? 0 : 1)}%</text>`;
      });
    });
    figure.insertAdjacentHTML("beforeend", svg + "</svg>");
    figure.append(
      node(
        "figcaption",
        "רמת השכר ביחס לשכר הממוצע · בנפרד מוצג מסלול לפי גיל ומין",
      ),
    );
    el("charts").append(figure);
  });
}

function headlines(sets, index) {
  el("headline").replaceChildren();
  if (reference) {
    const changes = axes
      .filter((a) => reference[a] !== selection[a])
      .map(
        (a) =>
          labels[a][0] +
          " מ־" +
          optionLabel(a, reference[a]) +
          " ל־" +
          optionLabel(a, selection[a]),
      );
    el("reference").textContent =
      "תרחיש א׳ נשמר כייחוס. בחרו תרחיש או שנו הנחות עבור ב׳. " +
      (changes.join(" · ") || "כרגע התרחישים זהים.");
  }
  sexes.forEach((title, s) => {
    const value = rate(sets[sets.length - 1][s][1], index);
    const box = node("div", undefined, s ? "female" : "male");
    box.append(node("span", title + " בשכר הממוצע"), node("b", percent(value)));
    if (reference) {
      const base = rate(sets[0][s][1], index);
      const delta = difference(value, base);
      box.append(
        node(
          "small",
          `א׳ ${percent(base)} · שינוי ב־ב׳ ${delta == null ? "לא זמין" : "⁦" + signed(delta) + "⁩ נק׳ אחוז"}`,
        ),
      );
    }
    el("headline").append(box);
  });
  if (sets.some((set) => set.some((rows) => rate(rows[1], index) == null)))
    el("headline").append(
      node(
        "p",
        "— אין שכר בגיל 65 למי שפרשו לפני שנת העבודה הזו. היחס והשינוי אינם זמינים עבורם.",
      ),
    );
}

async function refresh() {
  const request = ++version;
  const scenarios = reference ? [reference, selection] : [selection];
  const index = benchmark();
  el("results").setAttribute("aria-busy", "true");
  try {
    const sets = await Promise.all(scenarios.map(series));
    if (request !== version) return;
    const k = reference ? Number(el("snapshot").value) : 0;
    renderResults(sets[k][el("sex").selectedIndex], index, scenarios[k]);
    headlines(sets, index);
    chartData = { sets, index };
    draw();
    el("results").removeAttribute("aria-busy");
  } catch (error) {
    if (request === version) fail(error);
  }
}

// Working paper, Table 11. Each alternative overrides exactly one axis.
const indexation = [
  ["למדד המחירים", 0],
  ["למדד ושליש מצמיחת השכר הריאלית", 1 / 3],
];
const groups = [
  [
    "מסלול החיסכון",
    "career",
    [
      ["חיסכון רציף מגיל 25", "start_25"],
      ["מגיל 25 עם חמש הפסקות", "start_25_gaps"],
    ],
  ],
  [
    "גיל הפרישה",
    "retirement",
    [
      ["68.5", "longevity"],
      ["70", "age_70"],
    ],
  ],
  [
    "שכר מבוטח",
    "insured_pay",
    [
      ["85%", 0.85],
      ["100%", 1],
    ],
  ],
  ["הפרשות לפיצויים", "severance_contribution", [["8.33% במקום 6%", 0.0833]]],
  [
    "משיכת פיצויים",
    "severance_withdrawal",
    [
      ["ללא משיכה", 0],
      ["משיכת שליש", 1 / 3],
      ["משיכה מלאה", 1],
    ],
  ],
  [
    "תשואה ריאלית בשוק ההון",
    "market_return",
    [
      ["3.3%", 0.033],
      ["5.7%", 0.057],
    ],
  ],
  [
    "דמי ניהול",
    "fees",
    [
      ["דמי ניהול מרביים", "maximum"],
      ["הסדר עובדי מדינה", "civil_service_arrangement"],
    ],
  ],
  [
    "הפרשות העובד",
    "employee_policy",
    [["ביטול ההפרשות עד גיל 40", "suspend_before_40"]],
  ],
  [
    "צמיחת השכר הריאלית",
    "wage_growth",
    [
      ["0.75%", 0.0075],
      ["1.2%", 0.012],
    ],
  ],
  ["הצמדת קצבת אזרח ותיק", "benefit_indexation", indexation],
  ["הצמדת ספי מס ודמי ביטוח", "tax_indexation", indexation],
];

async function column(base, index) {
  const initial = rate(await lookup(base), index);
  const rows = await Promise.all(
    groups.map(([, axis, alternatives]) =>
      Promise.all(
        alternatives.map(async ([, value]) => {
          if (initial == null) return { delta: null };
          const result = rate(await lookup({ ...base, [axis]: value }), index);
          return { result, delta: difference(result, initial) };
        }),
      ),
    ),
  );
  return { initial, rows };
}

const level = (value) => (value == null ? "—" : (100 * value).toFixed(1) + "%");

function renderHeatmap(columns) {
  const table = el("heatmap");
  table.replaceChildren();
  const header = table.createTHead().insertRow();
  for (const name of [
    "הנחה",
    "גברים בשכר ממוצע",
    "נשים בשכר ממוצע",
    "תרחיש נבחר",
  ]) {
    const th = node("th", name);
    th.scope = "col";
    header.append(th);
  }
  function addRow(body, label) {
    const row = body.insertRow();
    const th = node("th", label);
    th.scope = "row";
    row.append(th);
    return row;
  }
  const base = addRow(table.createTBody(), "יחס התחלופה בתרחיש הייחוס");
  for (const col of columns) base.insertCell().textContent = level(col.initial);
  const changes = columns.flatMap((col) =>
    col.rows.flat().map((cell) => cell.delta),
  );
  const peak = Math.max(...changes.map(Math.abs));
  const absolute = el("absolute").getAttribute("aria-pressed") === "true";
  groups.forEach(([name, axis, alternatives], i) => {
    const body = table.createTBody();
    body.dataset.axis = axis;
    const heading = node("th", name);
    heading.scope = "rowgroup";
    heading.colSpan = 4;
    body.insertRow().append(heading);
    alternatives.forEach(([label], j) => {
      const row = addRow(body, label);
      for (const col of columns) {
        const { result, delta } = col.rows[i][j];
        const cell = row.insertCell();
        if (delta == null) {
          cell.textContent = "—";
          continue;
        }
        const change = (delta > 0 ? "+" : "") + delta.toFixed(1);
        cell.textContent = absolute ? level(result) : change;
        cell.title = level(result) + " · " + change + " נק׳ אחוז";
        if (delta) {
          const color = delta > 0 ? "20 159 111" : "224 131 58";
          cell.style.backgroundColor = `rgb(${color} / ${(0.48 * Math.abs(delta)) / peak})`;
        }
      }
    });
  });
  return changes.includes(null);
}

let currentColumns;

function setMode(id) {
  for (const mode of ["delta", "absolute"])
    el(mode).setAttribute("aria-pressed", String(mode === id));
}

async function sensitivity() {
  currentColumns = null;
  const request = ++sensitivityVersion;
  const index = benchmark();
  const profile = ["tsex", "wage"]
    .map((id) => el(id).selectedOptions[0].text)
    .join(" · ");
  const bases = [
    ...manifest.axes.sex.map((sex) => ({ ...manifest.baseline, sex, wage: 1 })),
    { ...selection, sex: axisValue("sex", "tsex"), wage: axisValue("wage") },
  ];
  el("heatmap").setAttribute("aria-busy", "true");
  el("anchor").textContent = "טוען נתונים…";
  try {
    const columns = await Promise.all(bases.map((base) => column(base, index)));
    if (request !== sensitivityVersion) return;
    currentColumns = columns;
    const missing = renderHeatmap(columns);
    el("anchor").textContent =
      `תרחיש נבחר: ${profile} | בסיס השכר: ${denominators[index]}` +
      (missing ? " · — אין נתוני שכר לחישוב היחס או הייחוס בגיל שנבחר." : "");
    el("heatmap").removeAttribute("aria-busy");
  } catch (error) {
    if (request !== sensitivityVersion) return;
    el("heatmap").replaceChildren();
    el("heatmap").removeAttribute("aria-busy");
    el("anchor").textContent = "טעינת נתוני הרגישות נכשלה.";
    console.error(error);
  }
}

function fail(error) {
  console.error(error);
  el("error").hidden = false;
  if (el("results").hasAttribute("aria-busy")) el("results").hidden = true;
}

async function start() {
  manifest = await (await fetchFile("manifest.json")).json();
  lookup = createLookup(manifest, fetchShard, 64);
  controls();
  new ResizeObserver(draw).observe(el("charts"));
}
start().catch(fail);
