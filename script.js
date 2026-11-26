const canvas = document.getElementById('game')
const pvz = canvas.getContext('2d')

canvas.width = 1000;
canvas.height = 600;

function loadImage(src) {
    const img = new Image()
    img.onload = draw
    img.src = src
    return img;
}

const bg = loadImage('assets/General/Background.jpg')


const ice = loadImage('assets/Seeds/IcePeaSeed.png')
const pea = loadImage('assets/Seeds/PeaShooterSeed.png')
const sun = loadImage('assets/Seeds/SunFlowerSeed.png')
const wall = loadImage('assets/Seeds/WallNutSeed.png')
const shovel = loadImage('assets/General/Shovel.png')
const sunIcon = loadImage('assets/General/Sun.png')
const lawn = loadImage('assets/General/lawnmowerIdle.gif')
const peaBall = loadImage('assets/General/Pea.png')
const iceBall = loadImage('assets/General/IcePea.png')
const zombie = loadImage('assets/Plants/Zombie/frame_03_delay-0.05s.gif')


const plantImages = {
    flower: loadImage('assets/Plants/SunFlower/frame_00_delay-0.06s.gif'),
    shooter: loadImage('assets/Plants/PeaShooter/frame_09_delay-0.12s.gif'),
    nut: loadImage('assets/Plants/WallNut/frame_00_delay-0.12s.gif'),
    freze: loadImage('assets/Plants/IcePea/frame_02_delay-0.12s.gif')

}

const seedImages = {
    flower: sun,
    shooter: pea,
    nut: wall,
    freze: ice
}

const seedCards = [
    { type: "flower", x: 250 },
    { type: "shooter", x: 320 },
    { type: "nut", x: 390 },
    { type: "freze", x: 460 }
]

const plantPrice = {
    flower: 50,
    nut: 50,
    shooter: 100,
    freze: 175
}

const board = {
    x: 119, y: 120,
    width: 815, height: 447,
    rows: 5, cols: 8
};

const plants = Array.from(
    { length: board.rows },
    () => Array(board.cols).fill(null)
);

const sunSize = 36;
const sunValue = 25;
const sunPush = [];
const lawnMowerX = [30, 30, 30, 30, 30]

let sunTotal = 50;
let draging = null;
let pointer = { x: 0, y: 0 }

const cellW = board.width / board.cols;
const cellH = board.height / board.rows;

let last = performance.now()
let lastSunSpawn = performance.now()

const peas = [];
const peaSpeed = 300;
const intervalShooter = 2;

const zombies = [];
const zombieBiteInterval = 1
const zombieSpeed = 30;
const zombieBite = {
    nut: 20,
    flower: 40,
    shooter: 40,
    freze: 40
}
let lastZombie = performance.now()


function spawnSun() {
    sunPush.push({
        x: board.x + Math.random() * (board.width - sunSize),
        y: board.y - sunSize,
        targetY: board.y + Math.random() * (board.height - sunSize)
    })
}

spawnSun()
spawnSun()


function spawnZombie() {
    zombies.push({
        x: canvas.width,
        row: Math.floor(Math.random() * board.rows),
        health: 35,
        maxHealth: 35,
        slowTimer: 0
    })
}


