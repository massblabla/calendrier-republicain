// Calendar system

function isLeapYear(y) {
  if (y <= 12) return y === 3 || y === 7 || y === 11;

  return y % 4000 !== 0 && (y % 400 === 0 || (y % 100 !== 0 && y % 4 === 0));
}

function gregorianToJdn(year, month, day) {
  const a = Math.floor((14 - month) / 12);
  const y = year + 4800 - a;
  const m = month + 12 * a - 3;

  return day
    + Math.floor((153 * m + 2) / 5)
    + 365 * y
    + Math.floor(y / 4)
    - Math.floor(y / 100)
    + Math.floor(y / 400)
    - 32045;
}

function republicanToJdn(year, month, day) {
  const EPOCH = 2375840;

  // Days before this year
  let days = 0;

  for (let y = 1; y < year; y++) {
    days += 365 + (isLeapYear(y) ? 1 : 0);
  }

  // Regular months
  if (month >= 1 && month <= 12) {
    days += (month - 1) * 30;

    if (day < 1 || day > 30)
      throw new Error("Invalid day");

    days += day - 1;
  }

  // Intercalary period (month 13)
  else if (month === 13) {
    const max = isLeapYear(year) ? 6 : 5;

    if (day < 1 || day > max)
      throw new Error("Invalid intercalary day");

    days += 360 + day - 1;
  }

  else {
    throw new Error("Invalid month");
  }

  return EPOCH + days;
}


function fromJdn(jdn, calendar = "gregorian") {
  if (!Number.isSafeInteger(jdn))
    throw new Error("Invalid JDN");

  if (calendar === "gregorian") {
    const a = jdn + 32044;
    const b = Math.floor((4 * a + 3) / 146097);
    const c = a - Math.floor(146097 * b / 4);

    const d = Math.floor((4 * c + 3) / 1461);
    const e = c - Math.floor(1461 * d / 4);
    const m = Math.floor((5 * e + 2) / 153);

    const year = 100 * b + d - 4800 + Math.floor(m / 10);
    const month = m + 3 - 12 * Math.floor(m / 10);
    const day = e - Math.floor((153 * m + 2) / 5) + 1;

    const isSunday = new Date(year, month - 1, day).getDay() === 0;

    return {
      year,
      month,
      day,
      isSunday
    };
  }

  if (calendar === "republican") {
    const EPOCH = 2375840;

    let days = jdn - EPOCH;
    let year = 1;

    if (days < 0)
      throw new Error("Date precedes calendar epoch");

    while (days >= 365 + (isLeapYear(year) ? 1 : 0)) {
      days -= 365 + (isLeapYear(year) ? 1 : 0);
      year++;
    }

    if (days >= 360) {
      return {
        year,
        month: 13,
        day: days - 360 + 1,
        intercalary: true
      };
    }

    return {
      year,
      month: Math.floor(days / 30) + 1,
      day: days % 30 + 1,
      intercalary: false
    };
  }

  throw new Error("Unknown calendar");
}

// Calendar rendering
const calendarId = document.getElementById("calendar");

const months = [
  "Vendémiaire",
  "Brumaire",
  "Frimaire",
  "Nivôse",
  "Pluviôse",
  "Ventôse",
  "Germinal",
  "Floréal",
  "Prairial",
  "Messidor",
  "Thermidor",
  "Fructidor"
]

const seasons = [
  "autumn",
  "winter",
  "spring",
  "summer"
]

const complementaries = [
  ["de", "la Vertu"],
  ["du", "Génie"],
  ["du", "Travail"],
  ["de", "l'Opinion"],
  ["des", "Récompenses"],
  ["de", "la Révolution"]
]

const days = [
  "Primidi",
  "Duodi",
  "Tridi",
  "Quartidi",
  "Quintidi",
  "Sextidi",
  "Septidi",
  "Octidi",
  "Nonidi",
  "Décadi"
]

const gregorianMonthAbbreviations = [
  "Janv.",
  "Févr.",
  "Mars",
  "Avr.",
  "Mai",
  "Juin",
  "Juil.",
  "Août",
  "Sept.",
  "Oct.",
  "Nov.",
  "Déc."
]

function normalize(str) {
  return str.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ /g, "_").replace(/'/g, "_").toLowerCase();
}

function createPage(id, className) {
  const sheet = document.createElement("div");
  sheet.classList.add("sheet");
  sheet.classList.add(className);
  sheet.id = id;

  const grid = document.createElement("div");
  grid.classList.add("grid");
  sheet.append(grid);

  calendarId.append(sheet);
}

function createBox(col, row, className, id) {
  const block = document.createElement("div");
  block.classList.add("block");
  block.classList.add(className);
  block.id = id;
  block.style.gridColumn = col;
  block.style.gridRow = row;

  return block;
}

