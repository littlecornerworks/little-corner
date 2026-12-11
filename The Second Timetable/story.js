"use strict";

const TIMETABLE = {
  chapters: [
    { title: "The late shift", task: "Pick up the missing-stop file at West Depot." },
    { title: "The missing stop", task: "Collect three clues, then identify the stop in your notebook." },
    { title: "Four slips", task: "Visit the recovered stop and put its records in order." },
    { title: "What should stay", task: "Carry at least two people’s accounts to the registry." },
    { title: "First light", task: "Read the accounts and write your recommendation." }
  ],
  stops: [
    {
      id: "depot", name: "West Depot", detail: "The night shift", art: "A copper tram standing beneath the dark roof of West Depot.",
      intro: [
        "The tram is waiting with its lights on. It’s been polished for its last night on the river line, even the brass strip the driver’s boots have worn all the way through.",
        "Ilona from the depot office is sitting in the front seat with a cardboard folder on her knees. She hands it over when you get on. Inside are two timetables. Someone drew the older one on the back of a flour invoice. It has a stop between the market and East Signal that the printed timetable leaves out.",
        "“They’re counting passengers before they decide what to do with the night service,” she says. “There’s a hole in the count. I want to know whether it has a name.”",
        "She tucks a pencil in the fold of the folder and points out the registry’s opening hour. The driver has agreed to wait for you at each stop. You look down the empty tram and see that somebody has left a light on at the back."
      ],
      revisit: [
        "On the wall of the depot office there’s a hook for every tram on the line. This one has a blue cloth tied around its hook. Ilona tells you it was there when she started work. She thought it meant something official until she found the scrap it was cut from in the rag box.",
        "“People are good at leaving instructions and forgetting to write down what they mean,” she says. She lends you a better pencil."
      ]
    },
    {
      id: "market", name: "Market Hall", detail: "Bram and the stall books", art: "An amber-lit market stall with bread, an awning, and a handwritten notice.",
      scene: [
        "Only one stall has its lamp on. Bram is cutting yesterday’s bread into thick slices and putting them in a bag marked for the ducks. He sees your folder and sets aside two slices before he ties the bag.",
        "He was fourteen the year the river rose. His mother sent him home from the market with a basket of clean aprons. At the extra stop it was raining hard enough to hear on the roof over the platform. He put the basket on the bench and slept sitting up until the tram came.",
        "He remembers the roof because the basket stayed dry. Years later, when the market installed an awning, he asked for the same angle and couldn’t explain where he’d seen it. He was finally tall enough to notice the gutter.",
        "He takes down a stall ledger and finds a note his mother wrote on the inside cover. She was recording where she’d left the borrowed basket. Underneath, in a different hand, someone added “under cover”."
      ],
      note: {
        id: "cover", title: "A place under cover", fact: "The missing platform was under a roof.",
        text: "Bram kept a basket of aprons dry under the platform roof. The stall ledger records the basket as left “under cover”."
      },
      hearing: [
        "When you show Bram the order of the four slips, he looks for the basket. It takes him a second to realise he’s looking at the names of people who waited with him.",
        "There’s a girl on his stall now who takes two buses home. If she misses the first one, she comes back and helps him pull down the awning. Bram has started paying her for that time. He’d rather be able to tell her the time of the next tram.",
        "He writes his name on the back of the stall note. The pencil goes through the paper where he presses too hard."
      ],
      account: {
        title: "Bram’s account", text: "I waited under that roof when I was fourteen. Please publish a time somebody can count on, even if it is only one tram."
      },
      closing: "Bram prints the new notice on the back of a clean bread bag. It’s upright even when the wind blows."
    },
    {
      id: "gauge", name: "Canal Gauge", detail: "Renata and the high-water book", art: "A small canal gauge house beside a blue depth scale, reeds, and quiet water.",
      scene: [
        "Renata is standing at the high-water wall in slippers and a borrowed coat. There are two depth scales on the canal, placed so the watchers could read them from their own windows. The paint has worn away from both scales. The log still gives the readings to a centimetre.",
        "She unfolds a page on the brick ledge. There’s an entry about a woman dispatched with a sack of dry socks. The south-bank gate had jammed. Someone walked the socks the long way around and noted where they’d been delivered.",
        "“North platform,” Renata reads. “My father wrote ‘north’ the way other people write a signature. He was quite sure he knew which way he was facing.”",
        "She starts to fold the page, then makes you hold the edge a little longer. There’s a second line about socks coming back in the same sack the following week, washed and paired. A detail like that, she says, never gets into the water report."
      ],
      note: {
        id: "north", title: "North bank in blue ink", fact: "The missing platform was on the north bank.",
        text: "The canal log records dry socks sent to the “north platform” when the south-bank gate jammed."
      },
      hearing: [
        "Renata reads the last slip twice. She knew the road had reopened that morning because her father finally put the kettle back on its own shelf. Somehow the story in her head also put the platform away.",
        "She follows the towpath with her eyes. The people who see her at the gauge house vary with the weather. Some want a tram; some want to stand somewhere dry and call home.",
        "On the gauge-book copy she draws a small square where the bench ought to be. Then she goes inside and adds a light to the square."
      ],
      account: {
        title: "Renata’s account", text: "Keep the roof, the light and a bench that stays dry. I can check the steps on my way back from the gauge."
      },
      closing: "Renata paints the bench’s little square in the margin of the next high-water book."
    },
    {
      id: "reading", name: "Reading Room", detail: "Ada and a borrowed photograph", art: "The warm window of a bookshop, with an empty bench and reflections in wet paving.",
      scene: [
        "The reading room uses the old bookshop after closing. Ada lets you in through the door with the blue number. She has balanced an upturned saucer on the radiator. A narrow curl of paper is drying on it.",
        "The photograph shows three people under a roof, all looking off the edge of the print. On the back there’s a note about a tram appearing just as the photographer put the lens cap on. Whoever wrote it went back with a sharper pencil and added the names.",
        "One of them is the girl who grew up to run the bookshop. She says she kept her school shoes in a bag for three months that year. At the extra stop she would change into them, even if the tram was already there.",
        "“I didn’t mind being muddy,” she says. “I minded arriving and everyone knowing, without my telling them, how my morning had gone.” She hands you the photograph by the edge."
      ],
      note: {
        id: "photo", title: "A borrowed photograph",
        text: "Three people wait under a roof, looking for a tram. The pencilled names on the back include Ada’s. She’s lent the print until morning."
      },
      hearing: [
        "Ada has put an envelope on the counter for the photograph. She suggests writing the names on the outside as well. People generally read the outside of an envelope and presume they know everything inside.",
        "She remembers a conductor holding the tram while she changed her shoes. She never knew his name. If the registry asks who deserves the credit, she says you can tell them how long it takes to tie two wet laces.",
        "She signs with the same pencil she uses for book prices. Then she writes in a smaller hand “Please keep the names with it.”"
      ],
      account: {
        title: "Ada’s account", text: "The stop gave people a few minutes to get ready to be seen. Whatever you decide, please keep the names with the photograph."
      },
      closing: "Ada puts the names on the envelope, taking care to leave room if another is remembered."
    },
    {
      id: "signal", name: "East Signal", detail: "Ivo and the bell receipt", art: "A low signal hut at dusk with overlapping rails and a brass bell beside the window.",
      scene: [
        "Ivo makes a space for you on the signal-box desk by sliding three empty mugs into a tidy line. He is waiting for them to dry themselves. He says the watermarks tell him whether he turned the heater off before he left.",
        "The relay books list both lamps and bells, but the book you need has a different cover. He finds it beneath a stack of parts receipts. They were buying rope, washers, and screws long after the flood stopped making the newspaper.",
        "An entry records a brass bell sent to the relief halt and hung under a beam. It was rung by hand so the sound would carry down the bank. Ivo was young enough to be impressed that you could signal a tram with something that had come out of a school cupboard.",
        "“The second ring was for the driver,” he says. “The first was for the people who still thought the tram wasn’t coming.”"
      ],
      note: {
        id: "bell", title: "The brass bell", fact: "The missing platform used a brass bell to signal the tram.",
        text: "A parts receipt records a brass bell hung under the beam at the relief halt. It was rung by hand."
      },
      hearing: [
        "Ivo brings out a little drawing of the beam and adds a seat to it. If the city wants a request stop, he says, it ought to give the people requesting it somewhere to sit. His drawing has two different heights for the seat. He folds away the one he doesn’t like.",
        "You ask which tram could call there. He looks at the two timetables and points to the gap before the last scheduled run. There is room for a stop if the decision reaches the driver before the depot books the roster.",
        "He writes down a way to ask for the stop at the depot or on board. He leaves his own name at the bottom, where somebody can find it."
      ],
      account: {
        title: "Ivo’s account", text: "Run the late tram by request. Tell people which trip it is and how to ask the driver. I’ll help make the notice."
      },
      closing: "Ivo puts a fourth mug on the desk. He has taken to making tea for whoever comes to check the notice."
    },
    {
      id: "parcels", name: "Parcel Yard", detail: "Mina and the return shelf", art: "A parcel office with stacked paper packages, a high window, and a lantern at the door.",
      scene: [
        "Mina is sorting labels into a tray. She sets each one down with the address face up, even the labels cut from parcels that were returned years ago. She says it’s easier to match them if you can see which town they thought they were going to.",
        "One label is just a bench drawn in pencil. On the other side is the word “return”. The paper has a pinhole through the middle. It came from a packet of playing cards left on the extra platform during the flood. By the time the cards reached the yard, somebody had drawn a replacement queen on the inside of the box.",
        "Mina shows you where the pencil line wobbles. She says she hopes the person who drew it kept enough of the rest of the game to know who won.",
        "She offers the label for your notebook. There’s still a little piece of red string in the hole."
      ],
      note: {
        id: "parcel", title: "The address with a bench",
        text: "A parcel label with a bench sketched on one side and “return” on the other. The cards it once marked carried a queen drawn by hand."
      },
      hearing: [
        "Mina puts the label beside the new timetable. Last month someone sent a parcel to a demolished building and the driver carried it for a whole shift, asking for directions at every stop. Eventually they found the right person two streets away.",
        "She says the registry could do something simple for the river line. Print where a person can still get out, and print where a person must go instead. Leave enough room to write a question if neither is clear.",
        "She signs on a copy of the label. This time she writes out the whole address."
      ],
      account: {
        title: "Mina’s account", text: "Put the alternatives on the same notice as the decision. People with an old address should still be able to work out where they’re going."
      },
      closing: "Mina keeps a copy of the new notice in the return tray, where it can be found with the old addresses."
    },
    {
      id: "arch", name: "Sluice Arch", detail: "The stop between the stops", art: "An arched brick shelter with a narrow bench, a lantern, and wet stone steps.",
      first: [
        "The tram stops beside an iron fence. There’s still a short rail running off the main line here, though from the window it looks like the dark seam between two stones. You follow it down to the arch.",
        "The bench is wide enough for a basket of aprons. On the wall there are four rectangles the colour of dry paper. A brass bell hangs in the middle, its cord looped around the bracket. Somebody has replaced the missing window with a piece of glass that lets in the green from the canal.",
        "Under the bench you find a flat tin with four slips inside. They’re loose, with an old service card folded around them. Each person has written the date a different way. You can put them in order by what had already happened when they picked up the pencil."
      ],
      after: [
        "The first timetable was an instruction to bring the relief tram to the arch. The second was a list of people who agreed to keep the roof dry and the bell ready after the road reopened. It had a blank space beside each duty so the next person could put in a name.",
        "Someone had written “temporary” on the first card and saved the second one underneath it. When the registry copied the stop into the closure file, only the front card went with it. The paper with the names kept travelling back and forth in the tin.",
        "You look at the blank spaces. Some of them are still blank. The question you came down to answer was why the stop vanished from a page. Now you have to ask the people on the line what belongs on the next one."
      ]
    },
    {
      id: "registry", name: "River Registry", detail: "The morning recommendation", art: "A registry desk, tall ledger shelves, and the pale first light through a wide window.",
      scene: [
        "Nadia at the registry is early, though she maintains that the clock is slow. There’s a long table beside the window for airing records that have come in damp. She moves two cups out of the way so you can set the tin down.",
        "She reads the four slips in order. Then she reads the accounts you’ve carried back. When she finishes, she takes out the printed timetable and uncaps a blue pen. The depot can hold a trial in the new schedule. The registry can also keep the shelter if the stop stays off the line.",
        "“Write down what a person arriving tomorrow should be able to do,” she says. “Then we’ll have a notice worth putting up.”"
      ]
    }
  ],
  evidenceIds: ["cover", "north", "bell"],
  candidates: [
    { id: "mill", name: "Mill Steps", bank: "South", shelter: "Roof", signal: "Bell", description: "South bank · under a roof · brass bell." },
    { id: "exchange", name: "Exchange Passage", bank: "North", shelter: "Roof", signal: "Lamp", description: "North bank · under a roof · signal lamp." },
    { id: "salt", name: "Salt Yard", bank: "North", shelter: "Open", signal: "Bell", description: "North bank · open to the sky · brass bell." },
    { id: "arch", name: "Sluice Arch", bank: "North", shelter: "Roof", signal: "Bell", description: "North bank · under a roof · brass bell." }
  ],
  slips: [
    {
      id: "closure", title: "Road closure notice",
      text: "Once the closure signs go up, send the relief tram along the river line. The carpenter has left a beam for the bell. Fit it before the first boarding."
    },
    {
      id: "hung", title: "Bell receipt",
      text: "Hung after the road closed, under the beam at Sluice Arch. The crew can signal the first relief tram tonight. The school wants its bell back when we are done with it."
    },
    {
      id: "boarding", title: "First boarding list",
      text: "We heard the new bell from the steps. Tonight was the first time anybody boarded at the arch. The woman with the aprons got on last. Leave the stop in service until the road reopens."
    },
    {
      id: "reopen", title: "Route amendment",
      text: "The road has reopened. Mark the relief stop closed on the printed timetable. Leave the roof and the bell. Bring the creased service card back to the registry."
    }
  ],
  shuffledSlips: ["reopen", "hung", "closure", "boarding"],
  endings: [
    {
      id: "scheduled", label: "Recommend a scheduled stop", summary: "Ask for a trial with one published late departure from the arch.",
      title: "A time on the glass",
      paragraphs: [
        "Nadia writes “Sluice Arch” in the gap and leaves a little extra space before the time. The depot desk agrees to one scheduled run during a trial. She copies out the first date and puts it on a separate line, where it can be read in poor light.",
        "When the notice goes up, someone has already chalked the old time on the bench. It was eight minutes earlier than the new one. You wash the chalk away, then wait long enough to make sure the person who wrote it sees the notice.",
        "On the first night of the trial, a woman arrives with a canvas shopping bag. She checks the time twice, puts the bag between her feet, and opens a book to the place she marked at home."
      ]
    },
    {
      id: "request", label: "Recommend a request stop", summary: "Keep the arch on the night route and tell passengers how to ask for it.",
      title: "Two rings again",
      paragraphs: [
        "The new timetable marks Sluice Arch as a night request stop. Under the time Nadia writes a line for people getting on and a line for people who are already aboard. The driver asks to have the same wording on the card in the cab.",
        "The first time somebody asks at the depot, they speak so quietly the clerk is halfway to the cupboard before she turns back and checks. She marks the stop on the trip sheet in blue pencil.",
        "You come along on that run. Before the tram rounds the last bend, you hear the bell under the arch. The driver slows where the wet rail begins to shine."
      ]
    },
    {
      id: "shelter", label: "Keep the shelter and sign the walking route", summary: "Leave the tram on its present route. Make the arch a maintained place to wait and rest.",
      title: "A roof on the way home",
      paragraphs: [
        "Nadia leaves the arch out of the tram column. On the walking map she draws a short blue line to the active stop and adds a square for the shelter. The city agrees to keep the roof, repair the bench and light the way between them.",
        "The old sign is taken down by two people who disagree about who ought to keep it. In the end they hang it inside the shelter at the level of someone sitting on the bench. There’s a small copy of the second timetable next to it, with the names legible.",
        "A man with a wet shopping bag sits there on the way to the tram. He has twelve minutes to wait. After a while he sets the bag down and puts both hands on the warm side of his cup."
      ]
    }
  ]
};
