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


for (let row = 0; row < maps.length; row++) {             // row adalah baris di mulai dari0, dan maps.length adalah jumlahbaris, maka akan di loop sampai terpenuhi
  for (let col = 0; col < maps[row].length; col++) {       // col adalah kolom dimulai dari0, dan maps[row].length adalah jumalhkolom, maka akan di loop sampai terpenuhi
    if (maps[row][col] === 0 && Math.random() < 0.6) {    // ada hasil maps[row][col] misal hasilnya maps[0][0] di maps nilainya pojok atas kiri = 2, benar ga === 0, kalau ga skip, kalau iya lanjut di random,
      maps[row][col] = 3                                // random 0 - 1, change nya 0-,6 maka kalau muncul nya di 0,59 maka lebih kecil dari 0,6 skip, jika di atas 0,6 maka ubah nilainya awalnya = 0 => jadi = 3.

    }
  }
}

// ukuran papan utuh di hitung dari per 1 petak di kali jumlah maps baris dan kolom
canvas.width = maps[0].length * TILE_SIZE;
canvas.height = maps.length * TILE_SIZE;



// fungsi loading gambar
function loadImage(src) {
  const img = new Image();
  img.onload = draw
  img.src = src;
  return img;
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
  freze: loadImage('assets/ice.png')
}

const hpImage = loadImage('assets/')

const softWall = loadImage('assets/wall.png');

const bomb = loadImage('assets/bomb.png');
const bomm = loadImage('assets/boom.png');
// console.log(bomb, bomm)


const player = { tileX: 1, tileY: 1, direction: 'down', hp: 3, frozen: false };

let radiusRange = 1;
const items = {};


// level option

function createDog () {
  ctx.drawImage(dogImage[dog.direction], dog.tileX * TILE_SIZE, dog.tileY * TILE_SIZE, TILE_SIZE, TILE_SIZE)
}

const dogCount = {
  Easy: {botDog: 950, idle: 1000 },
  Medium: { botDog: 450, idle: 1000 },
  Hard: { botDog: 100, idle: 500 },
};

let speed = dogCount.Medium;

let selectedLevel = 'Medium';   


function startGame() {
  speed = dogSpeed[selectedLevel]
  playing = true;
  moveDog();
  setInterval(draw, 100);
}

const spawnDog = [
  [9, 1],   // kanan atas
  [1, 7],   // kiri bawah
  [9, 7],   // kanan bawah
];

const spawn = spawnDog[Math.floor(Math.random() * spawnDog.length)]

const dog = { tileX: spawn[0], tileY: spawn[1], direction: 'down' }

const tileImage = { 3: softWall, 4: bomb, 5: bomm }


let bombBig = true;

setInterval(() => {
  bombBig = !bombBig
}, 400)



const radius = [
  [0, 0], [0, -1], [0, 1], [-1, 0], [1, 0]
];



function bomB() {
  const bombX = player.tileX;
  const bombY = player.tileY;

  maps[bombY][bombX] = 4;
  setTimeout(() => exployeD(bombX, bombY), 3000);

}


function exployeD(bombX, bombY) {
  let flame = [];

  for (const [dx, dy] of radius) {
    const x = bombX + dx;
    const y = bombY + dy;

    if (maps[y][x] === 2) continue;

    maps[y][x] = 5;
    flame.push([x, y])
  }

  if (maps[player.tileY][player.tileX] === 5)
    alert('Terkena Efek Ledakan')
  draw()

  setTimeout(() => {
    for (const [x, y] of flame) maps[y][x] = 0;
    draw();
  }, 500);


}

function botDog() {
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

function moveDog() {
  const position = ['up', 'down', 'right', 'left'];
  let select = position[Math.floor(Math.random() * 4)];

  const range = Math.abs(player.tileX - dog.tileX) + Math.abs(player.tileY - dog.tileY)
  const target = range <= 8 ? botDog() : null;
  if (target) select = target;

  let nextX = dog.tileX;
  let nextY = dog.tileY;

  if (select === 'up') nextY -= 1;
  if (select === 'down') nextY += 1;
  if (select === 'right') nextX += 1;
  if (select === 'left') nextX -= 1;

  dog.direction = select;

  if (maps[nextY][nextX] < 2) {
    dog.tileX = nextX;
    dog.tileY = nextY;
  }

  if (player.tileX === dog.tileX && player.tileY === dog.tileY) {
    alert('Terkena Gigitan Anjing')
    location.reload()
    return;
  }
  setTimeout(moveDog, target ? speed.botDog : speed.idle)
}





function draw() {

  ctx.drawImage(backgroundImage, 0, 0, canvas.width, canvas.height);

  for (let row = 0; row < maps.length; row++) {
    for (let col = 0; col < maps[row].length; col++) {
      const image = tileImage[maps[row][col]]
      if (image) {

        let size = TILE_SIZE;

        if (maps[row][col] === 4 && !bombBig) {
          size = TILE_SIZE * 0.7
        }

        const offset = (TILE_SIZE - size) / 2;
        ctx.drawImage(image, col * TILE_SIZE + offset, row * TILE_SIZE + offset, size, size);
      }
    }
  }



  createDog()

  ctx.drawImage(playerImage[player.direction], player.tileX * TILE_SIZE, player.tileY * TILE_SIZE, TILE_SIZE, TILE_SIZE);

  for (let i = 0; i < 3; i++) {
    ctx.fillText(i < player.hp ? '❤' : '🖤', 8 + i * 36, 36)
  }
}



document.addEventListener('keydown', (event) => {
  if (!playing) return;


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
  if (maps[nextTileY][nextTileX] < 2) {
    player.tileX = nextTileX;
    player.tileY = nextTileY;
  }

  // console.log('player:', player.tileX, player.tileY, '| nilai petak:', maps[player.tileY][player.tileX]);

  draw();
});

