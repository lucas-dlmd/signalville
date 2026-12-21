const form = document.getElementById('form');
const vide = document.getElementById('vide');
const liste = document.getElementById('liste');

function ajouterALaListe(event) {
    const li = document.createElement('li');
    const titre = document.createElement('strong');
    const detail = document.createElement('div');

    titre.textContent = event.titre;
    detail.textContent = event.detail;

    li.append(titre, detail); // rajoute un élément, du texte ou des données à la suite d’un contenu existant, sans écraser ce qui s’y trouve déjà
    liste.prepend(li); // insère un ou plusieurs nœuds
    vide.hidden = true;
};

const donnees = JSON.parse(localStorage.getItem('signalements')) || [];
donnees.forEach(ajouterALaListe);

form.addEventListener('submit', (event) => {
    event.preventDefault();

    const signalement = {
        titre: document.getElementById('titre').value,
        detail: document.getElementById('categorie').value + ': ' + document.getElementById('description').value,
        envoye: false
    };

    donnees.push(signalement);
    localStorage.setItem('signalements', JSON.stringify(donnees));

    ajouterALaListe(signalement);
    form.reset();
});