const form = document.getElementById('form');
const vide = document.getElementById('vide');
const liste = document.getElementById('liste');

function ajouterALaListe(event) {
    const li = document.createElement('li');
    const titre = document.createElement('strong');
    const detail = document.createElement('div');

    titre.textContent = event.titre;
    detail.textContent = event.detail;

    if(event.position){
        detail.textContent += ` (📍 ${event.position.latitude.toFixed(5)}, ${event.position.longitude.toFixed(5)})`;
    }

    li.append(titre, detail); // rajoute un élément, du texte ou des données à la suite d’un contenu existant, sans écraser ce qui s’y trouve déjà
    liste.prepend(li); // insère un ou plusieurs nœuds
    vide.hidden = true;
};

function obtenirPosition() {
    return new Promise((resolve) => {
        navigator.geolocation.getCurrentPosition(
            // Si ça marche : le navigateur donne un objet p. On en extrait la latitude et la longitude, qu'on renvoie via resolve.
            (p) => resolve({ latitude: p.coords.latitude, longitude: p.coords.longitude }),
            // Si ça échoue (l'utilisateur refuse, pas de signal…) : on renvoie null, qui veut dire « pas de position ». L'app ne plante pas.
            () => resolve(null),
            // Option : on abandonne au bout de 10 secondes (10000 ms), ce qui déclenche l'échec.
            { timeout: 1000 }
        )
    })
}

const donnees = JSON.parse(localStorage.getItem('signalements')) || [];
donnees.forEach(ajouterALaListe);

// async permet d'utiliser await dans la fonction.
form.addEventListener('submit', async (event) => {
    event.preventDefault();

    const signalement = {
        titre: document.getElementById('titre').value,
        detail: document.getElementById('categorie').value + ': ' + document.getElementById('description').value,
        envoye: false
    };

    // await veut dire « attends la réponse de la promesse avant de continuer ». Le code se met en pause jusqu'à ce que la position arrive (ou échoue), puis on la stocke dans le signalement.
    signalement.position = await obtenirPosition();

    donnees.push(signalement);
    localStorage.setItem('signalements', JSON.stringify(donnees));

    ajouterALaListe(signalement);
    form.reset();
});