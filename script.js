const form = document.getElementById('form');
const vide = document.getElementById('vide');
const liste = document.getElementById('liste');

const video = document.getElementById('video');
const canvas = document.getElementById('canvas');
const apercu = document.getElementById('apercu');
const btnCamera = document.getElementById('btn-camera');
const btnPhoto = document.getElementById('btn-photo');

const btnChanger = document.getElementById('btn-changer');

let flux = null;
let photo = null;
let change = 'environment';

// Démarre la caméra (appelée au clic sur "Activer la caméra")
// async : permet d'utiliser await pour attendre la réponse de l'utilisateur
async function demarrerCamera() {
    try {
        // await: met en pause tant que le Promesse de getUserMedia n'est pas terminé
        // navigator: donne accès aux informations et fonctionnalités liées au navigateur
        // mediaDevices: regroupe tout ce qui concerne le matériel audio et vidéo connecté à l'appareil
        // getUserMedia: déclenche la demande d'accès à la caméra et/ou au micro selon les options ({ video: true, audio: true })
        flux = await navigator.mediaDevices.getUserMedia({
            video: { facingMode: change }, // sens caméra selon variable change
            audio: false
        });

        video.srcObject = flux;
        video.classList.toggle('miroir', change === 'user');
        video.hidden = false;
        btnPhoto.hidden = false;
        btnChanger.hidden = false;
        btnCamera.textContent = 'Désactiver la caméra';
    } catch (erreur) {
        alert('Caméra indisponible : ' + erreur.message);
    }
}

async function changerCamera() {
    arreterCamera();
    if (change === 'environment') {
        change = 'user';
    } else {
        change = 'environment';
    }
    await demarrerCamera();
}

function arreterCamera() {
    if (flux) {
        // arrête complètement l'enregistrement
        flux.getTracks().forEach((t) => t.stop());
        flux = null;
    }
    video.hidden = true;
    btnPhoto.hidden = true;
    btnChanger.hidden = true;
    btnCamera.textContent = 'Activer la caméra';
}

function prendrePhoto() {
    canvas.width = 640;
    canvas.height = video.videoHeight * 640 / video.videoWidth;
    canvas.getContext('2d').drawImage(video, 0, 0, canvas.width, canvas.height);
    photo = canvas.toDataURL('image/jpeg', 0.7);
    apercu.src = photo;
    apercu.hidden = false;
    arreterCamera();
}

btnCamera.addEventListener('click', () => {
    if (flux) {
        arreterCamera(); // la caméra tourne → on l'éteint
    } else {
        demarrerCamera(); // la caméra est éteinte → on l'allume
    }
});
btnPhoto.addEventListener('click', prendrePhoto);
btnChanger.addEventListener('click', changerCamera);

function ajouterALaListe(event) {
    const li = document.createElement('li');
    const titre = document.createElement('strong');
    const detail = document.createElement('div');

    titre.textContent = event.titre;
    detail.textContent = event.detail;

    if (event.position) {
        detail.textContent += ` (📍 ${event.position.latitude.toFixed(5)}, ${event.position.longitude.toFixed(5)})`;
    }

    li.append(titre, detail); // rajoute un élément, du texte ou des données à la suite d’un contenu existant, sans écraser ce qui s’y trouve déjà
    if (event.photo) {
        const img = document.createElement('img');
        img.src = event.photo;
        img.alt = 'Photo du signalement';
        li.append(img);
    }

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
            { timeout: 10000 }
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
    signalement.photo = photo;

    donnees.push(signalement);
    localStorage.setItem('signalements', JSON.stringify(donnees));

    ajouterALaListe(signalement);
    form.reset();
    photo = null;
    apercu.hidden = true;
});