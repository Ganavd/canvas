const canvas = document.getElementById('ardev');


const ctx = canvas.getContext('2d');

// ukuran per petak ( pixel )
const TILE_SIZE = 64;

// 2 = tembok, 0 = jalan (11 kolom x 9 baris) nilai baru 3 = tembok lunak
const maps = [
  [2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2],
  [2, 1, 1, 0, 0, 0, 0, 0, 1, 1, 2],
  [2, 1, 2, 0, 2, 0, 2, 0, 2, 1, 2],
  [2, 0, 0, 0, 0, 0, 0, 0, 0, 0, 2],
  [2, 0, 2, 0, 2, 0, 2, 0, 2, 0, 2],
  [2, 0, 0, 0, 0, 0, 0, 0, 0, 0, 2],
  [2, 1, 2, 0, 2, 0, 2, 0, 2, 1, 2],
  [2, 1, 1, 0, 0, 0, 0, 0, 1, 1, 2],
  [2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2],
];

const SIDE_WIDTH = 220;
const MAP_WIDTH = maps[0].length * TILE_SIZE;



for (let row = 0; row < maps.length; row++) {             // row adalah baris di mulai dari0, dan maps.length adalah jumlahbaris, maka akan di loop sampai terpenuhi
  for (let col = 0; col < maps[row].length; col++) {       // col adalah kolom dimulai dari0, dan maps[row].length adalah jumalhkolom, maka akan di loop sampai terpenuhi
    if (maps[row][col] === 0 && Math.random() < 0.8) {    // ada hasil maps[row][col] misal hasilnya maps[0][0] di maps nilainya pojok atas kiri = 2, benar ga === 0, kalau ga skip, kalau iya lanjut di random,
      maps[row][col] = 3                                // random 0 - 1, change nya 0-,6 maka kalau muncul nya di 0,59 maka lebih kecil dari 0,6 skip, jika di atas 0,6 maka ubah nilainya awalnya = 0 => jadi = 3.

    }
  }
}

// ukuran papan utuh di hitung dari per 1 petak di kali jumlah maps baris dan kolom
canvas.width = SIDE_WIDTH + MAP_WIDTH;
canvas.height = maps.length * TILE_SIZE;



// fungsi loading gambar
function loadImage(src) {
  const img = new Image();
  img.onload = draw
  img.src = src;
  return img;
}

function drawImageIfReady(image, ...args) {
  if (image.complete && image.naturalWidth > 0) {
    ctx.drawImage(image, ...args);
  }
}


const backgroundImage = loadImage('assets/background.jpg');

const playerImage = {
  up: loadImage('assets/char_up.png'),
  down: loadImage('assets/char_down.png'),
  left: loadImage('assets/char_left.png'),
  right: loadImage('assets/char_right.png'),
}

const dogImage = {
  up: loadImage('assets/dog_up.png'),
  down: loadImage('assets/dog_down.png'),
  left: loadImage('assets/dog_left.png'),
  right: loadImage('assets/dog_right.png'),
}

const itemImage = {
  tnt: loadImage('assets/tnt.png'),
  heart: loadImage('assets/heart.png'),
  ice: loadImage('assets/ice.png'),
  wallCrack: loadImage('assets/wall_crack.png')
}


const softWall = loadImage('assets/wall.png');

const bomb = loadImage('assets/bomb.png');
const bomm = loadImage('assets/boom.png');

const player = { tileX: 1, tileY: 1, direction: 'down', hp: 3, frozen: false };

const tileImage = { 3: softWall }

let playerNama = '';
let selectedLevel = ''

const dogs = [];

// drop items
const items = {};

const bombs = {};
const flames = {};

let bombBig = true;

let stratTime = 0;

let pauseStart = 0;
let pauseTotal = 0;

let playing = false;

let countText = '';

let finalSecond = 0;

let scoreSaved = false;

const Waktu = (s) =>
  String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');


function winner() {
  return !maps.some(row => row.includes(3))
}

let paused = false;

