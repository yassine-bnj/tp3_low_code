document.getElementById('demarrer').addEventListener('click', () => {
  const nb = parseInt(document.getElementById('nbAnneaux').value);
  if (isNaN(nb) || nb < 1 || nb > 8) {
    alert("Veuillez entrer un nombre entre 1 et 8.");
    return;
  }

  // Réinitialiser les tours
  ['tourA', 'tourB', 'tourC'].forEach(id => {
    const tour = document.getElementById(id);
    tour.innerHTML = '<div class="base"></div>';
  });

  const tourA = document.getElementById('tourA');

  for (let i = nb; i >= 1; i--) {
    const anneau = document.createElement('div');
    anneau.className = 'anneau';
    anneau.dataset.size = i;
    anneau.style.width = `${60 + i * 20}px`;
    anneau.style.backgroundColor = `hsl(${i * 50}, 80%, 55%)`;
    anneau.textContent = i; // Texte directement dans l'anneau
    tourA.appendChild(anneau);
  }
});