function gameLoop(now) {
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now

    if (now - lastSunSpawn >= 3000) {
        spawnSun();
        lastSunSpawn = now;
    }

    if (now - lastZombie >= 5000) {
        spawnZombie()
        lastZombie = now;
    }



    plants.forEach((rowArr, row) => rowArr.forEach((plant, col) => {
        if (!plant) return;

        plant.timer += dt;

        if (plant.type === "flower" && plant.timer >= 10) {
            plant.timer -= 10;
            const y = board.y + row * cellH + 10;
            sunPush.push({
                x: board.x + col * cellW + (cellW - sunSize) / 2,
                y: y,
                targetY: y + 35
            });
        }


        if ((plant.type === "shooter" || plant.type === "freze") && plant.timer >= intervalShooter) {
            plant.timer -= intervalShooter;
            peas.push({
                x: board.x + col * cellW + cellW * 0.75,
                y: board.y + row * cellH + cellH * 0.35,
                row: row,
                type: plant.type
            })
        }
    }));



    // gerakan sun
    for (const drop of sunPush) {
        drop.y = Math.min(drop.y + 70 * dt, drop.targetY)
    }


    const zombieWidth = cellW - 10;

    // gerakan ball
    for (let i = peas.length - 1; i >= 0; i--) {

        const p = peas[i];
        p.x += peaSpeed * dt;

        const peaLeft = p.x - 5;
        const peaRight = peaLeft + 20;


        const hitIndex = zombies.findIndex(z =>
            z.row === p.row &&
            peaLeft < z.x + zombieWidth &&
            peaRight > z.x
        );


        if (hitIndex !== -1) {
            const z = zombies[hitIndex];

            if (p.type === "freze") {
                z.health -= 5;
                z.slowTimer = Math.max(z.slowTimer, 2);
            } else {
                z.health -= 7;
            }

            peas.splice(i, 1);

            if (z.health <= 0) {
                zombies.splice(hitIndex, 1);
                continue;
            }

        }

        if (p.x > canvas.width) peas.splice(i, 1)
    }


    // zombie


    for (const z of zombies) {

        if (z.attacking) {
            const targetPlant = plants[z.row][z.targetCol];

            if (!targetPlant) {
                z.attacking = false;
                z.targetCol = null;
                z.attackTimer = 0;
            } else {
                z.attackTimer += dt;

                if (z.attackTimer >= zombieBiteInterval) {
                    z.attackTimer -= zombieBiteInterval;
                    targetPlant.health -= zombieBite[targetPlant.type];
                    if (targetPlant.health <= 0) {
                        plants[z.row][z.targetCol] = null;
                        z.attacking = false;
                        z.targetCol = null;
                        z.attackTimer = 0;
                    }
                }

                if (z.attacking) continue;
            }
        }


        const sedangSlow = z.slowTimer > 0;
        z.slowTimer = Math.max(0, z.slowTimer - dt);

        const step = zombieSpeed * (sedangSlow ? 0.5 : 1) * dt;
        let menyentuhTanaman = false;

        const zombieWidth = cellW - 10;
        const posisiSeterusnya = z.x - step;

        for (let col = 0; col < board.cols; col++) {
            if (plants[z.row][col] === null) continue;


            const plantLeft = board.x + col * cellW;
            const plantRight = plantLeft + cellW;

            const overLapSekarang =
                z.x < plantRight &&
                z.x + zombieWidth > plantLeft;

            const overLapSetelahBergerak =
                posisiSeterusnya < plantRight &&
                posisiSeterusnya + zombieWidth > plantLeft

            if (overLapSekarang || overLapSetelahBergerak) {
                z.attacking = true;
                z.targetCol = col;
                z.attackTimer = 0
                menyentuhTanaman = true;
                break;
            }

        }

        if (!menyentuhTanaman && !z.attacking) {
            z.x -= step;
        }
    }

    draw()
    requestAnimationFrame(gameLoop)
}

requestAnimationFrame(gameLoop)


function getPointCanvas(event) {
    const rect = canvas.getBoundingClientRect();

    return {
        x: (event.clientX - rect.left) * canvas.width / rect.width,
        y: (event.clientY - rect.top) * canvas.height / rect.height
    };
}

function getPosition(x, y) {
    if (
        x < board.x || x >= board.x + board.width ||
        y < board.y || y >= board.y + board.height
    ) { return null }

    return {
        col: Math.floor((x - board.x) / (board.width / board.cols)),
        row: Math.floor((y - board.y) / (board.height / board.rows))
    }
}


canvas.addEventListener('pointerdown', (event) => {
    if (event.button !== 0) return;

    pointer = getPointCanvas(event);

    const sunIndex = sunPush.findIndex(drop => {
        // if (drop.y < drop.targetY) return false;

        const dx = pointer.x - (drop.x + sunSize / 2)
        const dy = pointer.y - (drop.y + sunSize / 2)

        return dx * dx + dy * dy <= (sunSize / 2 + 8) ** 2
    })


    if (sunIndex !== -1) {
        sunPush.splice(sunIndex, 1);
        sunTotal += sunValue;
        draw();
        return;
    }

    const onShovel =
        pointer.x >= 805 && pointer.x < 855 &&
        pointer.y >= 16 && pointer.y < 66;

    if (onShovel) {
        draging = { kind: "shovel" };
    } else {
        const card = seedCards.find(card =>
            pointer.x >= card.x && pointer.x < card.x + 60 &&
            pointer.y >= 16 && pointer.y < 86
        );

        if (!card) return;
        if (sunTotal < plantPrice[card.type]) return;

        draging = { kind: "plant", type: card.type };
    }

    canvas.setPointerCapture(event.pointerId);

});