function gamePaused() {
  if (!playing) return;
  paused = !paused;

  if (paused) {
    pauseStart = Date.now()
  } else {
    pauseTotal += Date.now() - pauseStart;
  }

  document.getElementById('popupPaused').style.display = paused ? 'flex' : 'none';
}

function getTimeout(fn, ms) {
  let sisa = ms

  const timer = setInterval(() => {
    if (paused) return;


    sisa -= 100
    if (sisa <= 0) {
      clearInterval(timer)
      fn();
    }
  }, 100)
}

function time() {
  const now = paused ? pauseStart : Date.now();
  return Math.floor((now - stratTime - pauseTotal) / 1000)
}


function gameOver(win = false) {
  if (!playing) return;
  playing = false;

  finalSecond = time()
  document.getElementById('popup').style.display = 'flex';


  document.getElementById('judul').textContent = win
    ? 'Game Winner!'
    : 'Game Over!'

  document.getElementById('hasil').textContent = win
    ? `Nice, ${playerNama}! your time ${Waktu(finalSecond)} with results:`
    : `Good job, ${playerNama}! your time ${Waktu(finalSecond)} with results:`

  document.getElementById('hasilItem').innerHTML =
    `<img src="assets/wall_crack.png"> = ${collection.wallCrack} &nbsp;
     <img src="assets/tnt.png"> = ${collection.tnt} &nbsp;
     <img src="assets/ice.png"> = ${collection.ice}`;

  drawOver();
}


function drawOver() {
  const saveButton = document.getElementById('saveBtn');
  saveButton.disabled = false;
  saveButton.textContent = 'Save Score';

  saveButton.onclick = () => {
    if (scoreSaved) return;

    const scores = JSON.parse(localStorage.getItem('scores') || '[]');
    scores.push({
      nama: playerNama || 'Player',
      detik: finalSecond,
      wallcrack: collection.wallCrack,
      tnt: collection.tnt,
      ice: collection.ice,
    });
    localStorage.setItem('scores', JSON.stringify(scores));
    scoreSaved = true;
    saveButton.disabled = true;
    saveButton.textContent = 'Score Saved';
  };

  document.getElementById('lbBtn').onclick = () => {
    document.getElementById('boxOver').style.display = 'none';
    document.getElementById('boxLb').style.display = 'block';
    renderLeaderboard();
  };

  document.getElementById('resetBtn').onclick = () => {
    localStorage.removeItem('scores');
    renderLeaderboard();
    location.reload()

  };

  document.getElementById('againBtn').onclick = () => {
    location.reload();
  };
}

function renderLeaderboard() {
  const table = document.getElementById('lbTable');
  const scores = JSON.parse(localStorage.getItem('scores') || '[]');
  const headings = ['#', 'Player', 'Time', 'WallCrack', 'TNT', 'Ice'];
  table.replaceChildren();

  const header = table.createTHead().insertRow();
  for (const heading of headings) {
    const cell = document.createElement('th');
    cell.textContent = heading;
    header.appendChild(cell);
  }

  const body = table.createTBody();
  scores
    .slice()
    .sort((a, b) => b.detik - a.detik)
    .forEach((score, index) => {
      const row = body.insertRow();
      const values = [
        index + 1,
        score.nama,
        Waktu(score.detik),
        score.wallcrack,
        score.tnt,
        score.ice,
      ];
      for (const value of values) {
        row.insertCell().textContent = value;
      }
    });
}



function hitHeart() {
  player.hp -= 1;


  if (player.hp <= 0) gameOver()
}

function collecItems() {
  const key = player.tileX + ',' + player.tileY;
  const type = items[key]
  if (!type) return

  delete items[key]

  // collecItems, setelah collection[type] += 1;
  if (type === 'tnt') collection.tnt += 1;
  if (type === 'heart') hitHeart();
  if (type === 'ice') {
    player.frozen = true;
    getTimeout(() => { player.frozen = false }, 5000)

  }
}


// level option
const dogCount = {
  Easy: 1, Medium: 2, Hard: 3
};


const spawnDog = [
  [9, 1],   // kanan atas
  [9, 7],   // kanan bawah
  [1, 7],   // kiri bawah
];


setInterval(() => {
  bombBig = !bombBig
}, 400)