function toRoman(number) {
  if (!Number.isInteger(number) || number <= 0 || number >= 4000) {
    throw new RangeError("Number must be an integer between 1 and 3999.");
  }

  const romanMap = [
    [1000, "M"], [900, "CM"], [500, "D"], [400, "CD"], [100, "C"], [90, "XC"], [50, "L"], [40, "XL"], [10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"]
  ];

  let result = "";
  let remaining = number;

  for (const [value, symbol] of romanMap) {
    while (remaining >= value) {
      result += symbol;
      remaining -= value;
    }
  }

  return result;
}

// TODO: Add images to the panels

function setupTitle(year) {  
  createPage("title", "title-page");

  const titleGrid = document.getElementById("title").querySelector(".grid");

  titleGrid.append(createBox("1 / 31", "1 / 5", "panel", `title-panel`)); // 510x71
  titleGrid.append(createBox("1 / 31", "5 / 8", "title-title", `title-title`));
  titleGrid.append(createBox("1 / 31", "8 / 19", "contents", "title-contents"));

  const label = document.createElement("span");
  label.classList.add("title-label");
  label.textContent = "Calendrier républicain français";

  titleGrid.querySelector(".title-title").append(label);

  const rYearTitle = document.createElement("span");
  rYearTitle.classList.add("republican-year-title");
  rYearTitle.textContent = toRoman(year);

  const jdnFrom = republicanToJdn(year, 1, 1);
  const dateFrom = fromJdn(jdnFrom);

  const jdnTo = republicanToJdn(year, 13, isLeapYear(year) ? 6 : 5);
  const dateTo = fromJdn(jdnTo);

  const gYearsTitle = document.createElement("span");
  gYearsTitle.classList.add("gregorian-years-title");
  gYearsTitle.textContent = `${dateFrom.year}/${dateTo.year} AD`;

  titleGrid.querySelector(".contents").append(rYearTitle);
  titleGrid.querySelector(".contents").append(gYearsTitle);
}

function createHeader(pageName, grid, month, monthNum, year) {
  grid.append(createBox("1 / 11", "1 / 5", "panel", `${pageName}-left_panel`)); // 669x284
  grid.append(createBox("11 / 21", "1 / 5", "panel", `${pageName}-center_panel`));
  grid.append(createBox("21 / 31", "1 / 5", "panel", `${pageName}-right_panel`));

  grid.append(createBox("1 / 31", "5 / 8", "title", `${pageName}-title`));

  const titleElement = grid.querySelector(".title");

  const monthLabel = document.createElement("span");
  monthLabel.classList.add("month-label");
  monthLabel.textContent = month;

  titleElement.append(monthLabel);

  const yearLabels = document.createElement("div");
  yearLabels.classList.add("year-labels");
  
  const republicanYear = document.createElement("span");
  republicanYear.classList.add("republican-year");
  republicanYear.classList.add("year-label");
  republicanYear.textContent = `an ${toRoman(year)}`;

  const gregorianMonths = document.createElement("span");
  gregorianMonths.classList.add("gregorian-months");
  gregorianMonths.classList.add("year-label");

  const jdnFrom = republicanToJdn(year, monthNum, 1);
  const dateFrom = fromJdn(jdnFrom);

  const jdnTo = republicanToJdn(year, monthNum, (monthNum === 13) ? (isLeapYear(year) ? 6 : 5) : 30);
  const dateTo = fromJdn(jdnTo);

  const fromLabel = `${gregorianMonthAbbreviations[dateFrom.month - 1]} ${dateFrom.year}`;
  const toLabel = `${gregorianMonthAbbreviations[dateTo.month - 1]} ${dateTo.year}`;
  gregorianMonths.textContent = fromLabel === toLabel ? fromLabel : `${fromLabel} – ${toLabel}`;

  yearLabels.append(republicanYear);
  yearLabels.append(gregorianMonths);
  titleElement.append(yearLabels);
}

function createDay(rDay, gDay, dayBox) {
  const rDayLabel = document.createElement("span");
  rDayLabel.classList.add("republican-day"); 
  rDayLabel.textContent = rDay;

  const gDayLabel = document.createElement("span");
  gDayLabel.classList.add("gregorian-day");
  gDayLabel.textContent = gDay;

  dayBox.append(rDayLabel);
  dayBox.append(gDayLabel);
}

function setupMonths(year) {
  for (let i = 0; i < months.length; i++) {
    const monthName = months[i];
    const month = normalize(monthName);
    
    createPage(month, seasons[Math.round((i - 1) / 3)]);

    const grid = document.getElementById(month).querySelector(".grid");

    createHeader(month, grid, monthName, i + 1, year);

    for (let j = 0; j < days.length; j++) {
      const dayName = days[j];
      const day = normalize(dayName);

      const dayElement = createBox(`${3*j + 1} / ${3*j + 4}`, "8 / 9", "day-name", `${month}-${day}`);

      const dayLabel = document.createElement("span");
      dayLabel.classList.add("day-label");
      dayLabel.textContent = dayName;

      dayElement.append(dayLabel)

      grid.append(dayElement);
    }

    for (let j = 0; j < 30; j++) {
      const day = j + 1;
      const c = j % 10;
      const r = Math.floor(j / 10);

      const dayBox = createBox(`${3*c + 1} / ${3*c + 4}`, `${3*r + 9} / ${3*r + 12}`, "day", `${month}-${day}`);

      const jdn = republicanToJdn(year, i + 1, day);
      const gregorian = fromJdn(jdn);

      createDay(day, gregorian.day, dayBox);

      if (gregorian.isSunday) dayBox.classList.add("sunday");

      grid.append(dayBox);
    }
  }

  setupComplementaries(year);
}

function setupComplementaries(year) {
  const monthName = "Jours complémentaries";
  const month = normalize(monthName);

  createPage(month, "complementaries");

  const grid = document.getElementById(month).querySelector(".grid");

  createHeader(month, grid, monthName, 13, year);

  for (let i = 0; i < days.length; i++) {
    const dayName = days[i];
    const day = normalize(dayName);

    const dayElement = createBox(`${3*i + 1} / ${3*i + 4}`, "8 / 9", "day-name", `${month}-${day}`);

    const dayLabel = document.createElement("span");
    dayLabel.classList.add("day-label");
    dayLabel.textContent = dayName;

    dayElement.append(dayLabel)

    grid.append(dayElement);
  }

  const dayCount = isLeapYear(year) ? 6 : 5;

  for (let i = 0; i < dayCount; i++) {
    const day = i + 1;

    const dayTitle = createBox(`${3*i + 1} / ${3*i + 4}`, "9 / 13", "day-title", `${month}-${normalize(complementaries[i][1])}-title`);
    
    const smallerSpan = document.createElement("span");
    smallerSpan.classList.add("smaller-span");
    smallerSpan.textContent = `Jour ${complementaries[i][0]}`;

    const biggerSpan = document.createElement("span");
    biggerSpan.classList.add("bigger-span");
    biggerSpan.textContent = complementaries[i][1];
    
    dayTitle.append(smallerSpan);
    dayTitle.append(biggerSpan);

    grid.append(dayTitle);
    
    const dayBox = createBox(`${3*i + 1} / ${3*i + 4}`, "10 / 13", "day", `${month}-${normalize(complementaries[i][1])}`)
    
    const jdn = republicanToJdn(year, 13, day);
    const gregorian = fromJdn(jdn);

    createDay(day, gregorian.day, dayBox);

    if (gregorian.isSunday) {
      dayBox.classList.add("sunday");
      dayTitle.classList.add("sunday")
    }

    grid.append(dayBox);
  }

  for (let i = dayCount; i < 30; i++) {
    const day = i + 1;
    const c = i % 10;
    const r = Math.floor(i / 10);

    const rows = (Math.round(i - 10) >= 0 && Math.round(i - 10) < dayCount) ? 
      `${3*r + 10} / ${3*r + 12}` : `${3*r + 9} / ${3*r + 12}`;

    const block = createBox(`${3*c + 1} / ${3*c + 4}`, rows, "day", `${month}-${day}`);
    block.classList.add("uncomplementary");
    grid.append(block);
  }
}

function setup(year) {
  setupTitle(year);
  setupMonths(year);
}

function setupControls() {
  const centurySelector = document.getElementById("century");
  const yearSelector = document.getElementById("year");

  for (let i = 0; i < 5; i++) {
    const jdnFrom = republicanToJdn(i * 100, 1, 1);
    const dateFrom = fromJdn(jdnFrom);
    
    const jdnTo = republicanToJdn((i + 1) * 100 - 1, 13, isLeapYear((i + 1) * 100 - 1) ? 6 : 5);
    const dateTo = fromJdn(jdnTo);

    const option = new Option(`${toRoman(i+1)} (${dateFrom.year}-${dateTo.year})`, i + 1);
  
    centurySelector.add(option);
  }

  function populateYears() {
    yearSelector.options.length = 0;
    for (let i = (centurySelector.value - 1) * 100 - 1; i < (centurySelector.value) * 100 - 1; i++) {
      if (i === -1) continue;

      const jdnFrom = republicanToJdn(i + 1, 1, 1);
      const dateFrom = fromJdn(jdnFrom);
      
      const jdnTo = republicanToJdn(i + 1, 13, isLeapYear((i + 1) * 100 - 1) ? 6 : 5);
      const dateTo = fromJdn(jdnTo);

      const option = new Option(`${toRoman(i+1)} (${dateFrom.year}-${dateTo.year})`, i + 1);
      yearSelector.add(option);
    }
  }

  const today = new Date();

  const jdnFrom = gregorianToJdn(today.getFullYear(), today.getMonth() + 1, today.getDate());
  const republicanDate = fromJdn(jdnFrom, "republican");

  const century = Math.floor(republicanDate.year / 100) + 1;
  const year = republicanDate.year;

  centurySelector.value = century;

  centurySelector.addEventListener("input", populateYears);
  populateYears();

  yearSelector.value = year;

  function renderSelectedYear() {
    calendarId.replaceChildren();
    setup(Number.parseInt(yearSelector.value, 10));
  }

  centurySelector.addEventListener("input", renderSelectedYear);
  yearSelector.addEventListener("input", renderSelectedYear);
  renderSelectedYear();
}

document.getElementById("print").addEventListener("click", () => window.print());

setupControls();