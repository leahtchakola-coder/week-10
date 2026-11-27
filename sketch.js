/* DM3008 Generative Art — Week 10: L-Systems
 * Project: Prunus Chakolae (Herbarium Plate)
 * Author: Leah Chakola, 2026
 *
 * A cherry blossom tree grown from my own L-system rule and shown as a
 * botanical plate. Each shoot puts out two flowering branches, one
 * turned more steeply than the other, so the tree grows unevenly like
 * a real cherry tree. There are no leaves, because cherry trees
 * flower before their leaves appear.
 *
 * Changes from the template:
 * - My own rule: X -> F[+XB][--XB]F+XB, angle 22, 5 generations
 * - Pink blossoms with darker centres, no leaves
 * - Dark brown bark fading to reddish-brown twigs
 * - New label: species name, common name and notes
 *
 * Based on the Week 10 Herbarium Plate template by Ashley Hi (2026).
 * The drawing engine (Part 2) is from the template, unchanged.
 */

// ---------- PART 1 · MY PLANT ----------

// F = stem, + and - = turn, [ ] = branch, B = blossom
const AXIOM = "X";
const RULES = {
  X: "F[+XB][--XB]F+XB",
  F: "FF",
};
const ANGLE = 22;
const GENERATIONS = 5;

const TRUNK_WIDTH = 4;
const THICKNESS = 0.7;
const STEM_COLOUR = [55, 40, 40]; // dark bark
const TIP_COLOUR = [120, 85, 85]; // reddish twigs

const LEAF_COLOUR = [95, 130, 70]; // not used: no L in the rule
const LEAF_SIZE = 14;
const FLOWER_COLOUR = [245, 170, 195]; // soft pink
const FLOWER_CENTRE = [200, 80, 120]; // darker pink
const FLOWER_SIZE = 9;

const SPECIES = "Prunus chakolae";
const COMMON_NAME = "cherry blossom";
const YOUR_NAME = "Leah Chakola";
const NOTES = "Flowers before its leaves appear; each shoot splits into two uneven branches.";
const PLATE_NUMBER = 1;

// ---------- PART 2 · DRAWING ENGINE (from the template) ----------
// ╔═══════════════════════════════════════════════════════════════╗
// ║  PART 2 · THE ENGINE  ·  no need to edit below this line      ║
// ╚═══════════════════════════════════════════════════════════════╝

const PAPER = [244, 238, 224];
const INK = [60, 52, 40];
const MAX_LENGTH = 300000; // stop growing if the text gets too long
let sentence, plantLen, plantDepth, plantFit;
let warning = ""; // shown at the top of the plate if something is off

function setup() {
  createCanvas(720, 960); // portrait, like a herbarium sheet
  noLoop(); // a plate is still: draw once
  grow();
}

// Rewrite the axiom GENERATIONS times, then fit the plant on the sheet.
function grow() {
  for (const k in RULES) {
    const opens = RULES[k].split("[").length - 1;
    const closes = RULES[k].split("]").length - 1;
    if (opens !== closes)
      warning = `Check your rule for ${k}: it has ${opens} [ but ${closes} ]. They must match.`;
  }
  sentence = AXIOM;
  for (let g = 0; g < GENERATIONS; g++) {
    const next = rewrite(sentence);
    if (next.length > MAX_LENGTH) {
      warning =
        "Your plant got too big, so it stopped growing early. Try fewer GENERATIONS.";
      break;
    }
    sentence = next;
  }
  plantDepth = maxDepth(sentence);
  const box = { x: 60, y: 70, w: width - 120, h: height - 330 };
  const m = measure(sentence, ANGLE);
  plantLen = min(box.h / m.h, box.w / m.w);
  plantFit = {
    x: box.x + box.w / 2 - ((m.minX + m.maxX) / 2) * plantLen,
    y: box.y + box.h,
  };
}

// Swap every letter that has a rule; copy the rest.
function rewrite(s) {
  let next = "";
  for (const c of s) next += RULES[c] !== undefined ? RULES[c] : c;
  return next;
}

function draw() {
  background(...PAPER);
  drawSheet();
  drawPlant();
  drawLabel();
}

