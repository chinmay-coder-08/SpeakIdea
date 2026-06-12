const gestures = [
  '0','1','2','3','4','5','6','7','8','9',
  'A','B','C','D','E','F','G','H','I','J',
  'K','L','M','N','O','P','Q','R','S','T',
  'U','V','W','X','Y','Z'
];

const container = document.getElementById('gesture-grid');

gestures.forEach(gesture => {
    container.innerHTML += `
        <div class="gesture-card">
            <h3>${gesture}</h3>
            <img class="gestures_list_image" src="../assets/images/gestures/${gesture}.jpeg" alt="ASL ${gesture}">
        </div>
    `;
});