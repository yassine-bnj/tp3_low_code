let anneauSelectionne = null;
let enCoursDeDemo = false;
let nbAnneaux = 3;
let coups = 0;
let theme = 'light';

// ----- UTILITAIRES -----
function getAnneaux(tourId) {
  return Array.from(document.getElementById(tourId).querySelectorAll('.anneau'));
}

function deplacerAnneauVisuel(sourceId, cibleId) {
  const source = document.getElementById(sourceId);
  const cible = document.getElementById(cibleId);
  const anneau = source.querySelector('.anneau:last-child');
  if (!anneau) return false;

  // Calcul des positions pour animation
  const rectSource = source.getBoundingClientRect();
  const rectCible = cible.getBoundingClientRect();
  const dx = rectCible.left - rectSource.left;
  const dy = rectCible.top - rectSource.top;

  // Appliquer une transformation temporaire
  anneau.style.transition = 'none';
  anneau.style.transform = `translate(${dx}px, ${dy}px)`;
  anneau.style.zIndex = '10';

  // Force layout
  anneau.offsetHeight;

  // Animer le retour à la position normale dans la cible
  anneau.remove();
  cible.appendChild(anneau);
  anneau.style.transition = 'transform 0.4s ease, opacity 0.4s ease';
  anneau.style.transform = 'translate(0, 0)';

  // Nettoyer après animation
  setTimeout(() => {
    anneau.style.zIndex = '';
  }, 400);

  return true;
}

function updateStats() {
  const min = Math.pow(2, nbAnneaux) - 1;
  document.getElementById('compteur').textContent = coups;
  document.getElementById('minimum').textContent = min;

  let scoreText = '–';
  if (coups > 0) {
    const efficacite = Math.max(0, Math.min(100, Math.round((1 - (coups - min) / coups) * 100)));
    scoreText = `${efficacite}%`;
  }
  document.getElementById('score').textContent = scoreText;
}

function checkVictoire() {
  const tourC = getAnneaux('tourC');
  if (tourC.length === nbAnneaux) {
    // Vérifier qu’ils sont dans le bon ordre (facultatif, mais sûr)
    const sizes = tourC.map(a => parseInt(a.dataset.size));
    const expected = Array.from({ length: nbAnneaux }, (_, i) => nbAnneaux - i);
    if (JSON.stringify(sizes) === JSON.stringify(expected)) {
      document.getElementById('victoire').classList.add('afficher');
      setTimeout(() => {
        document.getElementById('victoire').classList.remove('afficher');
      }, 3000);
    }
  }
}

function resetJeu(preserveNb = true) {
  if (!preserveNb) {
    nbAnneaux = parseInt(document.getElementById('nbAnneaux').value) || 3;
  }
  if (nbAnneaux < 1 || nbAnneaux > 8) nbAnneaux = 3;

  ['tourA', 'tourB', 'tourC'].forEach(id => {
    const tour = document.getElementById(id);
    tour.innerHTML = '<div class="base"></div>';
  });

  const tourA = document.getElementById('tourA');
  for (let i = nbAnneaux; i >= 1; i--) {
    const anneau = document.createElement('div');
    anneau.className = 'anneau';
    anneau.dataset.size = i;
    anneau.style.width = `${60 + i * 18}px`;
    anneau.style.backgroundColor = `hsl(${200 + i * 15}, 70%, ${45 + i * 3}%)`;
    anneau.textContent = i;
    tourA.appendChild(anneau);
  }

  coups = 0;
  updateStats();
  anneauSelectionne = null;
  document.getElementById('victoire').classList.remove('afficher');
}

// ----- ALGORITHME DE DÉMO -----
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

async function lancerDemo() {
  if (enCoursDeDemo) return;
  enCoursDeDemo = true;
  coups = 0;
  updateStats();

  document.querySelectorAll('button').forEach(btn => btn.disabled = true);
  document.getElementById('demo').disabled = false; // au cas où

  resetJeu(true); // Repartir d’un état propre
  await new Promise(r => setTimeout(r, 300));

  const mouvements = genererMouvements(nbAnneaux, 'tourA', 'tourC', 'tourB');

  for (const { from, to } of mouvements) {
    deplacerAnneauVisuel(from, to);
    coups++;
    updateStats();
    await new Promise(resolve => setTimeout(resolve, 600));
  }

  checkVictoire();
  enCoursDeDemo = false;
  document.querySelectorAll('button').forEach(btn => {
    if (btn.id !== 'toggle-theme') btn.disabled = false;
  });
}

