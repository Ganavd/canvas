const wellcome = document.getElementById('wellcome')
const mulai = document.getElementById('mulai')
const instruction = document.getElementById('instruction')
const popupIns = document.getElementById('popup-ins')
const closeIns = document.getElementById('close-ins')
const level = document.getElementById('level');
const nama = document.getElementById('nama');
const musik = document.getElementById('music');

function closeInstruction() {
    popupIns.classList.remove('is-open');
    popupIns.setAttribute('aria-hidden', 'true');
}

instruction.addEventListener('click', () => {
    popupIns.classList.add('is-open');
    popupIns.setAttribute('aria-hidden', 'false');
});

closeIns.addEventListener('click', closeInstruction);

popupIns.addEventListener('click', (event) => {
    if (event.target === popupIns) closeInstruction();
});

musik.addEventListener('click', () => {
    const Audio = new Audio('audio/musik.mp3')
    console.log('Musikkkk, click to pause and play again, refresh to restart')
})

document.addEventListener('keydown', () => {
    if (popupIns.classList.contains('is-open')) {
        closeInstruction();
    }
});

function mulaiGame() {
    wellcome.style.display = 'none';
    canvas.style.display = 'block';
    startCountdown();
}

mulai.addEventListener('click', () => {
    selectedLevel = level.value;
    playerNama = nama.value.trim();

    if (selectedLevel === '' || playerNama === '' ) {
    alert('Masukan Nama dan Pilih Level')
    return;
    }

    sessionStorage.setItem('nama', playerNama);
    sessionStorage.setItem('level', selectedLevel);

    mulaiGame();
});

