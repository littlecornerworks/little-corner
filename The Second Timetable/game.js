"use strict";

(() => {
  const { chapters, stops, evidenceIds, candidates, slips, shuffledSlips, endings } = TIMETABLE;
  const lookup = (items, id) => items.find(item => item.id === id);
  const storageKey = "little-corner.second-timetable.v1";
  const byId = id => document.getElementById(id);
  const ui = Object.fromEntries([
    "chapter-number", "chapter-title", "chapter-task", "stops", "notebook-button", "notebook-count",
    "save-state", "restart", "scene", "art", "scene-kicker", "scene-title", "scene-copy", "scene-actions",
    "journal", "journal-title", "journal-copy", "back-to-stop", "announcement", "restart-dialog"
  ].map(id => [id, byId(id)]));

  function initialState() {
    return { chapter: 0, stop: "depot", notes: [], accounts: [], order: [...shuffledSlips], ending: null };
  }

  function matchesOrder(order) {
    return slips.every((slip, index) => order[index] === slip.id);
  }

  function accessibleStop(id, state) {
    if (id === "depot") return true;
    if (id === "arch") return state.chapter >= 2;
    if (id === "registry") return state.chapter >= 3 && state.accounts.length >= 2;
    return state.chapter >= 1 && stops.some(stop => stop.id === id);
  }

  function knownList(input, accepted) {
    return Array.isArray(input) ? [...new Set(input.filter(id => accepted.includes(id)))] : [];
  }

  function restore() {
    const state = initialState();
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey));
      if (!saved || !Number.isInteger(saved.chapter) || saved.chapter < 1) return state;
      state.chapter = Math.min(4, saved.chapter);
      state.notes = knownList(saved.notes, stops.flatMap(stop => stop.note ? [stop.note.id] : []));
      const order = knownList(saved.order, slips.map(slip => slip.id));
      if (state.chapter >= 2 && !evidenceIds.every(id => state.notes.includes(id))) state.chapter = 1;
      if (state.chapter >= 2 && order.length === slips.length) state.order = order;
      if (state.chapter >= 3 && !matchesOrder(state.order)) state.chapter = 2;
      if (state.chapter >= 3) {
        state.accounts = knownList(saved.accounts, stops.filter(stop => stop.account).map(stop => stop.id))
          .filter(id => state.notes.includes(lookup(stops, id).note.id));
      }
      if (state.chapter === 4 && state.accounts.length < 2) state.chapter = 3;
      if (state.chapter === 4 && lookup(endings, saved.ending)) state.ending = saved.ending;
      if (accessibleStop(saved.stop, state)) state.stop = saved.stop;
    } catch {
      return state;
    }
    return state;
  }

  let state = restore();
  let view = "scene";
  let candidateId = null;
  let caseMessage = "";
  let cardMessage = "";
  let lastArt = null;
  let feedback = "";

  function save() {
    try {
      localStorage.setItem(storageKey, JSON.stringify(state));
      ui["save-state"].textContent = "Saved in this browser";
    } catch {
      ui["save-state"].textContent = "This browser can’t save progress";
    }
  }

  function node(tag, className = "", copy = "") {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (copy) element.textContent = copy;
    return element;
  }

  function action(label, handler, className = "button") {
    const button = node("button", className, label);
    button.type = "button";
    button.addEventListener("click", handler);
    return button;
  }

  function announce(message) {
    feedback = message;
  }

  function focusView() {
    const isNotebook = view === "journal";
    const section = isNotebook ? ui.journal : ui.scene;
    section.scrollIntoView({ block: "start" });
    (isNotebook ? ui["journal-title"] : ui["scene-title"]).focus({ preventScroll: true });
  }

  function visit(stop) {
    if (!accessibleStop(stop.id, state)) return;
    state.stop = stop.id;
    if (stop.id === "registry") state.chapter = 4;
    view = "scene";
    feedback = "";
    cardMessage = "";
    render();
    save();
    focusView();
  }

  function showNotebook() {
    view = "journal";
    feedback = "";
    render();
    focusView();
  }

  function start() {
    state.chapter = 1;
    announce("The other stops are open.");
    render();
    save();
    ui.stops.querySelector("button")?.focus({ preventScroll: true });
  }

  function renderRoute() {
    const chapter = chapters[state.chapter];
    ui["chapter-number"].textContent = `Chapter ${state.chapter + 1} of ${chapters.length}`;
    ui["chapter-title"].textContent = chapter.title;
    ui["chapter-task"].textContent = state.ending ? "Your recommendation is in the morning book." : chapter.task;
    ui.stops.replaceChildren();
    for (const stop of stops) {
      if (!accessibleStop(stop.id, state)) continue;
      const row = node("li");
      const button = action("", () => visit(stop), "stop");
      button.setAttribute("aria-label", stop.name);
      button.setAttribute("aria-pressed", String(state.stop === stop.id && view === "scene"));
      const marker = node("span", "station");
      marker.setAttribute("aria-hidden", "true");
      button.append(marker, node("span", "", stop.name));
      if (stop.note && state.notes.includes(stop.note.id)) {
        const check = node("span", "record-mark", "✓");
        check.setAttribute("aria-hidden", "true");
        button.append(check);
      }
      row.append(button);
      ui.stops.append(row);
    }
    const count = state.notes.length + state.accounts.length + (state.chapter >= 3 ? slips.length : 0);
    ui["notebook-count"].textContent = `${count} ${count === 1 ? "note" : "notes"}`;
    ui["notebook-button"].setAttribute("aria-pressed", String(view === "journal"));
    ui.restart.hidden = state.chapter === 0;
  }

  function writeScene(title, subtitle, paragraphs, stop) {
    ui["scene-title"].textContent = title;
    ui["scene-kicker"].textContent = subtitle;
    ui["scene-copy"].replaceChildren(...paragraphs.map(text => node("p", "", text)));
    if (lastArt !== stop.id) {
      ui.art.setAttribute("aria-label", stop.art);
      if (typeof drawTimetableScene === "function") drawTimetableScene(ui.art, stop.id);
      lastArt = stop.id;
    }
  }

  function box(title, text) {
    const section = node("section", "case-box");
    section.append(node("h3", "subhead", title));
    if (text) section.append(node("p", "", text));
    return section;
  }

  function updateNotes(stop) {
    if (state.ending || state.notes.includes(stop.note.id)) return;
    state.notes.push(stop.note.id);
    announce(`${stop.note.title} is in your notebook.`);
    render();
    save();
    ui["scene-actions"].querySelector("button")?.focus({ preventScroll: true });
  }

  function carryAccount(stop) {
    if (state.ending || state.accounts.includes(stop.id)) return;
    state.accounts.push(stop.id);
    announce(state.accounts.length === 2
      ? "Two accounts collected. The River Registry is open."
      : `${stop.account.title} is in your notebook.`);
    render();
    save();
    ui["scene-actions"].querySelector("button")?.focus({ preventScroll: true });
  }

  function renderPlace(stop) {
    const heard = state.notes.includes(stop.note.id);
    const accountTime = state.chapter >= 3 && heard;
    writeScene(stop.name, stop.detail, accountTime ? stop.hearing : stop.scene, stop);
    const area = ui["scene-actions"];
    if (accountTime) {
      const filed = state.accounts.includes(stop.id);
      const section = box(stop.account.title, `“${stop.account.text}”`);
      if (!state.ending && !filed) {
        section.append(action("Carry this account", () => carryAccount(stop)));
      } else if (filed) {
        section.append(action("Read your notebook", showNotebook, "button secondary"));
      }
      area.append(section);
    } else if (!heard && !state.ending) {
      const label = stop.note.fact ? "File this clue" : "Keep a copy in the notebook";
      area.append(action(label, () => updateNotes(stop)));
    } else if (heard) {
      area.append(action("Read your notebook", showNotebook, "button secondary"));
    }
  }

  function shiftSlip(index, direction) {
    if (state.chapter !== 2) return;
    const next = index + direction;
    if (next < 0 || next >= slips.length) return;
    const moved = state.order[index];
    [state.order[index], state.order[next]] = [state.order[next], state.order[index]];
    cardMessage = "";
    render();
    save();
    const same = ui["scene-actions"].querySelector(`[data-slip="${moved}"][data-direction="${direction}"]:enabled`);
    const other = ui["scene-actions"].querySelector(`[data-slip="${moved}"]:enabled`);
    (same ?? other)?.focus({ preventScroll: true });
  }

  function readSlips() {
    if (state.chapter !== 2) return;
    if (!matchesOrder(state.order)) {
      cardMessage = "The dates are hard to compare. Try following what each writer says happened just before or just after their note.";
      announce(cardMessage);
      render();
      ui["scene-actions"].querySelector(".check-slips")?.focus({ preventScroll: true });
      return;
    }
    state.chapter = 3;
    announce("The slips are in order. The second timetable is in your notebook.");
    render();
    save();
    focusView();
  }

  function renderSlips() {
    const section = box("Put the slips in order", "Use the move buttons to arrange the records from earliest to latest.");
    const cards = node("ol", "cards");
    state.order.forEach((id, index) => {
      const slip = lookup(slips, id);
      const row = node("li");
      const content = node("div");
      content.append(node("div", "card-title", `${index + 1}. ${slip.title}`), node("p", "", slip.text));
      const controls = node("div", "actions-row shift");
      for (const [direction, directionLabel] of [[-1, "up"], [1, "down"]]) {
        const move = action(directionLabel === "up" ? "↑" : "↓", () => shiftSlip(index, direction), "button secondary");
        move.setAttribute("aria-label", `Move ${slip.title} ${directionLabel}`);
        move.dataset.slip = id;
        move.dataset.direction = direction;
        move.disabled = index + direction < 0 || index + direction >= slips.length;
        controls.append(move);
      }
      row.append(content, controls);
      cards.append(row);
    });
    section.append(cards, action("Check the order", readSlips, "button check-slips"));
    if (cardMessage) section.append(node("p", "feedback", cardMessage));
    return section;
  }

  function endingScene(stop) {
    const ending = lookup(endings, state.ending);
    const witnessLines = stops.filter(place => state.accounts.includes(place.id)).map(place => place.closing);
    writeScene(ending.title, "The morning notice", [...ending.paragraphs, ...witnessLines,
      "When you get back to West Depot, Ilona has left your pencil on the hook with the blue cloth."], stop);
    ui["scene-actions"].append(action("Read your notebook", showNotebook, "button secondary"));
  }

  function sendRecommendation(id) {
    if (state.accounts.length < 2 || state.stop !== "registry" || state.ending) return;
    state.ending = id;
    announce("Your recommendation is in the morning book.");
    render();
    save();
    focusView();
  }

  function registry(stop) {
    if (state.ending) {
      endingScene(stop);
      return;
    }
    writeScene(stop.name, stop.detail, stop.scene, stop);
    const section = box("Write the notice", "Choose the recommendation you want Nadia to enter in the morning book.");
    const choices = node("ul", "routes-out");
    for (const ending of endings) {
      const row = node("li");
      const choice = action("", () => sendRecommendation(ending.id), "");
      choice.append(node("strong", "", ending.label), node("small", "", ending.summary));
      row.append(choice);
      choices.append(row);
    }
    section.append(choices);
    ui["scene-actions"].append(section);
  }

  function renderScene() {
    const stop = lookup(stops, state.stop);
    const area = ui["scene-actions"];
    area.replaceChildren();
    if (stop.id === "depot") {
      writeScene(stop.name, stop.detail, state.chapter === 0 ? stop.intro : stop.revisit, stop);
      if (state.chapter === 0) area.append(action("Start the night shift", start));
      else area.append(action("Read your notebook", showNotebook, "button secondary"));
    } else if (stop.id === "arch") {
      const ordered = state.chapter >= 3;
      writeScene(stop.name, stop.detail, ordered ? stop.after : stop.first, stop);
      if (!ordered) area.append(renderSlips());
      else area.append(action("Read the slips in your notebook", showNotebook, "button secondary"));
    } else if (stop.id === "registry") {
      registry(stop);
    } else {
      renderPlace(stop);
    }
  }

  function compareCandidate() {
    if (!evidenceIds.every(id => state.notes.includes(id)) || !candidateId || state.chapter !== 1) return;
    if (candidateId !== "arch") {
      const candidate = lookup(candidates, candidateId);
      const conflicts = [
        candidate.bank !== "North" ? "the north-bank entry" : "",
        candidate.shelter !== "Roof" ? "the roof Bram remembers" : "",
        candidate.signal !== "Bell" ? "the bell on Ivo’s receipt" : ""
      ].filter(Boolean);
      caseMessage = `${candidate.name} conflicts with ${conflicts.join(" and ")}.`;
      announce(caseMessage);
      render();
      ui["journal-copy"].querySelector(".compare-candidate")?.focus({ preventScroll: true });
      return;
    }
    state.chapter = 2;
    state.stop = "arch";
    view = "scene";
    caseMessage = "";
    announce("Sluice Arch matches all three clues.");
    render();
    save();
    focusView();
  }

  function candidateBoard() {
    const section = box("Find the missing stop", "Compare the three clues with the stops marked on the old maintenance map.");
    const knownClues = stops.filter(stop => stop.note?.fact && state.notes.includes(stop.note.id));
    section.append(node("p", "case-progress", `${knownClues.length} of 3 location clues collected`));
    if (knownClues.length) {
      const facts = node("ul", "fact-list");
      for (const stop of knownClues) facts.append(node("li", "", stop.note.fact));
      section.append(facts);
    }
    const list = node("ul", "candidate-list");
    for (const candidate of candidates) {
      const row = node("li");
      const choice = action("", () => {
        candidateId = candidate.id;
        caseMessage = "";
        render();
        ui["journal-copy"].querySelector(`[data-candidate="${candidate.id}"]`)?.focus({ preventScroll: true });
      }, "");
      choice.dataset.candidate = candidate.id;
      choice.setAttribute("aria-pressed", String(candidate.id === candidateId));
      choice.append(node("strong", "", candidate.name), node("small", "", candidate.description));
      row.append(choice);
      list.append(row);
    }
    const compare = action("Check this stop", compareCandidate, "button compare-candidate");
    compare.disabled = knownClues.length !== 3 || !candidateId;
    section.append(list, compare);
    if (caseMessage) section.append(node("p", "feedback", caseMessage));
    return section;
  }

  function records(title, entries) {
    const section = node("section");
    section.append(node("h3", "subhead", title));
    const rows = node("ul", "records");
    for (const entry of entries) {
      const row = node("li", "record");
      row.append(node("h4", "", entry.title), node("p", "", entry.text));
      rows.append(row);
    }
    section.append(rows);
    return section;
  }

  function renderNotebook() {
    const content = ui["journal-copy"];
    content.replaceChildren();
    if (state.chapter === 0) {
      content.append(node("p", "", "Ilona has the file at West Depot."));
      return;
    }
    if (state.chapter === 1) content.append(candidateBoard());
    if (state.chapter >= 2) {
      content.append(box("Missing stop found", "Sluice Arch is on the north bank, under a roof, with a brass bell."));
    }
    const notes = state.notes.map(id => stops.find(stop => stop.note?.id === id).note);
    if (notes.length) content.append(records("From the stops", notes));
    if (state.chapter >= 3) {
      content.append(records("The four slips, in order", slips));
      if (state.accounts.length) content.append(records("Accounts for the registry", state.accounts.map(id => lookup(stops, id).account)));
      if (!state.ending) {
        content.append(box("To enter the morning book", `${state.accounts.length} accounts collected. Bring at least two to the River Registry.`));
      }
    }
  }

  function render() {
    renderRoute();
    const journalOpen = view === "journal";
    ui.scene.hidden = journalOpen;
    ui.journal.hidden = !journalOpen;
    if (journalOpen) renderNotebook();
    else renderScene();
    ui.announcement.textContent = feedback;
  }

  function freshShift() {
    state = initialState();
    view = "scene";
    candidateId = null;
    caseMessage = "";
    cardMessage = "";
    announce("A new shift is ready.");
    render();
    save();
    focusView();
  }

  ui["notebook-button"].addEventListener("click", () => {
    if (view === "journal") visit(lookup(stops, state.stop));
    else showNotebook();
  });
  ui["back-to-stop"].addEventListener("click", () => visit(lookup(stops, state.stop)));
  ui.restart.addEventListener("click", () => {
    ui["restart-dialog"].returnValue = "";
    ui["restart-dialog"].showModal();
  });
  ui["restart-dialog"].addEventListener("close", () => {
    if (ui["restart-dialog"].returnValue === "restart") freshShift();
  });

  render();
  if (state.chapter > 0) save();
})();
