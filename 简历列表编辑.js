(function () {
  "use strict";

  function parseLine(line) {
    const ordered = /^([ \t]*)(\d{1,14})([、．]|\.(?=[ \t]|$))([ \t]*)/.exec(line);
    if (ordered) {
      const [, indent, digits, marker, space] = ordered;
      return {
        kind: "ordered", text: line.slice(ordered[0].length), number: Number(digits),
        prefix: ordered[0], indent, digits, marker, space
      };
    }
    const unordered = /^([ \t]*)(•|[-*](?=[ \t]|$))([ \t]*)/.exec(line);
    if (!unordered) return null;
    const [, indent, marker, space] = unordered;
    return {
      kind: "unordered", text: line.slice(unordered[0].length), number: undefined,
      prefix: unordered[0], indent, marker, space
    };
  }

  function lineAt(value, position) {
    const start = position > 0 ? value.lastIndexOf("\n", position - 1) + 1 : 0;
    const next = value.indexOf("\n", position);
    const end = next < 0 ? value.length : next;
    const text = value.slice(start, end);
    const list = parseLine(text);
    const indent = list?.indent ?? /^[ \t]*/.exec(text)[0];
    return { start, end, text, list, indent, prefixLength: list?.prefix.length ?? indent.length };
  }

  function selectedLines(field) {
    const { value, selectionStart, selectionEnd } = field;
    const lastPosition = selectionEnd > selectionStart && value[selectionEnd - 1] === "\n"
      ? selectionEnd - 1 : selectionEnd;
    const first = lineAt(value, selectionStart);
    const rows = [first];
    while (rows.at(-1).end < lastPosition) {
      rows.push(lineAt(value, rows.at(-1).end + 1));
    }
    return rows;
  }

  function hasListStyle(rows, kind) {
    const entries = rows.length === 1 ? rows : rows.filter((row) => row.text.trim());
    return entries.length > 0 && entries.every((row) => row.list?.kind === kind);
  }

  function edit(field, from, to, value, selectionStart, selectionEnd = selectionStart) {
    const size = field.value.length - (to - from) + value.length;
    if (field.disabled || field.readOnly || (field.maxLength >= 0 && size > field.maxLength)) return false;

    field.focus({ preventScroll: true });
    const direction = field.selectionDirection;
    const before = field.value;
    if (before.slice(from, to) !== value) {
      field.setSelectionRange(from, to);
      // Keep the edit in the browser's undo history when supported.
      const command = value ? "insertText" : "delete";
      if (typeof document.execCommand === "function") document.execCommand(command, false, value);
      if (field.value === before) {
        field.setRangeText(value, from, to, "end");
        field.dispatchEvent(new InputEvent("input", {
          bubbles: true, composed: true, inputType: value ? "insertText" : "deleteContentBackward",
          data: value || null
        }));
      }
    }
    field.setSelectionRange(selectionStart, selectionEnd, direction);
    return true;
  }

  function toggleList(field, kind) {
    const value = field.value;
    const rows = selectedLines(field);
    const first = rows[0];
    const last = rows.at(-1);
    const removeMarkers = hasListStyle(rows, kind);
    const previous = first.start ? lineAt(value, first.start - 1) : null;
    let sequence = previous?.list?.kind === "ordered" ? previous.list : null;
    const changed = rows.map((row) => {
      const body = row.list?.text ?? row.text.slice(row.indent.length);
      let prefix = row.indent;
      if (!removeMarkers && (rows.length === 1 || body.trim() || row.list)) {
        if (kind === "ordered") {
          const number = sequence?.indent === row.indent ? sequence.number + 1 : row.list?.number ?? 1;
          sequence = { indent: row.indent, number };
          prefix += number + ". ";
        } else {
          prefix += "• ";
        }
      } else {
        sequence = null;
      }
      return { text: prefix + body, prefixLength: prefix.length };
    });
    const newOffset = (row, change, position) => {
      const oldOffset = position - row.start;
      return oldOffset < row.indent.length
        ? oldOffset : change.prefixLength + Math.max(0, oldOffset - row.prefixLength);
    };
    const selectionStart = first.start + newOffset(first, changed[0], field.selectionStart);
    const lastOffset = changed.slice(0, -1).reduce((size, row) => size + row.text.length + 1, first.start);
    const selectionEnd = lastOffset + newOffset(last, changed.at(-1), field.selectionEnd);
    return edit(field, first.start, last.end, changed.map((row) => row.text).join("\n"), selectionStart, selectionEnd);
  }

  function continuedPrefix(list, number) {
    const digits = list.kind === "ordered" ? String(number).padStart(list.digits.length, "0") : "";
    return list.indent + digits + list.marker + list.space;
  }

  function continueList(field) {
    const { value, selectionStart, selectionEnd } = field;
    const row = lineAt(value, selectionStart);
    const list = row.list;
    if (!list || selectionStart < row.start + list.prefix.length) return false;
    if (!list.text.trim() && selectionEnd <= row.end) {
      const caret = row.start + list.indent.length;
      return edit(field, row.start, row.end, list.indent, caret);
    }

    let through = selectionEnd;
    let insert = "\n" + continuedPrefix(list, list.number + 1);
    const caret = selectionStart + insert.length;
    if (list.kind === "ordered" && selectionEnd <= row.end) {
      // Shift only the immediately following rows that were already sequential.
      let number = list.number + 1;
      let previousEnd = row.end;
      while (previousEnd < value.length) {
        const next = lineAt(value, previousEnd + 1);
        if (next.list?.kind !== "ordered" || next.list.number !== number || next.indent !== row.indent) break;
        insert += value.slice(through, next.start) + continuedPrefix(next.list, number + 1);
        through = next.start + next.list.prefix.length;
        previousEnd = next.end;
        number++;
      }
    }
    return edit(field, selectionStart, through, insert, caret);
  }

  function bind(field, unorderedButton, orderedButton) {
    const buttons = [["unordered", unorderedButton], ["ordered", orderedButton]];
    let composing = false;
    let nativeEnter = false;

    function syncButtons() {
      const rows = selectedLines(field);
      for (const [kind, button] of buttons) {
        button.setAttribute("aria-pressed", String(hasListStyle(rows, kind)));
      }
    }

    field.addEventListener("compositionstart", () => { composing = true; });
    field.addEventListener("compositionend", () => { composing = false; });
    field.addEventListener("keydown", (event) => {
      if (event.key !== "Enter" || event.defaultPrevented) return;
      nativeEnter = composing || event.isComposing || event.keyCode === 229 ||
        event.shiftKey || event.ctrlKey || event.altKey || event.metaKey;
      if (!nativeEnter && continueList(field)) {
        event.preventDefault();
        syncButtons();
      }
    });
    field.addEventListener("beforeinput", (event) => {
      if (event.inputType !== "insertLineBreak" && event.inputType !== "insertParagraph") return;
      if (event.cancelable && !event.defaultPrevented && !composing && !event.isComposing &&
          !nativeEnter && continueList(field)) {
        event.preventDefault();
        syncButtons();
      }
      nativeEnter = false;
    });
    field.addEventListener("keyup", (event) => {
      if (event.key === "Enter") nativeEnter = false;
    });
    field.addEventListener("blur", () => { nativeEnter = false; });
    for (const name of ["input", "focus", "select", "selectionchange", "click", "keyup"]) {
      field.addEventListener(name, syncButtons);
    }
    for (const [kind, button] of buttons) {
      // A mouse press on the toolbar should leave the textarea selection intact.
      button.addEventListener("mousedown", (event) => { if (event.button === 0) event.preventDefault(); });
      button.addEventListener("click", () => {
        if (!composing) toggleList(field, kind);
        syncButtons();
      });
    }
    syncButtons();
  }

  globalThis.resumeListEditing = { bind, parseLine };
})();