// Read the text as pen moves.
function drawPlant() {
  const stem = color(...STEM_COLOUR);
  const tip = color(...TIP_COLOUR);
  let depth = 0;
  push();
  translate(plantFit.x, plantFit.y);
  strokeCap(ROUND);
  for (const c of sentence) {
    if (c === "F") {
      strokeWeight(max(0.5, TRUNK_WIDTH * pow(THICKNESS, depth)));
      stroke(lerpColor(stem, tip, depth / plantDepth));
      line(0, 0, 0, -plantLen);
      translate(0, -plantLen);
    } else if (c === "+") {
      rotate(radians(ANGLE));
    } else if (c === "-") {
      rotate(radians(-ANGLE));
    } else if (c === "[") {
      push();
      depth++;
    } else if (c === "]" && depth > 0) {
      pop();
      depth--;
    } else if (c === "L") {
      drawLeaf();
    } else if (c === "B") {
      drawFlower();
    }
  }
  while (depth > 0) {
    pop();
    depth--;
  } // close any branches left open
  pop();
}

function drawLeaf() {
  push();
  noStroke();
  fill(...LEAF_COLOUR, 170);
  rotate(radians(35));
  ellipse(0, -LEAF_SIZE / 2, LEAF_SIZE * 0.43, LEAF_SIZE);
  pop();
}

function drawFlower() {
  push();
  noStroke();
  fill(...FLOWER_COLOUR, 200);
  for (let i = 0; i < 5; i++) {
    rotate(TWO_PI / 5);
    ellipse(0, -FLOWER_SIZE * 0.58, FLOWER_SIZE * 0.58, FLOWER_SIZE);
  }
  fill(...FLOWER_CENTRE);
  circle(0, 0, FLOWER_SIZE * 0.42);
  pop();
}

function drawSheet() {
  randomSeed(1); // faint paper grain, the same every time
  noStroke();
  for (let i = 0; i < 2500; i++) {
    fill(INK[0], INK[1], INK[2], random(4, 10));
    circle(random(width), random(height), random(0.5, 1.6));
  }
  noFill();
  stroke(...INK, 160);
  strokeWeight(1);
  rect(24, 24, width - 48, height - 48);
  strokeWeight(0.5);
  rect(30, 30, width - 60, height - 60);
  noStroke();
  fill(...INK, 160);
  textFont("Georgia");
  textAlign(RIGHT);
  textSize(12);
  text(`Plate ${PLATE_NUMBER}`, width - 46, 54);
  if (warning) {
    fill(180, 40, 40);
    textAlign(CENTER);
    textSize(14);
    text(warning, width / 2, 54);
  }
}

function drawLabel() {
  const x = 46,
    y = height - 236,
    w = width - 92,
    h = 190;
  fill(250, 246, 236);
  stroke(...INK, 140);
  strokeWeight(0.75);
  rect(x, y, w, h);
  noStroke();
  textAlign(LEFT);
  fill(...INK);
  textFont("Georgia");
  textStyle(ITALIC);
  textSize(22);
  text(SPECIES, x + 18, y + 34);
  textStyle(NORMAL);
  textSize(12);
  fill(...INK, 180);
  text(
    `${COMMON_NAME}   ·   collected by ${YOUR_NAME}   ·   ${new Date().toLocaleDateString(
      "en-GB"
    )}`,
    x + 18,
    y + 54
  );
  textFont("monospace");
  textSize(11);
  fill(...INK, 220);
  let ly = y + 82;
  text(
    `axiom  ${AXIOM}     angle  ${ANGLE}°     generations  ${GENERATIONS}`,
    x + 18,
    ly
  );
  for (const k in RULES) {
    ly += 16;
    text(`${k} → ${RULES[k]}`, x + 18, ly);
  }
  ly += 16;
  text(
    `each branch ${THICKNESS} × as thick as the one it grows from, colour stem → tip`,
    x + 18,
    ly
  );
  textFont("Georgia");
  textStyle(ITALIC);
  textSize(12);
  fill(...INK, 190);
  text(NOTES, x + 18, y + h - 18);
  textStyle(NORMAL);
}

// How many branches deep the finest twig is.
function maxDepth(s) {
  let d = 0,
    deepest = 0;
  for (const c of s) {
    if (c === "[") deepest = max(deepest, ++d);
    if (c === "]") d--;
  }
  return max(deepest, 1);
}

// Walk the pen with a step of 1 to find the plant's size.
function measure(s, angle) {
  let x = 0,
    y = 0,
    h = -90;
  let minX = 0,
    maxX = 0,
    minY = 0;
  const stack = [];
  for (const c of s) {
    if (c === "F") {
      x += cos(radians(h));
      y += sin(radians(h));
      minX = min(minX, x);
      maxX = max(maxX, x);
      minY = min(minY, y);
    } else if (c === "+") h += angle;
    else if (c === "-") h -= angle;
    else if (c === "[") stack.push({ x, y, h });
    else if (c === "]" && stack.length) ({ x, y, h } = stack.pop());
  }
  return { minX, maxX, w: max(maxX - minX, 1), h: max(-minY, 1) };
}
