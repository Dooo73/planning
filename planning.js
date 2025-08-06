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


// Fonction pour vérifier le rôle et afficher les boutons appropriés
function displayButtonsBasedOnUserRole() {
    const userRole = localStorage.getItem('userRole');
    
    const userManagementButton = document.getElementById('userManagementButton');
    const nouveauServiceButton = document.getElementById('nouveauServiceButton'); // Assure-toi que l'ID correspond à ton nouveau bouton

    // Affiche le bouton de gestion des utilisateurs uniquement pour les SUPERVISEURS
    if (userRole === 'SUPERVISEUR' && userManagementButton) {
        userManagementButton.style.display = 'block';
    }
    
    // Affiche le bouton pour proposer un nouveau service pour les SUPERVISEURS et CONSEILLERS
    if ((userRole === 'SUPERVISEUR' || userRole === 'CONSEILLER') && nouveauServiceButton) {
        nouveauServiceButton.style.display = 'block';
    }
}

// Appelle cette fonction au chargement de la page
displayButtonsBasedOnUserRole();