// ----- ÉVÉNEMENTS MANUELS -----
function handleCoupManuel(fromId, toId) {
  const source = document.getElementById(fromId);
  const cible = document.getElementById(toId);
  const anneauSource = source.querySelector('.anneau:last-child');
  
  if (!anneauSource) return;

  const tailleSource = parseInt(anneauSource.dataset.size);

  // Vérifier la tour cible
  const anneauCible = cible.querySelector('.anneau:last-child');
  if (anneauCible) {
    const tailleCible = parseInt(anneauCible.dataset.size);
    if (tailleSource > tailleCible) {
      // Mouvement invalide : afficher erreur
      anneauSource.style.animation = 'shake 0.4s';
      anneauSource.addEventListener('animationend', () => {
        anneauSource.style.animation = '';
      });
      return; // ❌ Annuler le déplacement
    }
  }

  // ✅ Mouvement valide → déplacer
  if (deplacerAnneauVisuel(fromId, toId)) {
    coups++;
    updateStats();
    checkVictoire();
  }
}

// ----- ÉCOUTE DES CLIQS (MANUEL) -----
document.addEventListener('click', (e) => {
  if (enCoursDeDemo) return;

  const el = e.target;

  if (el.classList.contains('anneau')) {
    if (anneauSelectionne) anneauSelectionne.classList.remove('selectionne');
    anneauSelectionne = el;
    el.classList.add('selectionne');
    return;
  }

  const tourCible = el.closest('.tour');
  if (!tourCible || !anneauSelectionne) return;

  // Trouver la tour source
  const tours = ['tourA', 'tourB', 'tourC'];
  let tourSource = null;
  for (const id of tours) {
    if (document.getElementById(id).contains(anneauSelectionne)) {
      tourSource = id;
      break;
    }
  }

  if (!tourSource || tourSource === tourCible.id) {
    if (anneauSelectionne) anneauSelectionne.classList.remove('selectionne');
    anneauSelectionne = null;
    return;
  }

  handleCoupManuel(tourSource, tourCible.id);
  if (anneauSelectionne) anneauSelectionne.classList.remove('selectionne');
  anneauSelectionne = null;
});

// ----- BOUTONS -----
document.getElementById('demarrer').addEventListener('click', () => {
  nbAnneaux = parseInt(document.getElementById('nbAnneaux').value) || 3;
  if (nbAnneaux < 1 || nbAnneaux > 8) {
    alert("Veuillez entrer un nombre entre 1 et 8.");
    return;
  }
  resetJeu(false);
});

document.getElementById('reset').addEventListener('click', () => {
  resetJeu(true);
});

document.getElementById('demo').addEventListener('click', () => {
  nbAnneaux = parseInt(document.getElementById('nbAnneaux').value) || 3;
  if (nbAnneaux < 1 || nbAnneaux > 8) {
    alert("Nombre d’anneaux invalide (1–8).");
    return;
  }
  lancerDemo();
});

// ----- THÈME SOMBRE/CLAIR -----
document.getElementById('toggle-theme').addEventListener('click', () => {
  theme = theme === 'light' ? 'dark' : 'light';
  document.documentElement.setAttribute('data-theme', theme);
  localStorage.setItem('hanoi-theme', theme);
});

// ----- INIT -----
(function init() {
  // Charger thème sauvegardé
  const saved = localStorage.getItem('hanoi-theme');
  if (saved) {
    theme = saved;
    document.documentElement.setAttribute('data-theme', theme);
  }

  resetJeu(false);
  updateStats();

  // Animation d'erreur
  const style = document.createElement('style');
  style.textContent = `
    @keyframes shake {
      0%, 100% { transform: translateX(0); }
      25% { transform: translateX(-6px); }
      75% { transform: translateX(6px); }
    }
  `;
  document.head.appendChild(style);
})();