function startCountdown() {
  let steps = ['3', '2', '1', 'GO!']
  let i = 0;

  countText = steps[0];
  draw()

  const timer = setInterval(() => {
    i += 1;

    if (i < steps.length) {
      countText = steps[i]
      draw()
    }
    else {
      clearInterval(timer)
      countText = '';
      startGame()
    }
  }, 1000)

}




function startGame() {
  playing = true;

  stratTime = Date.now();
  pauseTotal = 0

  const total = dogCount[selectedLevel];
  spawnDog.sort(() => Math.random() - 0.5)

  for (let i = 0; i < total; i++) {
    const dog = { tileX: spawnDog[i][0], tileY: spawnDog[i][1], direction: 'down' }
    dogs.push(dog);
    moveDog(dog);
  }

  setInterval(draw, 100)
}

const radius = [
  [0, 0], [0, -1], [0, 1], [-1, 0], [1, 0]
];



function bomB() {
  const bombX = player.tileX;
  const bombY = player.tileY;
  const key = bombX + ',' + bombY;

  if (bombs[key]) return;
  bombs[key] = true;
  collection.tnt -= 1
  if (collection.tnt -1) collection.tnt = 0;
  getTimeout(() => exployeD(bombX, bombY, key), 5000);
  // loop waktu


}

function exployeD(bombX, bombY, key) {

  delete bombs[key]

  let flame = [];
  let newRadius = [...radius];

  if (collection.tnt > 0) {

    newRadius.push([0, -2], [0, 2], [-2, 0], [2, 0])
  }

  for (const [dx, dy] of newRadius) {
    const x = bombX + dx;
    const y = bombY + dy;

    const tile = maps?.[y]?.[x];

    if (tile === undefined || tile === 2) continue;
    if (tile === 3) {
      collection.wallCrack += 1;

      maps[y][x] = 0;
      if (Math.random() < 0.9) {
        const types = ['tnt', 'tnt', 'tnt', 'heart', 'ice'];
        items[x + ',' + y] = types[Math.floor(Math.random() * types.length)];
      }
    }


    const key = x + ',' + y;
    flames[key] = (flames[key] || 0) + 1;
    flame.push(key);
  }

  if (flames[player.tileX + ',' + player.tileY]) hitHeart();

  draw()

  getTimeout(() => {
    for (const key of flame) {
      flames[key] -= 1;
      if (flames[key] <= 0) delete flames[key];

    }
    draw();

    if (winner()) gameOver(true);

  }, 500);

}


function botDog(dog) {

  const dx = player.tileX - dog.tileX;
  const dy = player.tileY - dog.tileY;

  const horizontal = dx > 0 ? 'right' : 'left';
  const vertikal = dy > 0 ? 'down' : 'up';


  let ukuran;
  if (Math.abs(dx) > Math.abs(dy)) {
    ukuran = [horizontal, vertikal];
  } else {
    ukuran = [vertikal, horizontal];
  }

  for (const nama of ukuran) {
    let x = dog.tileX;
    let y = dog.tileY;

    if (nama === 'up') y -= 1;
    if (nama === 'down') y += 1;
    if (nama === 'right') x += 1;
    if (nama === 'left') x -= 1;

    if (maps[y][x] < 2) return nama;
  }
  return null;
}



function moveDog(dog) {


  const position = ['up', 'down', 'right', 'left'];
  let select = position[Math.floor(Math.random() * 4)];

  const range = Math.abs(player.tileX - dog.tileX) + Math.abs(player.tileY - dog.tileY)
  const target = range <= 8 ? botDog(dog) : null;
  if (target) select = target;

  let nextX = dog.tileX
  let nextY = dog.tileY;

  if (select === 'up') nextY -= 1;
  if (select === 'down') nextY += 1;
  if (select === 'right') nextX += 1;
  if (select === 'left') nextX -= 1;

  dog.direction = select;

  const blocked = maps[nextY][nextX] >= 2 || bombs[nextX + ',' + nextY]
  if (!blocked) {
    dog.tileX = nextX;
    dog.tileY = nextY;
  }

  if (player.tileX === dog.tileX && player.tileY === dog.tileY) {
    hitHeart();
  }



  // eror to much recursion artinya pemanggil nekan terus harus ada () => untuk jeda setelah manggil.
  getTimeout(() => moveDog(dog), target ? 500 : 1100)
  //loop waktu
}



