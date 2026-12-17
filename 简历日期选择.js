(() => {
  "use strict";

  const views = { date: "day", month: "month", year: "year" };
  const currentLabels = { date: "今天", month: "本月", year: "今年" };
  const yearPageSize = 16;
  const pickerId = "resume-date-picker";
  let controls;
  let session;

  function today() {
    const now = new Date();
    return { year: now.getFullYear(), month: now.getMonth() + 1, day: now.getDate() };
  }

  function lastDay(year, month) {
    if (month === 2) return year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0) ? 29 : 28;
    return [4, 6, 9, 11].includes(month) ? 30 : 31;
  }

  function parse(value, mode) {
    const parts = value.trim().split("-");
    const count = mode === "date" ? 3 : mode === "month" ? 2 : 1;
    if (parts.length !== count || !/^\d{4}$/.test(parts[0]) || parts.slice(1).some((part) => !/^\d{1,2}$/.test(part))) {
      return null;
    }
    const [year, month = 1, day = 1] = parts.map(Number);
    if (year < 1 || month < 1 || month > 12 || day < 1 || day > lastDay(year, month)) return null;
    return { year, month, day };
  }

  function format(value, mode) {
    const year = String(value.year).padStart(4, "0");
    const month = String(value.month).padStart(2, "0");
    const day = String(value.day).padStart(2, "0");
    if (mode === "year") return year;
    return mode === "month" ? year + "-" + month : year + "-" + month + "-" + day;
  }

  function node(tag, className, text = "") {
    const element = document.createElement(tag);
    element.className = className;
    element.textContent = text;
    return element;
  }

  function button(text, className, action) {
    const control = node("button", "button " + className, text);
    control.type = "button";
    control.addEventListener("click", action);
    return control;
  }

  function buildDialog() {
    const dialog = node("dialog", "dialog date-picker");
    dialog.id = pickerId;
    const title = node("h2", "date-picker-title");
    title.id = pickerId + "-title";
    dialog.setAttribute("aria-labelledby", title.id);

    const toolbar = node("div", "date-picker-toolbar");
    const previous = button("‹", "date-picker-nav", () => movePage(-1));
    const switcher = button("", "date-picker-switch", showLargerUnit);
    const next = button("›", "date-picker-nav", () => movePage(1));
    toolbar.append(previous, switcher, next);

    const weekdays = node("div", "date-picker-weekdays");
    weekdays.setAttribute("aria-hidden", "true");
    for (const weekday of ["一", "二", "三", "四", "五", "六", "日"]) {
      weekdays.append(node("span", "", weekday));
    }
    const grid = node("div", "date-picker-grid");
    grid.setAttribute("role", "group");
    grid.addEventListener("keydown", handleGridKey);

    const footer = node("div", "date-picker-footer");
    const current = button("今天", "subtle", () => commit(format(today(), session.mode)));
    const clear = button("清空", "subtle", () => commit(""));
    const cancel = button("取消", "", () => dialog.close());
    footer.append(current, clear, cancel);
    dialog.append(title, toolbar, weekdays, grid, footer);

    dialog.addEventListener("close", () => {
      const openedBy = session?.trigger;
      session = undefined;
      if (openedBy) {
        openedBy.setAttribute("aria-expanded", "false");
        openedBy.focus({ preventScroll: true });
      }
    });
    dialog.addEventListener("click", (event) => {
      if (event.target !== dialog) return;
      const bounds = dialog.getBoundingClientRect();
      if (event.clientX < bounds.left || event.clientX > bounds.right ||
          event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
    });
    document.body.append(dialog);
    return { dialog, title, previous, switcher, next, weekdays, grid, current, clear };
  }

  function modeYearStart(year) {
    return Math.floor((year - 1) / yearPageSize) * yearPageSize + 1;
  }

  function weekdayOffset(value) {
    const date = new Date(0);
    date.setUTCFullYear(value.year, value.month - 1, value.day);
    return (date.getUTCDay() + 6) % 7;
  }

  function withMonth(value, year, month) {
    return { year, month, day: Math.min(value.day, lastDay(year, month)) };
  }

  function shiftMonth(value, delta) {
    const absolute = (value.year - 1) * 12 + value.month - 1 + delta;
    const clamped = Math.min(9999 * 12 - 1, Math.max(0, absolute));
    return withMonth(value, Math.floor(clamped / 12) + 1, clamped % 12 + 1);
  }

  function shiftYear(value, delta) {
    return withMonth(value, Math.min(9999, Math.max(1, value.year + delta)), value.month);
  }

  function shiftDay(value, delta) {
    const count = lastDay(value.year, value.month);
    const day = value.day + delta;
    if (day >= 1 && day <= count) return { ...value, day };
    const adjacent = shiftMonth(value, day < 1 ? -1 : 1);
    if (adjacent.year === value.year && adjacent.month === value.month) return value;
    return { ...adjacent, day: day < 1 ? day + lastDay(adjacent.year, adjacent.month) : day - count };
  }

  function isSameUnit(left, right, view) {
    if (!left || left.year !== right.year) return false;
    if (view === "year") return true;
    return left.month === right.month && (view === "month" || left.day === right.day);
  }

  function addCell(value, label, accessibleName, realToday) {
    const { view, cursor, initial } = session;
    const cell = button(String(label), "date-picker-cell", () => choose(value));
    const selected = isSameUnit(initial, value, view);
    cell.setAttribute("aria-pressed", String(selected));
    cell.setAttribute("aria-label", accessibleName);
    cell.tabIndex = isSameUnit(cursor, value, view) ? 0 : -1;
    cell.dataset.value = format(value, view === "day" ? "date" : view);
    if (isSameUnit(realToday, value, view)) {
      cell.dataset.today = "";
      cell.setAttribute("aria-current", view === "day" ? "date" : "true");
    }
    controls.grid.append(cell);
  }

  function render(focusCell = false) {
    const { previous, switcher, next, weekdays, grid } = controls;
    const { view, cursor } = session;
    const actualToday = today();
    const { year, month } = cursor;
    const yearStart = modeYearStart(year);
    const yearEnd = Math.min(9999, yearStart + yearPageSize - 1);
    const heading = view === "day" ? year + " 年 " + month + " 月" :
      view === "month" ? year + " 年" : yearStart + "–" + yearEnd + " 年";
    const unit = view === "day" ? "月" : view === "month" ? "年" : yearPageSize + " 年";
    previous.setAttribute("aria-label", "向前 " + (view === "year" ? unit : "一" + unit));
    next.setAttribute("aria-label", "向后 " + (view === "year" ? unit : "一" + unit));
    previous.disabled = view === "day" ? year === 1 && month === 1 : view === "month" ? year === 1 : yearStart === 1;
    next.disabled = view === "day" ? year === 9999 && month === 12 : view === "month" ? year === 9999 : yearEnd === 9999;
    switcher.textContent = heading;
    switcher.disabled = view === "year";
    switcher.setAttribute("aria-label", view === "year" ? heading : heading + (view === "day" ? "，选择月份" : "，选择年份"));

    weekdays.hidden = view !== "day";
    grid.dataset.view = view;
    grid.setAttribute("aria-label", heading);
    grid.replaceChildren();
    if (view === "day") {
      const leading = weekdayOffset({ year, month, day: 1 });
      const count = lastDay(year, month);
      for (let position = 0; position < 42; position++) {
        const day = position - leading + 1;
        if (day >= 1 && day <= count) {
          addCell({ year, month, day }, day, year + "年" + month + "月" + day + "日", actualToday);
        } else {
          const empty = node("span", "date-picker-empty");
          empty.setAttribute("aria-hidden", "true");
          grid.append(empty);
        }
      }
    } else if (view === "month") {
      for (let number = 1; number <= 12; number++) {
        addCell({ year, month: number, day: 1 }, number + " 月", year + "年" + number + "月", actualToday);
      }
    } else {
      for (let number = yearStart; number <= yearEnd; number++) {
        addCell({ year: number, month: 1, day: 1 }, number, number + "年", actualToday);
      }
    }
    if (focusCell) grid.querySelector("[tabindex='0']")?.focus({ preventScroll: true });
  }

  function open(input, trigger, mode) {
    if (input.disabled || trigger.disabled || input.readOnly) return;
    controls ??= buildDialog();
    if (controls.dialog.open) return;
    const initial = parse(input.value, mode);
    session = { input, trigger, mode, initial, cursor: initial || today(), view: views[mode] };
    controls.title.textContent = input.labels?.[0]?.textContent.trim() || "选择日期";
    controls.current.textContent = currentLabels[mode];
    controls.clear.disabled = !input.value;
    trigger.setAttribute("aria-expanded", "true");
    render();
    controls.dialog.showModal();
    controls.grid.querySelector("[tabindex='0']")?.focus({ preventScroll: true });
  }

  function showLargerUnit() {
    session.view = session.view === "day" ? "month" : "year";
    render(true);
  }

  function movePage(direction, focusCell = false) {
    const { view, cursor } = session;
    session.cursor = view === "day" ? shiftMonth(cursor, direction) :
      shiftYear(cursor, direction * (view === "month" ? 1 : yearPageSize));
    render(focusCell);
  }

  function choose(value) {
    const { view, mode, cursor } = session;
    if (view === views[mode]) {
      commit(format(value, mode));
      return;
    }
    session.cursor = withMonth(cursor, value.year, view === "month" ? value.month : cursor.month);
    session.view = view === "year" ? "month" : "day";
    render(true);
  }

  function commit(value) {
    const { input } = session;
    if (input.isConnected && !input.disabled && !input.readOnly && input.value !== value) {
      input.value = value;
      input.dispatchEvent(new Event("input", { bubbles: true }));
    }
    controls.dialog.close();
  }

  function handleGridKey(event) {
    const { view, cursor } = session;
    const columns = view === "day" ? 7 : 4;
    const moves = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -columns, ArrowDown: columns };
    const shift = view === "day" ? shiftDay : view === "month" ? shiftMonth : shiftYear;
    if (event.key === "PageUp" || event.key === "PageDown") {
      event.preventDefault();
      if (view === "day" && event.shiftKey) {
        session.cursor = shiftYear(cursor, event.key === "PageUp" ? -1 : 1);
        render(true);
      } else {
        movePage(event.key === "PageUp" ? -1 : 1, true);
      }
      return;
    }
    const firstColumn = view === "day" ? weekdayOffset(cursor) :
      (view === "month" ? cursor.month - 1 : cursor.year - modeYearStart(cursor.year)) % columns;
    const move = event.key === "Home" ? -firstColumn :
      event.key === "End" ? columns - firstColumn - 1 : moves[event.key];
    if (typeof move !== "number") return;
    event.preventDefault();
    session.cursor = shift(cursor, move);
    render(true);
  }

  function bind(input, trigger, mode) {
    trigger.setAttribute("aria-haspopup", "dialog");
    trigger.setAttribute("aria-controls", pickerId);
    trigger.setAttribute("aria-expanded", "false");
    trigger.addEventListener("click", () => open(input, trigger, mode));
    input.addEventListener("keydown", (event) => {
      if (event.altKey && event.key === "ArrowDown") {
        event.preventDefault();
        open(input, trigger, mode);
      }
    });
  }

  globalThis.resumeDatePicker = { bind };
})();
