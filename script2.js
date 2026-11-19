const wellcome = document.getElementById('wellcome')
const mulai = document.getElementById('mulai')
const countdown = document.getElementById('countdown')
const level = document.getElementById('level');
const nama = document.getElementById('nama');



mulai.addEventListener('click', () => {
    mulai.disabled = true;
    level.disabled = true;
    nama.disabled = true;

    // untuk file game
    selectedLevel = level.value;

    // untuk file panel
    playerNama = nama.value.trim();

    let second = 3;
    countdown.textContent = 'Mulai dalam ' + second + '...';
    
    const timer = setInterval(() => {
        second -= 1;
        
        if (second > 0) {
            countdown.textContent = 'Mulai dalam ' + second + '...';
            
        }else {
            clearInterval(timer);
            wellcome.style.display = 'none';
            canvas.style.display = 'block';
            startGame()
        }
    }, 1000)
})