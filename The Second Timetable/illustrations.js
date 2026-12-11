"use strict";

function drawTimetableScene(canvas, name) {
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    canvas.hidden = true;
    return;
  }
  const W = canvas.width;
  const H = canvas.height;
  const TAU = Math.PI * 2;
  const ink = "#2c424a";
  const light = "#f4ce90";
  let seed = 1559;

  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }

  function path(parts) {
    ctx.beginPath();
    for (const [command, ...args] of parts) {
      if (command === "M") ctx.moveTo(...args);
      else if (command === "L") ctx.lineTo(...args);
      else if (command === "C") ctx.bezierCurveTo(...args);
      else if (command === "Q") ctx.quadraticCurveTo(...args);
      else ctx.closePath();
    }
  }

  function paint(parts, fill, stroke, weight = 1.5) {
    path(parts);
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = weight;
      ctx.stroke();
    }
  }

  function poly(points, fill, stroke, weight = 1.5) {
    paint([["M", ...points[0]], ...points.slice(1).map(point => ["L", ...point]), ["Z"]], fill, stroke, weight);
  }

  function line(x1, y1, x2, y2, stroke, weight = 1.2) {
    paint([["M", x1, y1], ["L", x2, y2]], null, stroke, weight);
  }

  function rect(x, y, w, h, fill, stroke, weight = 1.2) {
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fillRect(x, y, w, h);
    }
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = weight;
      ctx.strokeRect(x, y, w, h);
    }
  }

  function oval(x, y, rx, ry, fill, stroke, weight = 1.25, angle = 0) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, angle, 0, TAU);
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = weight;
      ctx.stroke();
    }
  }

  function gradient(x1, y1, x2, y2, stops) {
    const fill = ctx.createLinearGradient(x1, y1, x2, y2);
    for (const [at, color] of stops) fill.addColorStop(at, color);
    return fill;
  }

  function wash(x, y, rx, ry, center, edge) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(rx, ry);
    const fill = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
    fill.addColorStop(0, center);
    fill.addColorStop(1, edge);
    rect(-1, -1, 2, 2, fill);
    ctx.restore();
  }

  function at(x, y, theta, scale, body) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(theta);
    ctx.scale(scale, scale);
    body();
    ctx.restore();
  }

  function sky(top, horizon, glowX = 525) {
    rect(0,0,W,H,gradient(0,0,290,365,[[0,top],[.8,horizon],[1,"#425d61"]]));
    wash(glowX,169,510,252,"#e1b0832d","#e1b08300");
  }

  function skyline(base, start, end, color) {
    for (let x = start; x < end;) {
      const w = 29 + random()*74;
      const h = 25 + random()*86;
      const roof = 9 + random()*15;
      poly([[x,base],[x,base-h],[x+w*.49,base-h-roof],[x+w,base-h],[x+w,base]],color);
      if (random() > .38) rect(x+w*.56,base-h-roof-8,6,12,color);
      for (let dx = 13; dx < w-8; dx += 15) {
        for (let dy = 9; dy < h-5; dy += 16) {
          if (random() > .77) rect(x+dx,base-dy-7,4.7,7,"#d4ad7855");
        }
      }
      x += w+1;
    }
  }

  function floor(y, focusX, top, bottom) {
    rect(0,y,W,H-y,gradient(0,y,0,H,[[0,top],[1,bottom]]));
    for (const x of [-500,-300,-96,110,321,514,715,920,1120,1350,1560]) {
      line(focusX+(x-focusX)*.27,y,x,H,"#8d9d9359",1.3);
    }
    for (const offset of [9,20,36,60,91,129]) {
      line(0,y+offset,W,y+offset+6,"#8d9d9359",1.25);
    }
  }

  function bricks(x, y, w, h, color) {
    for (let dy = 10; dy <= h; dy += 17) {
      line(x,y+dy,x+w,y+dy,color,.8);
      for (let dx = dy % 34 ? 13 : 29; dx < w; dx += 32) {
        line(x+dx,y+dy-17,x+dx,y+dy,color,.7);
      }
    }
  }

  function lamp(x, y, scale = 1) {
    at(x,y,0,scale,() => {
      wash(0,0,43,52,"#f8cb7567","#f8cb7500");
      poly([[-8,-10],[8,-10],[7,10],[-7,10]],"#ffd792","#6a6655",1.3);
      poly([[-11,-11],[0,-17],[11,-11]],"#556665","#3f545c");
      rect(-8,9,16,3,"#506262");
      line(0,-10,0,9,"#8a8061",1.2);
    });
  }

  function arch(x, y, w, h, rise) {
    return [["M",x,y+h],["L",x,y+rise],["C",x+w*.2,y-rise*.31,x+w*.8,y-rise*.31,x+w,y+rise],
      ["L",x+w,y+h],["Z"]];
  }

  function pane(x, y, w, h, warm, bars = true) {
    rect(x-3,y-3,w+6,h+6,"#3d565b","#647377",1);
    rect(x,y,w,h,gradient(x,y,x+w,y+h,warm
      ? [[0,"#e8c083"],[.56,"#c79c71"],[1,"#a57859"]]
      : [[0,"#a8b7ab"],[.52,"#6e9290"],[1,"#466c71"]]));
    if (bars) {
      line(x+w/2,y,x+w/2,y+h,"#53676b",2);
      line(x,y+h*.45,x+w,y+h*.45,"#53676b",2);
    }
    poly([[x+2,y+2],[x+w*.38,y+2],[x+2,y+h*.66]],"#ffedc325");
    rect(x-4,y+h,w+8,4,"#819087");
  }

  function box(x, y, w, h, color = "#a58d68") {
    const depth = 11;
    poly([[x+w,y],[x+w+depth,y-8],[x+w+depth,y+h-8],[x+w,y+h]],"#655e57",ink);
    poly([[x,y],[x+depth,y-8],[x+w+depth,y-8],[x+w,y]],"#c1a17e",ink);
    rect(x,y,w,h,color,ink);
    rect(x+w*.53,y+7,w*.3,h*.24,"#e3ce9f");
    line(x+w*.56,y+10,x+w*.77,y+10,"#a38c71",1);
    line(x+w*.15,y+1,x+w*.15,y+h-1,"#806f62",1.2);
  }

  function rail(x1, x2, y, weight = 4) {
    line(x1,y,x2,H,"#273c44",weight+5);
    line(x1-1,y,x2-1,H,"#8f9990",weight);
    line(x1-2,y,x2-2,H,"#c1bba4",.9);
  }

  function benches(x, y, k = 1) {
    at(x,y,0,k,() => {
      oval(5,4,87,9,"#1b30384d");
      for (const xx of [-58,50]) {
        line(xx,-52,xx-5,-16,"#3e5a5b",4);
        line(xx-6,-15,xx-9,3,"#425d60",5);
        line(xx-5,-16,xx+9,4,"#425d60",4);
      }
      for (const [yy,color] of [[-52,"#8f7664"],[-41,"#a08168"],[-29,"#8b7361"]]) {
        rect(-72,yy,143,8,color,"#425659",1.4);
        line(-70,yy+1,69,yy+1,"#d1a8836c",1);
      }
      poly([[-71,-18],[71,-18],[80,-10],[-79,-10]],"#b28c70","#425859",1.4);
      rect(-79,-10,159,5,"#655e56","#3b565a",1);
    });
  }

  function depot() {
    sky("#233d4b","#82766d");
    skyline(264,0,1000,"#3e5760");
    rect(505,43,433,235,"#3c545c");
    bricks(516,46,412,230,"#7886825d");
    for (const x of [566,710,852]) pane(x,84,38,77,x === 710);
    poly([[0,42],[636,19],[951,136],[1000,165],[1000,190],[622,81],[0,108]],"#354f58",ink,3);
    poly([[0,42],[244,0],[635,19],[951,136],[622,81],[0,108]],"#4c6069","#324a55",2);
    line(0,81,620,48,"#7e867f",2);
    line(621,49,1000,173,"#7e867f",2);
    floor(279,500,"#687b78","#3c535d");
    rail(295,186,279);
    rail(378,373,279);
    rail(618,640,279);
    rail(676,844,279);
    for (const x of [89,907]) {
      poly([[x,83],[x+14,81],[x+19,297],[x-5,299]],"#3d565c","#2d454e",2);
      line(x+1,111,x+4,290,"#81918b",2);
    }
    box(123,245,65,41);
    box(160,226,48,29,"#9f7d64");
    box(792,249,61,44,"#a58a69");
    at(504,300,0,1.08,() => {
      oval(0,2,225,22,"#213a477e");
      oval(-128,-29,19,15,"#344b54","#2b424b",2);
      oval(-28,-20,22,17,"#334a53","#2b424b",2);
      oval(112,-9,24,16,"#354c55","#2b424b",2);
      oval(218,-9,19,15,"#354c55","#2b424b",2);
      poly([[-204,-75],[-162,-116],[79,-174],[124,-154],[129,-15],[-170,-34]],"#805e54",ink,2.4);
      poly([[-198,-75],[-162,-113],[68,-171],[120,-147],[116,-118],[-182,-53]],"#c18872","#526467",2);
      poly([[-199,-59],[-171,-36],[119,-16],[119,-52],[-169,-71]],"#b9866a");
      for (const [x,y,w,h] of [[-145,-91,30,31],[-102,-104,33,38],[-53,-121,39,45],[1,-138,46,56]]) {
        poly([[x,y+12],[x+w,y],[x+w,y+h],[x,y+h+9]],"#5b7c82","#455c63",1.5);
        poly([[x+2,y+12],[x+w-3,y+1],[x+w-3,y+6],[x+2,y+17]],"#abb4a96e");
      }
      paint([["M",70,-36],["L",68,-143],["Q",70,-171,104,-173],["L",218,-172],
        ["Q",245,-165,245,-143],["L",245,-40],["Q",241,-13,216,-10],["L",93,-10],["Q",70,-12,70,-36],["Z"]],
        "#be7a60","#40565c",3);
      rect(82,-75,151,27,"#deb08a");
      pane(85,-141,145,54,false,false);
      line(157,-140,158,-87,"#435e63",4);
      line(98,-92,137,-105,"#466169",1.8);
      line(217,-92,176,-105,"#466169",1.8);
      rect(119,-162,87,12,"#4f6266","#8a8275");
      for (const x of [128,138,150,166,181,190]) rect(x,-157,7,1.6,"#e2b87d");
      rect(91,-29,133,12,"#52646a","#42575c");
      for (const x of [96,222]) {
        wash(x,-63,31,25,"#fed08c72","#fed08c00");
        oval(x,-63,10,9,"#eeb879","#726459",1.2);
        oval(x,-64,5,4.3,"#ffe3aa");
      }
      line(110,-175,145,-197,"#627075",3);
      line(145,-197,209,-201,"#627075",3);
    });
    wash(656,336,213,50,"#d4ad7433","#d4ad7400");
  }

  function market() {
    sky("#29434b","#777b72");
    skyline(287,0,1000,"#456067");
    rect(75,41,845,258,"#5a6e6c");
    bricks(77,44,842,242,"#92978a70");
    floor(297,546,"#7f8b81","#4f6767");
    for (const [left, wide, color] of [[119,204,"#916e65"],[362,284,"#a57764"],[683,190,"#a0856d"]]) {
      poly([[left-14,126],[left+wide-27,117],[left+wide,214],[left,218]],color,"#506465",2.4);
      for (let x = left; x < left+wide-14; x += 38) {
        poly([[x-12,126],[x+7,125],[x+28,216],[x+10,217]],"#dbba8b55");
      }
      line(left,218,left+wide,214,"#344f57",3);
      line(left+7,218,left+3,328,"#3c565b",5);
      line(left+wide-8,215,left+wide-9,322,"#3c565b",4);
    }
    rect(385,221,233,54,gradient(385,221,618,277,[[0,"#bc906a"],[.57,"#e8ba79"],[1,"#af8b67"]]),"#4d625e",2);
    rect(388,269,225,36,"#9b795f",ink,2);
    rect(377,266,244,10,"#b68c64","#4b625d",1.5);
    for (let i=0;i<9;i++) {
      const x = 405+i*20;
      const y = 257+(i%2)*2;
      oval(x,y,12,6,i%2 ? "#c08653" : "#b47f52","#8a654f",.9,-.15);
      line(x-4,y-2,x+2,y-5,"#f3c885",1);
    }
    box(165,254,64,44,"#858172");
    box(232,271,53,32,"#9e7d63");
    box(735,252,67,61,"#a18c69");
    box(790,242,48,42,"#837d68");
    paint([["M",63,73],["Q",470,107,929,62]],null,"#495e60",2);
    for (let x=160;x<900;x+=116) {
      const y=76+17*Math.sin(x/260);
      line(x,y-1,x,y+13,"#5f6b65",1.2);
      lamp(x,y+19,.71);
    }
    wash(495,265,233,95,"#f5c38221","#f5c38200");
    at(504,273,-.06,1,() => {
      rect(-23,-53,47,38,"#e3cda4","#806f59",1.15);
      for(let y=-46;y<-20;y+=6) line(-17,y,16,y,"#997a5fb0",.9);
    });
  }

  function gauge() {
    sky("#294752","#6d7f79",210);
    skyline(192,0,W,"#4f6b70");
    const water = gradient(0,169,0,H,[[0,"#78928c"],[.51,"#5e8188"],[1,"#315663"]]);
    rect(0,179,W,241,water);
    for (let i=0;i<132;i++) {
      const x=random()*W, y=183+random()*235, w=8+random()*54;
      paint([["M",x,y],["Q",x+w*.5,y+2,x+w,y-.5]],null,i%4?"#bfbd9a44":"#41697388",.9);
    }
    poly([[0,308],[254,252],[402,259],[532,420],[0,420]],"#6c807b",ink,2);
    poly([[0,314],[259,262],[398,267],[525,420],[0,420]],"#a0a698");
    for(const y of [315,339,366,395]) line(0,y,451,y+2,"#697f7d76",1.2);
    poly([[339,302],[432,264],[448,276],[385,315]],"#566f74",ink,1.8);
    poly([[228,109],[452,112],[448,274],[223,271]],"#a8ad97","#526b6e",2.2);
    poly([[206,119],[260,67],[434,67],[477,115],[440,128],[244,126]],"#637f80","#465f65",2.5);
    poly([[435,126],[473,112],[466,250],[448,273]],"#668180","#49676a",1.8);
    bricks(231,126,207,132,"#748b806a");
    pane(259,146,69,61,true);
    paint(arch(358,142,58,131,18),"#506d73","#698989",2);
    rect(368,195,37,48,"#668386","#405f68");
    oval(403,221,3,3,"#c7ab73");
    line(350,265,424,265,"#d0c0a3",3.4);
    box(179,248,44,32,"#817c68");
    line(593,149,596,320,"#52767d",3);
    poly([[574,160],[600,158],[599,333],[574,336]],"#d3c7a6","#556f73",2);
    for (let y=167;y<326;y+=12) {
      line(577,y,592-(y%4?4:0),y,"#405f65",1.1);
    }
    line(656,277,655,315,"#466b73",3.5);
    line(656,281,705,290,"#587c7c",2.4);
    line(706,289,707,328,"#466b73",3.5);
    for (let i=0;i<23;i++) {
      const x=759+i*8, y=357+random()*52;
      line(x+1,y,x-9+random()*14,y-31-random()*34,"#719080a5",1.4);
    }
    wash(286,301,174,86,"#d6b27f36","#d6b27f00");
  }

  function reading() {
    sky("#213b48","#728078",745);
    rect(0,16,W,285,"#49656b");
    bricks(0,22,W,265,"#8193876e");
    rect(212,29,561,279,"#536e72","#405c64",2);
    rect(228,40,526,266,"#617675","#8d9d91",1.7);
    for(const [x,y] of [[36,66],[132,76],[825,57],[914,79]]) pane(x,y,57,88,x===132);
    rect(262,52,448,27,"#3c585f","#9a9e85",1.3);
    ctx.save();
    ctx.fillStyle="#f1d29e";
    ctx.font="15px Georgia";
    ctx.textAlign="center";
    ctx.fillText("R E A D I N G   R O O M",486,70);
    ctx.restore();
    const large = arch(254,85,443,186,35);
    paint(large,"#c99d6d","#4f686e",3);
    ctx.save();
    path(large);
    ctx.clip();
    rect(253,76,448,200,gradient(285,91,662,270,[[0,"#e9c287"],[.52,"#c99f75"],[1,"#9c7e66"]]));
    for (const y of [160,210,257]) {
      rect(255,y,446,4,"#775f53");
      for(let x=256;x<698;) {
        const w=4+random()*11,h=11+random()*24;
        if(random()>.14) rect(x,y-h,w,h,["#776d58","#b47760","#b7a481","#9e755d","#7f9090","#d3a97a"][Math.floor(random()*6)]);
        x += w+3;
      }
    }
    for(const x of [360,480,598]) line(x,101,x,267,"#456166",5.5);
    line(255,132,697,132,"#476267",4);
    poly([[295,106],[328,98],[283,236],[255,260]],"#fff2d330");
    poly([[576,84],[599,84],[507,274],[478,274]],"#fff2d328");
    ctx.restore();
    rect(244,272,462,7,"#87968b");
    paint(arch(793,166,87,132,22),"#365662","#718883",1.7);
    rect(856,201,13,9,"#7396ad");
    floor(302,516,"#6e8181","#385661");
    wash(476,351,358,67,"#e8ad7145","#e8ad7100");
    for(let i=0;i<47;i++) {
      const x=275+random()*409, y=308+random()*105;
      line(x,y,x+12+random()*32,y-.5,i%3?"#d5a77f59":"#9eb4ad3f",1.25);
    }
    benches(609,329,1.28);
    line(136,309,134,212,"#445e63",3);
    lamp(134,219,.82);
  }

  function signal() {
    sky("#2a4555","#8a8b78",304);
    skyline(220,0,1000,"#5a7376");
    rect(0,226,W,H-226,gradient(0,235,0,H,[[0,"#687d7a"],[1,"#415c63"]]));
    for(const [x1,x2] of [[335,55],[384,259],[540,438],[588,656],[696,833],[728,985]]) rail(x1,x2,228,3.8);
    for(const y of [269,313,357,409]) line(0,y,W,y+5,"#88988e4d",1.5);
    rect(662,86,242,164,"#9d9b81",ink,2.5);
    bricks(665,93,226,151,"#71857b71");
    poly([[646,90],[698,51],[880,51],[925,88],[904,101],[663,104]],"#687e7c",ink,2.8);
    pane(697,122,87,60,true);
    paint(arch(820,129,48,120,14),"#587780","#496570",2);
    line(827,230,860,230,"#809086",1.6);
    rect(832,192,24,24,null,"#6d9291");
    oval(856,212,2.8,2.8,light);
    rect(676,201,111,12,"#657a75");
    line(650,251,902,251,"#b2b49a",4);
    line(476,288,476,87,"#455f65",4);
    line(476,93,560,93,"#557076",3);
    lamp(550,105,1.08);
    line(626,128,626,192,"#4e6467",2.8);
    paint([["M",604,163],["Q",605,146,615,141],["Q",624,133,635,142],["Q",644,147,645,163],
      ["L",654,169],["L",596,169],["Z"]],"#bd996b","#596c66",2);
    oval(626,171,22,4,"#d9b387","#6d6c5e",1.3);
    line(628,172,624,190,"#72705f",1.6);
    line(36,83,459,98,"#617573",1.3);
    line(0,67,473,91,"#607776",1.2);
    wash(721,278,231,58,"#d6b0822f","#d6b08200");
  }

  function parcels() {
    rect(0,0,W,H,gradient(0,0,720,420,[[0,"#364f58"],[.63,"#5c7975"],[1,"#476460"]]));
    bricks(0,0,W,284,"#a6a79136");
    rect(93,39,426,258,"#3d595d","#839389",2.4);
    rect(106,45,397,247,"#62776f","#3c565c",1.9);
    for(const y of [109,188,270]) {
      let x=118;
      while(x<452) {
        const w=Math.min(30+random()*50,486-x);
        const h=21+random()*24;
        box(x,y-h,w,h,["#879380","#a6866e","#a98f6c","#806f64"][Math.floor(random()*4)]);
        x+=w+18;
      }
      rect(106,y,397,7,"#698076","#496269",1.2);
    }
    pane(616,53,245,132,false);
    wash(749,118,210,141,"#bfd4ba31","#bfd4ba00");
    floor(288,601,"#667f76","#425e62");
    poly([[253,326],[445,251],[938,257],[989,327],[989,420],[230,420]],"#7d6e5f","#415b60",2);
    poly([[249,324],[445,250],[938,257],[988,328]],"#b49b77","#50666a",2);
    line(240,328,983,328,"#d2b88e",2);
    for(const x of [320,567,770,910]) line(x,332,x,420,"#626e66");
    box(569,260,101,47,"#ad8e6e");
    box(784,270,137,45,"#8d8770");
    at(471,311,-.14,1.24,() => {
      poly([[-45,-23],[52,-23],[62,21],[-50,21]],"#deca9f","#827965");
      line(-21,-10,31,-10,"#987e65",.85);
      line(-19,-3,25,-3,"#987e65",.85);
      line(-21,4,33,4,"#987e65",.85);
      paint([["M",32,7],["Q",47,-32,75,-8],["Q",82,12,52,11]],null,"#af6f60",1.7);
    });
    lamp(899,190,.9);
  }

  function sluice() {
    sky("#253c49","#788981");
    rect(0,212,W,208,gradient(0,220,0,H,[[0,"#789087"],[1,"#335b64"]]));
    for(let i=0;i<68;i++){
      const x=random()*W,y=236+random()*164;
      line(x,y,x+random()*57,y+1,"#b4c1a980",.95);
    }
    const opening = arch(194,-5,595,335,104);
    ctx.save();
    rect(0,0,W,H,"#3e5b61");
    ctx.globalCompositeOperation="destination-out";
    paint(opening,"#000");
    ctx.restore();
    ctx.save();
    path(opening);
    ctx.clip();
    rect(180,-3,629,333,gradient(181,0,763,325,[[0,"#667f7b"],[.61,"#567f80"],[1,"#324f5b"]]));
    skyline(277,196,799,"#617e79");
    rect(180,265,629,67,"#5f8488");
    for(let i=0;i<43;i++){
      const x=185+random()*602,y=270+random()*57;
      line(x,y,x+random()*36,y,"#b3c2a763",.85);
    }
    ctx.restore();
    ctx.save();
    ctx.beginPath();
    ctx.rect(0,0,W,H);
    const clipOuter = [
      ["M",194,330],["L",194,99],["C",313,-37,670,-37,789,99],["L",789,330],["Z"]
    ];
    for (const [cmd,...args] of clipOuter) {
      if(cmd==="M") ctx.moveTo(...args);
      else if(cmd==="L") ctx.lineTo(...args);
      else if(cmd==="C") ctx.bezierCurveTo(...args);
      else ctx.closePath();
    }
    ctx.clip("evenodd");
    bricks(0,0,W,343,"#8c9a8b6d");
    ctx.restore();
    paint(opening,null,"#344f5b",12);
    paint(arch(183,-14,619,355,108),null,"#829283",2.8);
    for(const [x,y] of [[190,135],[195,188],[788,157],[789,211]]) rect(x-10,y,19,3,"#859791");
    floor(322,483,"#667e81","#375663");
    wash(456,307,312,111,"#deb27538","#deb27500");
    benches(459,337,1.74);
    line(695,116,694,187,"#526e72",2);
    lamp(695,180,1.02);
    line(335,84,338,144,"#5e6f67",2.2);
    paint([["M",319,107],["Q",322,92,336,91],["Q",352,96,353,106],["L",359,113],
      ["L",314,113],["Z"]],"#c4a175","#52676a",1.5);
    oval(337,114,21,3,"#d6b588","#586f70",1.2);
    box(583,321,67,18,"#787f72");
  }

  function registry() {
    rect(0,0,W,H,gradient(0,0,790,420,[[0,"#6e867c"],[.61,"#527372"],[1,"#49666a"]]));
    for(const x of [40,89,939]) line(x,0,x,270,"#9ca68d72",2);
    const windowShape = arch(502,9,362,271,62);
    paint(windowShape,"#90aa98","#485e63",5);
    ctx.save();
    path(windowShape);
    ctx.clip();
    rect(500,0,366,289,gradient(510,15,820,265,[[0,"#96b4a9"],[.58,"#d8b695"],[1,"#efcc9a"]]));
    skyline(276,481,891,"#86a397");
    ctx.restore();
    line(682,47,683,274,"#526b6a",5);
    line(503,124,861,124,"#526b6a",4);
    line(498,277,867,277,"#a9ad92",5);
    rect(127,34,274,251,"#405d63","#85998a",2.9);
    for(const y of [94,163,232]) {
      rect(140,y,249,6,"#678176");
      for(let x=147;x<373;) {
        const w=8+random()*14,h=18+random()*36;
        rect(x,y-h,w,h,["#9f8871","#79988b","#bd986f","#818b73","#8b776c"][Math.floor(random()*5)],"#55706b",.8);
        line(x+2,y-h+5,x+w-2,y-h+5,"#cfbb8c99",.9);
        x+=w+4;
      }
    }
    floor(284,677,"#708b81","#4b6c6d");
    poly([[538,279],[798,282],[995,420],[636,420]],"#e8c7944a");
    poly([[194,337],[390,273],[740,273],[833,338],[817,420],[203,420]],"#79796d","#49676a",2.4);
    poly([[194,337],[390,273],[740,273],[833,338]],"#b19779","#5b716a",2);
    line(197,336,828,338,"#d2b78a",2.4);
    at(500,314,-.05,1,() => {
      poly([[-92,-12],[48,-35],[71,13],[-106,29]],"#d8c6a1","#82836f",1.1);
      line(-34,-21,-28,22,"#8d8a74",1.5);
      for(let y=-6;y<19;y+=7) {
        line(-84,y,-43,y-4,"#9b9379",1.1);
        line(-17,y-5,50,y-10,"#9b9379",1.1);
      }
      line(22,-12,64,1,"#627d85",2.8);
    });
    rect(682,274,43,20,"#c5b88d","#7b8976",1.2);
    oval(703,274,21,4,"#e3ce9f","#899179",1.3);
    oval(703,273,15,2.5,"#8f7a58");
    wash(727,326,222,73,"#f2bd834e","#f2bd8300");
  }

  const scenes = { depot, market, gauge, reading, signal, parcels, arch: sluice, registry };
  ctx.clearRect(0, 0, W, H);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  (scenes[name] ?? depot)();
  wash(W/2,H/2,W*.77,H*.92,"#e0c49c00","#152e3b2b");
  ctx.save();
  ctx.fillStyle = "#f7e0b3";
  for (let i = 0; i < 9300; i++) {
    ctx.globalAlpha = .035 + random()*.135;
    ctx.fillRect(random()*W,random()*H,.45+random()*1.25,.4+random()*.42);
  }
  ctx.restore();
  rect(13,13,W-26,H-26,null,"#d3bf9580",.85);
}