canvas.addEventListener('pointerup', (event) => {
    if (draging === null) return;

    pointer = getPointCanvas(event)
    const cell = getPosition(pointer.x, pointer.y);

    if (cell) {
        const currentPlant = plants[cell.row][cell.col];

        if (draging.kind === "shovel" && currentPlant != null) {
            plants[cell.row][cell.col] = null;
        } else if (
            draging.kind === "plant" &&
            currentPlant === null &&
            sunTotal >= plantPrice[draging.type]
        ) {
            plants[cell.row][cell.col] = { type: draging.type, timer: 0, health: 100 }
            sunTotal -= plantPrice[draging.type]
        }
    }

    draging = null;

})

canvas.addEventListener('pointermove', (event) => {
    if (draging === null) return;

    pointer = getPointCanvas(event);

})

canvas.addEventListener('pointercancel', () => {
    draging = null;

})





function draw() {

    // bg
    pvz.drawImage(bg, 0, 0, canvas.width, canvas.height)

    //lawnmower
    if (lawn.complete && lawn.naturalWidth > 0) {
        for (let row = 0; row < board.rows; row++) {
            pvz.drawImage(lawn, lawnMowerX[row], board.y + row * cellH + 15, 70, cellH - 30)
        }
    }



    //plant
    for (let row = 0; row < board.rows; row++) {
        for (let col = 0; col < board.cols; col++) {
            const plantType = plants[row][col];

            if (plantType === null) continue;
            const image = plantImages[plantType.type];
            pvz.drawImage(
                image,
                board.x + col * cellW,
                board.y + row * cellH,
                cellW,
                cellH
            );
        }
    }

    //ball
    for (const p of peas) {
        const img = p.type === "freze" ? iceBall : peaBall
        pvz.drawImage(img, p.x - 5, p.y - 8, 20, 20)
    }

    //seed card
    for (const card of seedCards) {
        pvz.drawImage(seedImages[card.type], card.x, 16, 60, 70);

        if (
            draging !== null &&
            draging.kind === "plant" &&
            draging.type === card.type
        ) {
            pvz.save();
            pvz.strokeStyle = '#ffff00'
            pvz.lineWidth = 3;
            pvz.beginPath();
            pvz.roundRect(card.x - 4, 12, 68, 78, 10);
            pvz.stroke();
            pvz.restore();
        }
    }

    if (
        draging !== null && draging.kind === "plant"
    ) {
        const image = plantImages[draging.type];

        if (image && image.complete && image.naturalWidth > 0) {
            pvz.save();
            pvz.globalAlpha = 0.65;
            pvz.drawImage(image, pointer.x - 30, pointer.y - 40, 70, 80);
            pvz.restore();
        }
    }

    // zombie
    for (const z of zombies) {
        pvz.drawImage(
            zombie, z.x, board.y + z.row * cellH,
            cellW - 10, cellH - 10
        )
    }

    //shovel
    pvz.drawImage(shovel, 805, 16, 50, 50)

    if (
        draging !== null &&
        draging.kind === "shovel" &&
        shovel.complete &&
        shovel.naturalWidth > 0
    ) {
        pvz.save();
        pvz.globalAlpha = 0.7;
        pvz.drawImage(shovel, pointer.x - 25, pointer.y - 25, 50, 50);
        pvz.restore();
    }

    //sun icon
    if (sunIcon.complete && sunIcon.naturalWidth > 0) {
        for (const drop of sunPush) {
            pvz.drawImage(sunIcon, drop.x, drop.y, sunSize, sunSize)
        }
    }

    //sun equity
    pvz.font = '20px arial'
    pvz.fillText(String(sunTotal), 166, 88, 40)
}