function draw() {
  drawImageIfReady(backgroundImage, 0, 0, MAP_WIDTH, canvas.height);

  // tembok lunak
  for (let row = 0; row < maps.length; row++) {
    for (let col = 0; col < maps[row].length; col++) {
      const image = tileImage[maps[row][col]];
      if (image) {
        drawImageIfReady(image, col * TILE_SIZE, row * TILE_SIZE, TILE_SIZE, TILE_SIZE);
      }
    }
  }

  // api (paling bawah)
  for (const key in flames) {
    const [x, y] = key.split(',').map(Number);
    drawImageIfReady(bomm, x * TILE_SIZE, y * TILE_SIZE, TILE_SIZE, TILE_SIZE);
  }

  // bom (di atas api)
  for (const key in bombs) {
    const [x, y] = key.split(',').map(Number);
    const size = bombBig ? TILE_SIZE : TILE_SIZE * 0.7;
    const offset = (TILE_SIZE - size) / 2;
    drawImageIfReady(bomb, x * TILE_SIZE + offset, y * TILE_SIZE + offset, size, size);
  }

  // item
  for (const key in items) {
    const [x, y] = key.split(',').map(Number);
    const size = 44;
    const offset = (TILE_SIZE - size) / 2;
    drawImageIfReady(itemImage[items[key]], x * TILE_SIZE + offset, y * TILE_SIZE + offset, size, size);
  }

  // anjing
  for (const dog of dogs) {
    drawImageIfReady(dogImage[dog.direction], dog.tileX * TILE_SIZE, dog.tileY * TILE_SIZE, TILE_SIZE, TILE_SIZE);
  }

  // player (paling atas)
  drawImageIfReady(playerImage[player.direction], player.tileX * TILE_SIZE, player.tileY * TILE_SIZE, TILE_SIZE, TILE_SIZE);


  // ini es
  if (player.frozen === true) {
    ctx.fillStyle = 'rgba(0, 149, 255, 0.45)';
    ctx.fillRect(player.tileX * TILE_SIZE, player.tileY * TILE_SIZE, TILE_SIZE, TILE_SIZE)
  }


  if (countText) {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.53)';
    ctx.fillRect(0, 0, MAP_WIDTH, canvas.height);

    ctx.fillStyle = 'white';
    ctx.font = 'bold 140px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(countText, MAP_WIDTH / 2, canvas.height / 2);

    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
  }


  drawPanel();
}



document.addEventListener('keydown', (event) => {

  if (event.code === 'Escape') {
    if (playing) gamePaused()
    return;
  }

  if (!playing || paused) return;
  if (player.frozen) return;


  if (event.code === 'KeyJ') {
    bomB();
    draw();
    return;
  }

  let nextTileX = player.tileX;
  let nextTileY = player.tileY;


  if (event.code === 'KeyD') {
    nextTileX += 1;
    player.direction = 'right'

  } else if (event.code === 'KeyA') {
    nextTileX -= 1;
    player.direction = 'left'

  } else if (event.code === 'KeyW') {
    nextTileY -= 1;
    player.direction = 'up'

  } else if (event.code === 'KeyS') {
    nextTileY += 1;
    player.direction = 'down'
  }
  else {
    return;
  }


  // dari value awal 1:1, bergerak misal kiri kurang i x-1 maka value 0:1 , di kondisikan [1][0] baris kolom. ketemulah nilai 2, validasi gagal karena nilai bukan kurang 2. di kembalikan valuenya
  const blocked = maps[nextTileY][nextTileX] >= 2 || bombs[nextTileX + ',' + nextTileY];
  if (!blocked) {
    player.tileX = nextTileX;
    player.tileY = nextTileY;
    collecItems();
  }

  // console.log('player:', player.tileX, player.tileY, '| nilai petak:', maps[player.tileY][player.tileX]);

  draw();
});

