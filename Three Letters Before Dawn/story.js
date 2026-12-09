"use strict";

(() => {
  const places = [
    {
      id: "depot", name: "Tram depot", bank: "North bank", x: 21, y: 36.8,
      observation: "The first tram waits under the shed roof. A single platform clock hangs over the door."
    },
    {
      id: "gate", name: "Gatehouse", bank: "North bank", x: 50, y: 36.8,
      observation: "The gatekeeper keeps a lamp beside the bell. After dark, he rings it twice for anyone still on the bridge."
    },
    {
      id: "clocks", name: "Clock shop", bank: "North bank", x: 79, y: 36.8,
      observation: "Three clocks stand in the high window. Their minute hands point three different ways."
    },
    {
      id: "bakery", name: "Bakery", bank: "South bank", x: 21, y: 81.7,
      observation: "The first oven on the street is already hot. At dawn the baker rings the counter bell for her first customers."
    },
    {
      id: "florist", name: "Florist", bank: "South bank", x: 50, y: 81.7,
      observation: "Pots are lined up beneath a blue door number. A card in the glass says the florist will be in after the bakery opens."
    },
    {
      id: "bookshop", name: "Bookshop", bank: "South bank", x: 79, y: 81.7,
      observation: "The light is on behind the shelves. Above the blue number, an upstairs window is open a crack."
    }
  ];

  const letters = [
    {
      id: "blue", label: "Blue number", place: "bookshop", addressee: "Ada",
      address: "South bank. Two doors east of the first oven. Look for a blue number.",
      hint: "The bakery lights the first oven. On this map, east is to the right.",
      body: "I slid six books through your letter slot and bought only one. Leaving town is a poor time to learn the difference between borrowing a book and having somewhere to come back to. The key to your upstairs room is in the left pocket of the old blue coat.",
      reply: "Ada takes the blue coat off its hook. From her desk she picks up a postcard and puts it in the right pocket."
    },
    {
      id: "bell", label: "Two rings", place: "gate", addressee: "Tomasz",
      address: "North bank. Come to the door where a bell rings twice after dark.",
      hint: "There are bells on both banks. Read what happens after dark at the north-bank doors.",
      body: "You used to ring the bell once. You started ringing it twice the winter I crossed after work with my hands in my pockets. I heard the second ring from my room last night. If there’s someone else at the far end of the bridge tomorrow, ring it twice for them too.",
      reply: "Tomasz asks which way you’re going. When you reach the middle of the bridge, you hear two rings."
    },
    {
      id: "clock", label: "High window", place: "clocks", addressee: "Leona",
      address: "North bank. Find the high window with three clocks that disagree.",
      hint: "The depot has one platform clock. Look in the other north-bank windows.",
      body: "I set the kitchen clock four minutes fast so I’d get to the tram on time. The clock kept excellent time. I kept using the four minutes to stand at the window. Please put it back to the right time before the next tenant arrives.",
      reply: "Leona brings the kitchen clock down from the shelf and waits for the minute hand to catch up with her own. On the repair ticket she writes “Four extra minutes. No charge.”"
    }
  ];

  const ui = Object.fromEntries([
    "atlas", "map", "envelopes", "count", "letter-title", "unopened", "opened", "address",
    "hint", "hint-text", "greeting", "letter-body", "reply", "next-letter", "postcard",
    "door-title", "door-description", "deliver", "feedback", "reset", "ending", "ending-title"
  ].map(id => [id, document.getElementById(id)]));

  const deliveredLetters = new Set();
  let selectedPlace = null;
  let selectedLetter = letters[0];
  let shownHint = false;
  let message = "";
  const pins = new Map();
  const envelopes = new Map();

  function chooseDoor(place) {
    selectedPlace = place;
    message = "";
    update();
  }

  function chooseEnvelope(letter) {
    selectedLetter = letter;
    shownHint = false;
    message = "";
    update();
  }

  function button(label, css, action) {
    const node = document.createElement("button");
    node.type = "button";
    if (css) node.className = css;
    node.textContent = label;
    node.addEventListener("click", action);
    return node;
  }

  for (const place of places) {
    const pin = button(place.name, "pin", () => chooseDoor(place));
    pin.style.setProperty("--x", `${place.x}%`);
    pin.style.setProperty("--y", `${place.y}%`);
    pin.setAttribute("aria-label", `${place.name}, ${place.bank.toLowerCase()}`);
    const mark = document.createElement("span");
    mark.className = "mark";
    mark.setAttribute("aria-hidden", "true");
    mark.textContent = "◆";
    pin.prepend(mark);
    pins.set(place.id, pin);
    ui.map.append(pin);
  }

  for (const letter of letters) {
    const row = document.createElement("li");
    const choice = button(letter.label, "", () => chooseEnvelope(letter));
    const seal = document.createElement("span");
    seal.className = "seal";
    seal.setAttribute("aria-hidden", "true");
    choice.prepend(seal);
    row.append(choice);
    envelopes.set(letter.id, { choice, seal });
    ui.envelopes.append(row);
  }

  function update() {
    const opened = deliveredLetters.has(selectedLetter.id);
    const complete = deliveredLetters.size === letters.length;
    for (const [id, pin] of pins) {
      pin.setAttribute("aria-pressed", String(selectedPlace?.id === id));
    }
    for (const letter of letters) {
      const { choice, seal } = envelopes.get(letter.id);
      const delivered = deliveredLetters.has(letter.id);
      choice.setAttribute("aria-pressed", String(selectedLetter.id === letter.id));
      choice.setAttribute("aria-label", delivered ? `${letter.label}, delivered` : letter.label);
      seal.textContent = delivered ? "✓" : "";
    }
    ui.count.textContent = `${deliveredLetters.size} of ${letters.length} delivered`;
    ui["letter-title"].textContent = opened ? `Letter for ${selectedLetter.addressee}` : "The address";
    ui.unopened.hidden = opened;
    ui.opened.hidden = !opened;
    ui.address.textContent = selectedLetter.address;
    ui.hint.setAttribute("aria-expanded", String(shownHint && !opened));
    ui["hint-text"].hidden = !shownHint || opened;
    ui["hint-text"].textContent = selectedLetter.hint;
    ui.greeting.textContent = `Dear ${selectedLetter.addressee},`;
    ui["letter-body"].textContent = selectedLetter.body;
    ui.reply.textContent = selectedLetter.reply;
    ui["next-letter"].hidden = !opened || complete;
    ui.postcard.hidden = !opened || !complete || !ui.ending.hidden;
    ui.reset.hidden = deliveredLetters.size === 0;
    ui["door-title"].textContent = selectedPlace?.name ?? "Choose a door";
    ui["door-description"].textContent = selectedPlace?.observation ?? "Each stop has a detail that can help with an address.";
    ui.deliver.disabled = !selectedPlace || opened;
    ui.deliver.textContent = opened ? "Envelope delivered" : "Offer this envelope";
    ui.feedback.textContent = message;
  }

  ui.hint.addEventListener("click", () => {
    shownHint = !shownHint;
    update();
  });

  ui.deliver.addEventListener("click", () => {
    if (!selectedPlace || deliveredLetters.has(selectedLetter.id)) return;
    if (selectedPlace.id !== selectedLetter.place) {
      message = "The envelope comes back to you. Try another door.";
      update();
      return;
    }
    deliveredLetters.add(selectedLetter.id);
    message = `Delivered to ${selectedLetter.addressee}.`;
    update();
    ui["letter-title"].focus();
  });

  ui["next-letter"].addEventListener("click", () => {
    const next = letters.find(letter => !deliveredLetters.has(letter.id));
    if (!next) return;
    chooseEnvelope(next);
    ui["letter-title"].focus();
  });

  ui.postcard.addEventListener("click", () => {
    if (deliveredLetters.size !== letters.length) return;
    ui.ending.hidden = false;
    update();
    ui["ending-title"].focus();
  });

  ui.reset.addEventListener("click", () => {
    deliveredLetters.clear();
    selectedPlace = null;
    ui.ending.hidden = true;
    chooseEnvelope(letters[0]);
    ui["letter-title"].focus();
  });

  if (typeof drawDawnMap === "function") drawDawnMap(ui.atlas);
  update();
})();
