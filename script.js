let anneauSelectionne = null;
let enCoursDeDemo = false;

// ----- UTILITAIRES -----
function getAnneaux(tourId) {
  return Array.from(document.getElementById(tourId).querySelectorAll('.anneau'));
}

function deplacerAnneau(sourceId, cibleId) {
  const source = document.getElementById(sourceId);
  const cible = document.getElementById(cibleId);
  const anneau = source.querySelector('.anneau:last-child'); // Le plus haut = dernier dans le DOM (car flex-direction: column-reverse)

  if (!anneau) return false;

  // Règle de Hanoï : vérification implicite (on suppose l’algorithme correct)
  anneau.remove();
  cible.appendChild(anneau);
  return true;
}

// ----- ALGORITHME RÉCURSIF TRANSFORMÉ EN SÉQUENCE SYNCHRONE -----
function genererMouvements(n, depart, arrivee, intermediaire, liste = []) {
  if (n === 1) {
    liste.push({ from: depart, to: arrivee });
  } else {
    genererMouvements(n - 1, depart, intermediaire, arrivee, liste);
    liste.push({ from: depart, to: arrivee });
    genererMouvements(n - 1, intermediaire, arrivee, depart, liste);
  }
  return liste;
}

// ----- DÉMARRAGE DE LA DÉMO -----
async function lancerDemo(nbAnneaux) {
  if (enCoursDeDemo) return;
  enCoursDeDemo = true;
  document.getElementById('demo').disabled = true;
  document.getElementById('demarrer').disabled = true;

  // On suppose que la configuration de départ est toujours sur tourA
  const mouvements = genererMouvements(nbAnneaux, 'tourA', 'tourC', 'tourB');

  for (const { from, to } of mouvements) {
    deplacerAnneau(from, to);
    // Attendre 600 ms entre chaque coup
    await new Promise(resolve => setTimeout(resolve, 600));
  }

  enCoursDeDemo = false;
  document.getElementById('demo').disabled = false;
  document.getElementById('demarrer').disabled = false;
}

// ----- INITIALISATION DU JEU -----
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

// ----- ÉVÉNEMENTS -----
document.getElementById('demarrer').addEventListener('click', () => {
  if (enCoursDeDemo) return;
  const nb = parseInt(document.getElementById('nbAnneaux').value);
  if (isNaN(nb) || nb < 1 || nb > 8) {
    alert("Veuillez entrer un nombre entre 1 et 8.");
    return;
  }
  initJeu(nb);
});

document.getElementById('demo').addEventListener('click', () => {
  const nb = parseInt(document.getElementById('nbAnneaux').value);
  if (isNaN(nb) || nb < 1 || nb > 8) {
    alert("Veuillez entrer un nombre valide (1–8) avant de lancer la démo.");
    return;
  }
  initJeu(nb); // Réinitialise pour partir d’un état propre
  lancerDemo(nb);
});

// ----- GESTION MANUELLE (CLIC SUR ANNEAUX/TOURS) -----
document.addEventListener('click', (e) => {
  if (enCoursDeDemo) return; // Bloquer les interactions pendant la démo

  const el = e.target;

  if (el.classList.contains('anneau')) {
    if (anneauSelectionne) {
      anneauSelectionne.classList.remove('selectionne');
    }
    anneauSelectionne = el;
    el.classList.add('selectionne');
    return;
  }

  const tourCible = el.closest('.tour');
  if (!tourCible || !anneauSelectionne) return;

  const anneauxCible = tourCible.querySelectorAll('.anneau');
  const dernier = anneauxCible.length > 0 ? anneauxCible[anneauxCible.length - 1] : null;
  const tailleSource = parseInt(anneauSelectionne.dataset.size);
  const tailleCible = dernier ? parseInt(dernier.dataset.size) : Infinity;

  if (tailleSource < tailleCible) {
    anneauSelectionne.remove();
    tourCible.appendChild(anneauSelectionne);
  } else {
    anneauSelectionne.style.animation = 'shake 0.4s';
    anneauSelectionne.addEventListener('animationend', () => {
      anneauSelectionne.style.animation = '';
    });
  }

  if (anneauSelectionne) {
    anneauSelectionne.classList.remove('selectionne');
    anneauSelectionne = null;
  }
});

// ----- ANIMATION D'ERREUR -----
const style = document.createElement('style');
style.textContent = `
  @keyframes shake {
    0%, 100% { transform: translateX(0); }
    25% { transform: translateX(-6px); }
    75% { transform: translateX(6px); }
  }
`;
document.head.appendChild(style);