let anneauSelectionne = null;

function initJeu(nb) {
  ['tourA', 'tourB', 'tourC'].forEach(id => {
    const tour = document.getElementById(id);
    tour.innerHTML = '<div class="base"></div>';
  });

  const tourA = document.getElementById('tourA');
  for (let i = nb; i >= 1; i--) {
    const anneau = document.createElement('div');
    anneau.className = 'anneau';
    anneau.dataset.size = i;
    anneau.style.width = `${60 + i * 18}px`;
    anneau.style.backgroundColor = `hsl(${200 + i * 15}, 70%, ${45 + i * 3}%)`;
    anneau.textContent = i;
    tourA.appendChild(anneau);
  }

  anneauSelectionne = null;
}

document.getElementById('demarrer').addEventListener('click', () => {
  const nb = parseInt(document.getElementById('nbAnneaux').value);
  if (isNaN(nb) || nb < 1 || nb > 8) {
    alert("Veuillez entrer un nombre entre 1 et 8.");
    return;
  }
  initJeu(nb);
});

// Gestion des clics
document.addEventListener('click', (e) => {
  const el = e.target;

  // Clic sur un anneau
  if (el.classList.contains('anneau')) {
    if (anneauSelectionne) {
      anneauSelectionne.classList.remove('selectionne');
    }
    anneauSelectionne = el;
    el.classList.add('selectionne');
    return;
  }

  // Clic sur une tour ou sa base
  const tourCible = el.closest('.tour');
  if (!tourCible || !anneauSelectionne) return;

  const anneauxCible = tourCible.querySelectorAll('.anneau');
  const dernier = anneauxCible.length > 0 ? anneauxCible[anneauxCible.length - 1] : null;
  const tailleSource = parseInt(anneauSelectionne.dataset.size);
  const tailleCible = dernier ? parseInt(dernier.dataset.size) : Infinity;

  if (tailleSource < tailleCible) {
    // Déplacer
    anneauSelectionne.remove();
    tourCible.appendChild(anneauSelectionne);
    anneauSelectionne.classList.remove('selectionne');
    anneauSelectionne = null;
  } else {
    // Erreur
    anneauSelectionne.classList.remove('selectionne');
    anneauSelectionne.style.animation = 'shake 0.4s';
    anneauSelectionne.addEventListener('animationend', () => {
      anneauSelectionne.style.animation = '';
    });
    anneauSelectionne = null;
  }
});

// Ajout d'une animation CSS pour l'erreur (à inclure dans le CSS si tu veux)
const style = document.createElement('style');
style.textContent = `
  @keyframes shake {
    0%, 100% { transform: translateX(0); }
    25% { transform: translateX(-6px); }
    75% { transform: translateX(6px); }
  }
`;
document.head.appendChild(style);