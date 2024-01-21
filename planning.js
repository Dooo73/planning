// Fonction pour mettre à jour la date affichée dans le calendrier
function updateDate() {
    const options = { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' };
    document.getElementById("date").textContent = currentDate.toLocaleDateString('fr-FR', options);
}

// Fonction pour passer au jour précédent
function previousDay() {
    currentDate.setDate(currentDate.getDate() - 1);
    updateDate();
}

// Fonction pour passer au jour suivant
function nextDay() {
    currentDate.setDate(currentDate.getDate() + 1);
    updateDate();
}

// Initialisation de la date actuelle
let currentDate = new Date();
updateDate();


// Fonction pour vérifier le rôle et afficher le bouton si l'utilisateur est un superviseur
function displayUserManagementButton() {
    const userRole = localStorage.getItem('userRole');
    if (userRole === 'SUPERVISEUR') {
        const userManagementButton = document.getElementById('userManagementButton');
        if (userManagementButton) {
            userManagementButton.style.display = 'block';
        }
    }
}

// Appelle cette fonction au chargement de la page
displayUserManagementButton();
