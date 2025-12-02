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

let anneauSelectionne = null;

// Fonction pour réinitialiser le jeu avec un nombre donné d'anneaux
function initJeu(nb) {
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
    anneau.textContent = i;
    tourA.appendChild(anneau);
  }

  // Réinitialiser la sélection
  anneauSelectionne = null;
}

// Réinitialiser le jeu au clic sur "Démarrer"
document.getElementById('demarrer').addEventListener('click', () => {
  const nb = parseInt(document.getElementById('nbAnneaux').value);
  if (isNaN(nb) || nb < 1 || nb > 8) {
    alert("Veuillez entrer un nombre entre 1 et 8.");
    return;
  }
  initJeu(nb);
});

// Gestion des clics sur les anneaux et les tours
document.addEventListener('click', (e) => {
  const element = e.target;

  // Si on clique sur un anneau
  if (element.classList.contains('anneau')) {
    // Désélectionner si on reclique sur le même
    if (anneauSelectionne === element) {
      anneauSelectionne = null;
      element.style.opacity = '1';
      return;
    }

    // Désélectionner le précédent
    if (anneauSelectionne) {
      anneauSelectionne.style.opacity = '1';
    }

    // Sélectionner le nouvel anneau
    anneauSelectionne = element;
    element.style.opacity = '0.6';
  }

  // Si on clique sur une tour (ou sa base)
  if (element.classList.contains('tour') || element.classList.contains('base')) {
    const tourCible = element.classList.contains('tour')
      ? element
      : element.closest('.tour');

    if (!tourCible || !anneauSelectionne) return;

    const derniersAnneaux = tourCible.querySelectorAll('.anneau');
    const dernierAnneau = derniersAnneaux.length > 0
      ? derniersAnneaux[derniersAnneaux.length - 1]
      : null;

    const tailleSource = parseInt(anneauSelectionne.dataset.size);
    const tailleCible = dernierAnneau
      ? parseInt(dernierAnneau.dataset.size)
      : Infinity; // Une tour vide accepte n'importe quel anneau

    // Règle : on ne peut poser que sur un anneau plus grand
    if (tailleSource < tailleCible) {
      // Retirer l'anneau de sa tour actuelle
      anneauSelectionne.remove();

      // Ajouter à la tour cible
      tourCible.appendChild(anneauSelectionne);

      // Réinitialiser la sélection
      anneauSelectionne.style.opacity = '1';
      anneauSelectionne = null;
    } else {
      // Mouvement invalide
      alert("Mouvement invalide : vous ne pouvez pas poser un anneau sur un plus petit !");
      anneauSelectionne.style.opacity = '1';
      anneauSelectionne = null;
    }
  }
});