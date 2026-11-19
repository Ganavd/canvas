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

const tileImage = { 3: softWall, 4: bomb, 5: bomm }

let playerNama = '';
let selectedLevel = ''

const dogs = [];

// drop items
let radiusRange = 1;
const items = {};
const drop = []


function hitHeart() {
  player.hp -= 1;

  if (player.hp <= 0) {
    alert('Game Over')
    location.reload();
  }
}

function collecItems() {
  const key = player.tileX + ',' + player.tileY;
  const type = items[key]
  if (!type) return

  delete items[key]


  if (type === 'heart') { hitHeart(); return; }

  collection[type] += 1;

  if (type === 'tnt') { radiusRange = 2 }

  if (type === 'ice') {
    player.frozen = true

  }

  setTimeout(() => { player.frozen = false }, 5000)
}




// level option
const dogCount = {
  Easy: 1, Medium: 2, Hard: 3
};


const spawnDog = [
  [9, 1],   // kanan atas
  [1, 7],   // kiri bawah
  [9, 7],   // kanan bawah
];





let bombBig = true;

setInterval(() => {
  bombBig = !bombBig
}, 400)


let stratTime = 0;
let playing = false;




function startGame() {


  stratTime = Date.now();

  const total = dogCount[selectedLevel];
  spawnDog.sort(() => Math.random() - 0.5)

  for (let i = 0; i < total; i++) {
    const dog = { tileX: spawnDog[i][0], tileY: spawnDog[i][1], direction: 'down' }
    dogs.push(dog);
    moveDog(dog);
  }

  playing = true;
  setInterval(draw, 100);
}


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
  let newRadius = radius;

  if (collection.tnt > 0) {
    collection.tnt -= 1;
    newRadius.push([0, -2], [0, 2], [-2, 0], [2, 0])
  }
  else {
    newRadius= [radius]
  }

  for (const [dx, dy] of newRadius) {
    const x = bombX + dx;
    const y = bombY + dy;

    const tile = maps?.[y]?.[x];

    if (tile === undefined) continue;
    if (tile === 2) continue;
    if (tile === 3) {
      collection.wallCrack += 1;
      console.log('softwall hancur di', x, y);

      if (Math.random() < 0.9) {
        const types = ['tnt', 'tnt', 'heart', 'ice'];
        const picked = types[Math.floor(Math.random() * types.length)];
        console.log('types:', types, 'picked:', picked);
        items[x + ',' + y] = picked;
      }
    }

    maps[y][x] = 5;
    flame.push([x, y]);
  }
  // DAMAGE BOOM
  if (maps[player.tileY][player.tileX] === 5)
    hitHeart();
  draw()



  setTimeout(() => {
    for (const [x, y] of flame) maps[y][x] = 0;
    draw();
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

  if (maps[nextY][nextX] < 2) {
    dog.tileX = nextX;
    dog.tileY = nextY;
  }

  if (player.tileX === dog.tileX && player.tileY === dog.tileY) {
    alert('Terkena Gigitan Anjing')
    location.reload()
    return;
  }

  // eror to much recursion artinya pemanggil nekan terus harus ada () => untuk jeda setelah manggil.
  setTimeout(() => moveDog(dog), target ? 500 : 1100)
}



function draw() {

  ctx.drawImage(backgroundImage, 0, 0, MAP_WIDTH, canvas.height);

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


  for (const dog of dogs) {
    ctx.drawImage(dogImage[dog.direction], dog.tileX * TILE_SIZE, dog.tileY * TILE_SIZE, TILE_SIZE, TILE_SIZE)
  }

  ctx.drawImage(playerImage[player.direction], player.tileX * TILE_SIZE, player.tileY * TILE_SIZE, TILE_SIZE, TILE_SIZE);


  for (const key in items) {
    const [x, y] = key.split(',');
    const img = itemImage[items[key]]

    const size = 44;
    const offset = (TILE_SIZE - size) / 2;

    ctx.drawImage(img, x * TILE_SIZE + offset, y * TILE_SIZE + offset, size, size)
  }

  if (player.frozen === true) {
    ctx.fillStyle = 'rgba(0, 149, 255, 0.45)';
    ctx.fillRect(player.tileX * TILE_SIZE, player.tileY * TILE_SIZE, TILE_SIZE, TILE_SIZE)
  }
  drawPanel()
}



document.addEventListener('keydown', (event) => {

  console.log('tombol:', event.code, 'playing:', playing, 'frozen:', player.frozen);
  if (!playing) return;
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
  if (maps[nextTileY][nextTileX] < 2) {
    player.tileX = nextTileX;
    player.tileY = nextTileY;
    collecItems();
  }

  // console.log('player:', player.tileX, player.tileY, '| nilai petak:', maps[player.tileY][player.tileX]);

  draw();
});

