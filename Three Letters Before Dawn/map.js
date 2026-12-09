"use strict";

function drawDawnMap(canvas) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const W = canvas.width;
  const H = canvas.height;
  const ink = "#58696a";
  const paperLine = "#a99e83";
  const TAU = Math.PI * 2;
  let seed = 2113;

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

  function paint(parts, fill, stroke, weight = 1.65) {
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

  function polygon(points, fill, stroke, weight = 1.65) {
    paint([["M", ...points[0]], ...points.slice(1).map(point => ["L", ...point]), ["Z"]], fill, stroke, weight);
  }

  function line(x1, y1, x2, y2, stroke, weight = 1.25) {
    paint([["M", x1, y1], ["L", x2, y2]], null, stroke, weight);
  }

  function rect(x, y, w, h, fill, stroke, weight = 1.65) {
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

  function oval(x, y, rx, ry, fill, stroke, weight = 1.4) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, TAU);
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
    stops.forEach(([at, color]) => fill.addColorStop(at, color));
    return fill;
  }

  function at(x, y, body) {
    ctx.save();
    ctx.translate(x, y);
    body();
    ctx.restore();
  }

  function pavedBand(y) {
    paint([["M",0,y+3],["C",333,y-12,692,y+13,1080,y-1],["L",1080,y+59],
      ["C",742,y+72,456,y+45,0,y+62],["Z"]], "#d4c2a8", "#c5b294", 1.6);
    for (let x = 14; x < W; x += 22) {
      for (let row = 0; row < 3; row++) {
        const yy = y + 9 + row * 17 + 3 * Math.sin(x / 133);
        line(x + row * 6, yy, x + row * 6 + 14, yy - .7, "#b2a68c82", .9);
        line(x + row * 6 + 6, yy, x + row * 6 + 6, yy + 3, "#b2a68c69", .8);
      }
    }
  }

  function river() {
    const water = [
      ["M",0,319],["C",117,316,197,288,329,301],["C",492,315,567,294,707,307],
      ["C",835,318,938,286,1080,304],["L",1080,425],["C",949,409,837,440,714,425],
      ["C",548,404,439,436,316,417],["C",169,396,113,437,0,427],["Z"]
    ];
    paint(water, gradient(0,296,285,446,[[0,"#a1b7ac"],[.58,"#79a0a0"],[1,"#517783"]]), "#688885", 4);
    ctx.save();
    path(water);
    ctx.clip();
    for (let i = 0; i < 145; i++) {
      const x = random() * W;
      const y = 301 + random() * 140;
      const w = 3 + random() * 38;
      ctx.globalAlpha = .13 + random() * .28;
      paint([["M",x,y],["Q",x + w * .56,y+2.7,x+w,y-1.1]],null,i % 4 ? "#e1ddc2" : "#345e6b",.85);
    }
    ctx.restore();
    paint([["M",0,314],["C",116,312,202,280,331,294],["C",494,306,564,287,709,300],
      ["C",841,308,933,280,1080,296]],null,"#f2dfb6",3.1);
    paint([["M",0,432],["C",112,442,168,403,315,425],["C",438,443,545,411,712,432],
      ["C",845,449,949,416,1079,434]],null,"#e8d8ae",3.1);
    ctx.save();
    ctx.fillStyle = "#f4e3ba";
    ctx.font = "italic 20px Georgia";
    ctx.textAlign = "center";
    ctx.fillText("C a n a l", 548, 369);
    ctx.restore();
  }

  function bridge(x, top, base, stone) {
    polygon([[x-25,top],[x+36,top],[x+32,base+7],[x-24,base+7]],"#4566704d");
    polygon([[x-29,top-5],[x+28,top-5],[x+25,base],[x-26,base]],stone,"#807d6d",2.4);
    polygon([[x-20,top-1],[x+19,top-1],[x+17,base-1],[x-17,base-1]],"#dbcaad");
    for (let y = top + 5; y < base; y += 14) {
      line(x-19,y,x+19,y,"#a7987f",1.3);
      line(x + (y % 4 ? 1 : -7),y,x + (y % 4 ? 1 : -7),y + 10,"#a7987f",1);
    }
    for (const offset of [-25, 24]) {
      line(x+offset,top-4,x+offset-2,base,"#f0dfc0",2.2);
      for (const y of [top+9, top+47, base-12]) {
        rect(x+offset-4,y,7,9,"#a2977e","#746f64",1);
      }
    }
  }

  function tree(x, y, k, style) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(k, k);
    oval(4,4,30,9,"#7f836a31");
    line(0,1,1,-29,"#6e7464",3);
    for (const [xx, yy, w, h, color] of [
      [-13,-22,14,12,style[0]], [10,-22,15,12,style[0]], [1,-37,16,19,style[1]],
      [-11,-30,10,12,style[1]], [9,-37,10,10,style[2]]
    ]) oval(xx,yy,w,h,color);
    line(-5,-33,1,-17,"#d1ce9b78",1);
    line(7,-26,1,-17,"#d1ce9b78",1);
    ctx.restore();
  }

  function steps(x, y, w) {
    for (let i = 0; i < 3; i++) {
      rect(x - i*2,y + i*4,w + i*4,4,"#bcaa90","#8d8c79",.85);
    }
  }

  function lamp(x, y) {
    oval(x + 2,y+2,12,3.8,"#5266613d");
    line(x,y,x,y-35,"#576d6d",2);
    line(x,y-34,x+8,y-38,"#576d6d",1.65);
    oval(x+9,y-35,9,10,"#ebbc6a32");
    polygon([[x+5,y-39],[x+12,y-39],[x+11,y-31],[x+6,y-31]],"#f2cc82","#65736c",1);
  }

  function puddle(x, y, rx, ry) {
    oval(x,y,rx,ry,"#7f9b9a59","#7e928c91",.9);
    line(x-rx*.59,y-.7,x+rx*.16,y-.15,"#ecd5a980",1.2);
  }

  function wall(w, h, front, side) {
    oval(9,3,w*.65,14,"#515b5940");
    polygon([[w/2,-h],[w/2+21,-h-17],[w/2+21,-17],[w/2,0]],side,ink,1.9);
    rect(-w/2,-h,w,h,front,ink,1.9);
    line(-w/2+2,-h+4,-w/2+2,-4,"#dfd1a878",1.6);
    rect(-w/2,-5,w,5,"#5e6f69",null);
  }

  function roof(w, h, slope, face, back) {
    const top = -h;
    polygon([[-w/2-9,top+3],[-w/2+26,top-slope],[w/2-36,top-slope],[w/2+12,top+3]],
      face,"#4f6262",1.9);
    polygon([[w/2-36,top-slope],[w/2-15,top-slope-13],[w/2+33,top-10],[w/2+12,top+3]],
      back,"#4f6262",1.9);
    for (let i = 0; i < 2; i++) {
      const yy = top - slope*.73 + i * (slope/3.5);
      line(-w/2+24-i*9,yy,w/2-22+i*12,yy,"#d4c3a78a",.9);
    }
    line(-w/2-8,top+3,w/2+11,top+3,"#425c60",2.6);
  }

  function sash(x, y, w, h, lit = true) {
    rect(x-2,y-2,w+4,h+4,"#586b68");
    rect(x,y,w,h,lit ? "#f0ca88" : "#769295","#63716d",1.2);
    rect(x+2,y+2,w/2.5,h-4,lit ? "#ffe1a1" : "#a8b7a4");
    line(x+w/2,y+1,x+w/2,y+h,"#6e7c70",1.25);
    line(x,y+h/2,x+w,y+h/2,"#6e7c70",1.25);
    rect(x-3,y+h,w+6,3,"#9f9e85");
  }

  function arch(x, y, w, h, fill, stroke) {
    paint([
      ["M",x,y+h],["L",x,y+13],["Q",x+w/2,y-6,x+w,y+13],
      ["L",x+w,y+h],["Z"]
    ], fill, stroke, 1.8);
  }

  function door(x, y, w, h, fill, number) {
    arch(x-3,y-3,w+6,h+3,"#758179","#627571");
    arch(x,y,w,h,fill,"#4c6465");
    rect(x+4,y+h*.51,w-8,h*.36,null,"#6b8683",1.15);
    oval(x+w-6,y+h*.63,2.1,2,"#e1ba7d");
    if (number) {
      rect(x+w+5,y+13,15,10,"#4d7894","#d7ddc5",.65);
      ctx.fillStyle = "#f0e2b9";
      ctx.font = "700 7px system-ui";
      ctx.fillText(number,x+w+8,y+20);
    }
  }

  function mullions(x, y, w, h, fill) {
    rect(x-2,y-2,w+4,h+4,"#586c6a");
    rect(x,y,w,h,fill,"#677674",1.1);
    for (const f of [.33,.66]) line(x+w*f,y,x+w*f,y+h,"#6b776e",1.7);
    line(x,y+h*.34,x+w,y+h*.34,"#6b776e",1.45);
    rect(x-4,y+h,w+8,3,"#889083");
  }

  function canopy(x, y, w, stripes, colors) {
    for (let i = 0; i < stripes; i++) {
      const span = w/stripes;
      const a = x + i*span;
      polygon([[a,y],[a+span,y],[a+span+3,y+15],[a+3,y+15]],colors[i%2]);
    }
    line(x,y,x+w,y,"#657569",1.4);
    line(x+3,y+15,x+w+3,y+15,"#6c7064",1.25);
  }

  function planter(x, y, bloom) {
    line(x-3,y-12,x-8,y-24,"#66876e",1.3);
    line(x,y-12,x+1,y-26,"#66876e",1.3);
    line(x+3,y-12,x+8,y-22,"#66876e",1.3);
    oval(x-8,y-25,3,2.7,bloom);
    oval(x+1,y-27,3,3,bloom);
    oval(x+8,y-23,2.7,2.6,bloom);
    polygon([[x-9,y-12],[x+9,y-12],[x+6,y],[x-6,y]],"#a67662","#77685f",1);
    rect(x-10,y-13,20,3,"#c08c69");
  }

  function depot() {
    roof(174,77,32,"#718c85","#68827b");
    wall(174,77,"#b2b4a0","#82958e");
    rect(-65,-64,85,61,"#547675","#436767",2);
    for (let x = -64; x < 20; x += 7) line(x,-63,x,-4,"#86a095",.8);
    rect(-3,-64,24,61,"#405f64","#47636a");
    polygon([[-11,-36],[-6,-52],[13,-52],[20,-35],[20,-6],[-11,-6]],"#ae7359","#5e6766",1.7);
    rect(-6,-45,10,12,"#f2ca88","#6e7062",1);
    rect(6,-45,9,12,"#ecc586","#6e7062",1);
    rect(-11,-25,31,5,"#e3b27e");
    oval(-3,-14,2.7,2.4,"#f7d195");
    oval(13,-14,2.7,2.4,"#f7d195");
    sash(48,-45,21,28);
    oval(-24,-71,9,9,"#e5d7af","#58726e",1.8);
    line(-24,-71,-25,-77,"#526d68",1.4);
    line(-24,-71,-20,-73,"#526d68",1.4);
    line(-7,1,-10,28,"#657771",2.2);
    line(16,1,20,28,"#657771",2.2);
    for (const y of [5,13,22]) line(-12,y,21,y,"#8d8c77",1.1);
  }

  function gatehouse() {
    roof(113,108,31,"#648982","#587c77");
    wall(113,108,"#d9c8a9","#a7ad95");
    rect(31,-132,13,24,"#a7a78e","#647a73",1.3);
    rect(28,-134,19,4,"#677b6f");
    sash(-34,-83,24,25);
    sash(12,-83,24,25);
    door(-19,-50,33,50,"#5d7f76");
    steps(-20,0,35);
    line(35,-52,35,-27,"#655f53",1.1);
    polygon([[30,-53],[40,-53],[39,-46],[42,-43],[28,-43],[31,-47]],"#bd9360","#696b5d",1.2);
    oval(35,-42,2,2,"#857b5e");
    lamp(-76,1);
  }

  function clockShop() {
    roof(118,132,26,"#67838b","#587681");
    wall(118,132,"#a7b3a5","#7c9995");
    rect(-45,-109,90,35,"#637c79");
    rect(-42,-106,84,29,"#e6bb7c");
    for (const [index, x] of [-27,0,27].entries()) {
      oval(x,-91,9,10,"#eedbb3","#68746a",1.5);
      line(x,-91,x+(index-1)*5,-96,"#56656b",1.45);
      line(x,-91,x+5,-88-index,"#56656b",1.25);
    }
    line(-45,-76,45,-76,"#70857a",3.1);
    rect(-45,-65,90,12,"#627c7a");
    ctx.fillStyle = "#f0d7ac";
    ctx.font = "9px Georgia";
    ctx.textAlign = "center";
    ctx.fillText("C L O C K S",0,-57);
    ctx.textAlign = "start";
    sash(-42,-43,26,34,false);
    door(12,-49,27,49,"#779695");
    steps(12,0,28);
  }

  function bakery() {
    roof(158,104,28,"#a67e6a","#8e7468");
    wall(158,104,"#d3ae94","#ad937f");
    rect(41,-132,16,29,"#9a786c","#746f63",1.2);
    rect(39,-134,20,4,"#7b7166");
    for (const [x,y,w] of [[48,-144,9],[51,-154,12],[44,-167,15]]) oval(x,y,w,4,"#a49d865a");
    sash(-59,-92,25,26);
    sash(-8,-92,25,26);
    sash(43,-92,24,26,false);
    canopy(-68,-54,84,8,["#bd7f66","#ead09f"]);
    mullions(-65,-37,75,31,"#efc67f");
    for (const [x,r] of [[-53,7],[-34,8],[-14,6],[1,5]]) {
      oval(x,-15,r,5,"#bf824f","#a77755");
      line(x-3,-15,x+2,-19,"#e6bd84",1);
    }
    door(26,-53,33,53,"#927262");
    steps(24,0,37);
    puddle(110,-1,22,6);
  }

  function florist() {
    roof(123,103,23,"#80978a","#758985");
    wall(123,103,"#b5b69a","#8eaa95");
    sash(-42,-90,26,27,false);
    sash(13,-90,27,27);
    canopy(-55,-52,65,8,["#8b9b79","#ece0aa"]);
    mullions(-51,-35,55,33,"#9ca68d");
    door(20,-49,24,49,"#728b80","6");
    planter(-49,3,"#cda07a");
    planter(-23,4,"#d7adad");
    planter(3,3,"#e6ca82");
    steps(20,0,24);
  }

  function bookshop() {
    roof(160,111,20,"#697f86","#587782");
    wall(160,111,"#899b96","#6b8a8b");
    sash(-52,-100,26,29,false);
    sash(-13,-100,26,29);
    sash(30,-100,26,29,false);
    polygon([[-12,-99],[-4,-96],[-4,-72],[-12,-71]],"#4c6c72","#657b78",.9);
    rect(-67,-64,131,12,"#526f73","#8c9b8a",1);
    ctx.fillStyle = "#f0d7ac";
    ctx.font = "9.5px Georgia";
    ctx.textAlign = "center";
    ctx.fillText("B O O K S",0,-56);
    ctx.textAlign = "start";
    arch(-67,-47,84,42,"#e6bd83","#526f72");
    for (const y of [-27,-14]) {
      line(-65,y,14,y,"#957458",1.5);
      for (let x = -63; x < 12; x += 5) {
        const height = 4 + random()*6;
        rect(x,y-height,3.3,height,x % 4 ? "#9b775e" : "#6f8b86");
      }
    }
    for (const x of [-39,-12]) line(x,-45,x,-6,"#657d74",2);
    door(29,-45,27,45,"#607d83","8");
    rect(-73,-7,68,6,"#a8826e","#62746e",1.1);
    line(-69,0,-71,8,"#647670",1.8);
    line(-12,0,-10,8,"#647670",1.8);
    steps(29,0,29);
  }

  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  rect(0,0,W,H,gradient(0,0,690,H,[[0,"#eee3c5"],[.56,"#e6d9bb"],[1,"#dbcbad"]]));
  rect(12,12,W-24,H-24,null,"#ae9a7c",1.35);
  rect(18,18,W-36,H-36,null,"#bcab8c",.7);

  pavedBand(233);
  pavedBand(554);
  for (const [x,y,w,h] of [[45,97,88,103],[316,42,99,126],[618,55,90,117],[936,59,105,143],
                           [50,478,93,65],[317,478,98,64],[627,475,83,60],[960,477,81,75]]) {
    oval(x+w/2,y+h/2,w/2,h/2,"#9da58b4d");
    for (let k = 0; k < 13; k++) {
      const a = x + 7 + random()*(w-14);
      const b = y + 6 + random()*(h-12);
      line(a,b,a + 1 + random()*4,b-2,"#909c847f",.9);
    }
  }
  river();
  bridge(372,284,445,"#ab9a80");
  bridge(707,291,449,"#b1a289");
  for (const x of [372,707]) {
    paint([["M",x-18,442],["Q",x-37,491,x-17,554],["L",x+22,554],
      ["Q",x+12,487,x+19,442],["Z"]],"#cfbea0");
    line(x-1,454,x-3,546,paperLine,.9);
  }
  for (const [x,y,k] of [[81,203,1.03],[102,164,.75],[389,216,.83],[655,213,.96],[981,207,1.2],
                        [1043,151,1],[78,543,1.05],[398,542,.76],[655,536,.83],[1002,548,1.24]]) {
    tree(x,y,k,["#839780","#9da982","#b1b68c"]);
  }
  lamp(101,257);
  lamp(972,254);
  lamp(105,574);
  lamp(966,574);
  puddle(419,270,30,5);
  puddle(964,279,25,5);
  puddle(117,602,35,6);
  puddle(645,609,33,5);
  puddle(973,603,36,6);
  at(227,234,depot);
  at(540,230,gatehouse);
  at(853,234,clockShop);
  at(227,552,bakery);
  at(540,550,florist);
  at(853,552,bookshop);

  ctx.save();
  ctx.textAlign = "center";
  ctx.fillStyle = "#6b7469";
  ctx.font = "italic 14px Georgia";
  ctx.fillText("L a n t e r n   L a n e",W/2,653);
  ctx.restore();

  ctx.save();
  ctx.fillStyle = "#816d52";
  for (let i = 0; i < 6100; i++) {
    ctx.globalAlpha = .04 + random()*.13;
    ctx.fillRect(random()*W,random()*H,.5+random()*1.35,.55);
  }
  ctx.restore();
}
