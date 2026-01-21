const COLS = 27;
const ROWS = 13;

function generateWorld(cols, rows) {
  const world = Array(cols * rows).fill("empty");

  function idx(r, c) {
    return r * cols + c;
  }

  const rBottom = rows - 1;
  const r2 = rows - 2;
  const r3 = rows - 3;
  const r4 = rows - 4;

  for (let c = 0; c < cols; c++) {
    world[idx(rBottom, c)] = "rock";
    world[idx(r2, c)] = (c % 2 === 0) ? "rock" : "dirt";
    world[idx(r3, c)] = "dirt";
    world[idx(r4, c)] = "grass";
  }

  const centers = [Math.floor(cols * 0.2), Math.floor(cols * 0.75)];

  centers.forEach((c) => {
    if (c <= 3 || c >= cols - 4) return;

    const trunkBottom = r4 - 1;
    const trunkTop = r4 - 2;

    world[idx(trunkBottom, c)] = "wood";
    world[idx(trunkTop, c)] = "wood";

    const heartTop = trunkTop - 4;
    const heartLeft = c - 2;

    if (heartTop >= 0) {
      drawPixelHeart7(world, cols, rows, heartTop, heartLeft, "leaves");
    }
  });

  let giftCount = 5;
  let tries = 0;

  while (giftCount > 0 && tries < 500) {
    tries++;

    let r = Math.floor(Math.random() * (r4 - 3));
    let c = Math.floor(Math.random() * cols);

    if (world[idx(r, c)] === "empty") {
      world[idx(r, c)] = "gift";
      giftCount--;
    }
  }

  return world;
}

function setTile(world, cols, rows, r, c, type) {
  if (r < 0 || r >= rows || c < 0 || c >= cols) return;
  world[r * cols + c] = type;
}

function drawPixelHeart7(world, cols, rows, top, left, type) {
  const p = [
    "11011",
    "11111",
    "01110",
    "00100",
  ];

  for (let r = 0; r < p.length; r++) {
    for (let c = 0; c < p[r].length; c++) {
      if (p[r][c] === "1") {
        setTile(world, cols, rows, top + r, left + c, type);
      }
    }
  }
}

const initialWorld = generateWorld(COLS, ROWS);
let world = [...initialWorld];

const toolToTile = {
  axe: ["wood", "leaves"],
  pickaxe: "rock",
  shovel: ["dirt", "grass"],
};

let inventory = {};
let selectedTool = null;
let holdingTile = null;

const landingEl = document.getElementById("landing");
const gameEl = document.getElementById("game");
const startBtn = document.getElementById("startBtn");
const backBtn = document.getElementById("backBtn");
const resetBtn = document.getElementById("resetBtn");

const worldEl = document.getElementById("world");
worldEl.style.setProperty("--cols", COLS);

const inventoryEl = document.getElementById("inventory");
const toolBtns = document.querySelectorAll(".toolbtn");

startBtn.addEventListener("click", function () {
  showPage("game");
  renderAll();
});

backBtn.addEventListener("click", function () {
  showPage("landing");
});

function showPage(page) {
  if (page === "landing") {
    landingEl.classList.add("active");
    gameEl.classList.remove("active");
  } else {
    landingEl.classList.remove("active");
    gameEl.classList.add("active");
  }
}

for (let i = 0; i < toolBtns.length; i++) {
  toolBtns[i].addEventListener("click", function () {
    holdingTile = null;

    selectedTool = toolBtns[i].dataset.tool;

    for (let j = 0; j < toolBtns.length; j++) {
      toolBtns[j].classList.remove("active");
    }
    toolBtns[i].classList.add("active");

    renderInventory();
  });
}

worldEl.addEventListener("click", function (e) {
  const tileDiv = e.target.closest(".tile");
  if (!tileDiv) return;

  const index = Number(tileDiv.dataset.index);
  const tileType = world[index];

  if (holdingTile) {
    if (tileType !== "empty") return;

    world[index] = holdingTile;
    inventory[holdingTile]--;

    if (inventory[holdingTile] <= 0) {
      delete inventory[holdingTile];
      holdingTile = null; 
    }

    renderAll();
    return;

  }

  if (!selectedTool) return;

  const rule = toolToTile[selectedTool];
  let canRemove = false;

  if (Array.isArray(rule)) {
    if (rule.includes(tileType)) canRemove = true;
  } else {
    if (rule === tileType) canRemove = true;
  }

  if (!canRemove) return;

  world[index] = "empty";
  if (!inventory[tileType]) inventory[tileType] = 0;
  inventory[tileType]++;

  renderAll();
});

inventoryEl.addEventListener("click", function (e) {
  const item = e.target.closest(".invcard");
  if (!item) return;

  const tileType = item.dataset.tile;
  if (!inventory[tileType]) return;

  selectedTool = null;
  for (let i = 0; i < toolBtns.length; i++) {
    toolBtns[i].classList.remove("active");
  }

  holdingTile = tileType;
  renderInventory();
});

resetBtn.addEventListener("click", function () {
  resetGame();
});

function resetGame() {
  world = [...initialWorld];
  inventory = {};
  selectedTool = null;
  holdingTile = null;

  for (let i = 0; i < toolBtns.length; i++) {
    toolBtns[i].classList.remove("active");
  }

  renderAll();
}

function renderAll() {
  renderWorld();
  renderInventory();
}

function renderWorld() {
  worldEl.innerHTML = "";

  for (let i = 0; i < world.length; i++) {
    const div = document.createElement("div");
    div.className = "tile " + world[i];
    div.dataset.index = String(i);
    worldEl.appendChild(div);
  }
}

function renderInventory() {
  inventoryEl.innerHTML = "";

  const keys = Object.keys(inventory);

  if (keys.length === 0) {
    const empty = document.createElement("div");
    empty.className = "hint";
    empty.textContent = "Inventory is empty.";
    inventoryEl.appendChild(empty);
    return;
  }

  for (let i = 0; i < keys.length; i++) {
    const tileType = keys[i];
    const count = inventory[tileType];

    const btn = document.createElement("button");
    btn.className = "invcard";
    btn.dataset.tile = tileType;

    const img = document.createElement("img");
    img.alt = tileType;

    if (tileType === "grass") img.src = "./tiles/grass.jpg";
    else if (tileType === "dirt") img.src = "./tiles/dirt.jpg";
    else if (tileType === "rock") img.src = "./tiles/stone.jpg";
    else if (tileType === "leaves") img.src = "./tiles/leaves.jpg";
    else if (tileType === "wood") img.src = "./tiles/wood.png";
    else if (tileType === "gift") img.src = "./tiles/gift.png";
    else img.src = "";

    const info = document.createElement("div");
    info.className = "invinfo";

    const name = document.createElement("div");
    name.className = "invname";
    name.textContent = tileType;

    const c = document.createElement("div");
    c.className = "invcount";
    c.textContent = "x " + count;

    info.appendChild(name);
    info.appendChild(c);

    btn.appendChild(img);
    btn.appendChild(info);

    inventoryEl.appendChild(btn);
  }
}



showPage("landing");
