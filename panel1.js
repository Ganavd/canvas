const collection = {
    tnt: 0,
    wallCrack: 0,
    ice: 0,
}



function drawPanel() {

    const vault = [
        { img: itemImage.tnt, value: collection.tnt },
        { img: itemImage.wallCrack, value: collection.wallCrack },
        { img: itemImage.ice, value: collection.ice }
    ]

    ctx.fillStyle = '#1b1616'
    ctx.fillRect(MAP_WIDTH, 0, SIDE_WIDTH, canvas.height)
    

    ctx.fillStyle = 'white'
    ctx.font = 'blod 40px sans-serif'
    ctx.fillText('BOMSKUY', MAP_WIDTH + 30, 40)

    ctx.font = '20px sans-serif'
    ctx.fillText(`Player: ${playerNama}`, MAP_WIDTH + 20, 80)
    ctx.fillText(`Level: ${selectedLevel}`, MAP_WIDTH + 20, 110)


    ctx.font = '20px sans-serif'
    const second = playing ? Math.floor((Date.now() - stratTime) / 1000): 0;
    const minute = Math.floor(second / 60);
    ctx.fillText(`Waktu: ${minute}:${String(second % 60).padStart(2, '0')}`, MAP_WIDTH + 20, 160);

    ctx.font = '32px sans-serif'
    for (let i = 0; i < 3; i++) {
        ctx.fillText(i < player.hp ? '❤️' : '🖤', MAP_WIDTH + 15 + i * 40, 210)
    }

    ctx.font = '25px sans-serif'
    for (let i = 0; i < vault.length; i++) {
        const y = 240 + i * 80;
        ctx.drawImage(vault[i].img, MAP_WIDTH + 20, y, 50, 50)
        ctx.fillText(`= ${vault[i].value}`, MAP_WIDTH + 120, y + 40, 100)
    }


}
