let formMode = 'create'; // Par défaut en mode création
let currentPage = 1;
let itemsPerPage = 10;
let totalUsers; // Le nombre total d'utilisateurs dans la base de données
let totalPages; // Le nombre total de pages
let users = []; // Liste des utilisateurs chargée
let sortDirection = 'asc'; // Direction du tri
let currentSortField = ''; // Champ actuel de tri

document.addEventListener('DOMContentLoaded', async () => {
    await loadAllUsers();

    // Ajouter des écouteurs d'événements pour chaque champ du formulaire, active le bouton modifier l'utilisateur
    document.querySelectorAll('#addUserForm input, #addUserForm select').forEach(element => {
        element.addEventListener('change', () => {
            // Si on est en mode édition, active le bouton "Enregistrer les modifications"
            if (isEditingUser) {
                document.getElementById('saveChangesButton').disabled = false;
            }
        });
        element.addEventListener('input', () => {
            // Même chose pour l'événement 'input'
            if (isEditingUser) {
                document.getElementById('saveChangesButton').disabled = false;
            }
        });
    });

    // Initialisation des éléments de sous-position
    var subPositionResponsable = document.getElementById('subPositionResponsable');
    var subPositionDirecteur = document.getElementById('subPositionDirecteur');
    var subPositionAgent = document.getElementById('subPositionAgent');
    var subPositionAssistant = document.getElementById('subPositionAssistant');

    const genderOptionsMap = {
        'Agent(e)': { masculine: 'Agent', feminine: 'Agente' },
        'Assistant(e)': { masculine: 'Assistant', feminine: 'Assistante' },
        'Chauffeur(euse)': { masculine: 'Chauffeur', feminine: 'Chauffeuse' },
        'Chauffeur(euse) porteur(se)': { masculine: 'Chauffeur porteur', feminine: 'Chauffeuse porteuse' },
        'Conducteur(trice) de four': { masculine: 'Conducteur de four', feminine: 'Conductrice de four' },
        'Conseiller(ère) funéraire': { masculine: 'Conseiller funéraire', feminine: 'Conseillère funéraire' },
        'Directeur(trice)': { masculine: 'Directeur', feminine: 'Directrice' },
        'Graveur(euse)': { masculine: 'Graveur', feminine: 'Graveuse' },
        'Maître(sse) de cérémonie': { masculine: 'Maître de cérémonie', feminine: 'Maîtresse de cérémonie' },
        'Marbrier(ère)': { masculine: 'Marbrier', feminine: 'Marbrière' },
        'Planificateur(trice)': { masculine: 'Planificateur', feminine: 'Planificatrice' },
        'Thanatopracteur(trice)': { masculine: 'Thanatopracteur', feminine: 'Thanatopractrice' }
    };
    


    const inclusivePositions = [
        'Agent(e)', 'Assistant(e)', 'Chauffeur(euse)', 'Chauffeur(euse) porteur(se)',
        'Conducteur(trice) de four', 'Conseiller(ère) funéraire', 'Directeur(trice)',
        'Graveur(euse)', 'Maître(sse) de cérémonie', 'Marbrier(ère)',
        'Planificateur(trice)', 'Thanatopracteur(trice)'
    ];

        // Fonction pour vérifier si un poste contient de l'écriture inclusive
        function hasInclusiveWriting(position) {
            return inclusivePositions.some(inclusivePosition => position.includes(inclusivePosition));
        }

        // Fonction pour extraire le terme inclusif de la position
        function extractInclusiveTerm(position) {
            for (const inclusivePosition of inclusivePositions) {
                if (position.includes(inclusivePosition)) {
                    return inclusivePosition;
                }
            }
            return null;
        }



    // Fonction pour afficher la fenêtre modale d'écriture inclusive
        function showInclusiveWritingModal(position) {
            return new Promise((resolve, reject) => {

                    // Attache le gestionnaire d'événements au bouton "Ignorer"
                    const ignoreButton = document.getElementById('ignoreInclusiveWriting');
                    ignoreButton.onclick = () => {
                        document.getElementById('inclusiveWritingModal').style.display = 'none';
                        resolve(); // Résout la promesse sans apporter de modification
                    };



                      // Récupérer le prénom et le nom de l'utilisateur
                        const firstName = document.getElementById('newFirstname').value.trim();
                        const lastName = document.getElementById('newLastname').value.trim();

                        // Construire le message avec prénom et nom en gras
                        const message = `Choisir un genre pour le poste de <strong>${firstName} ${lastName}</strong>`;

                        // Mettre à jour le message dans la fenêtre modale
                        const userMessageElement = document.getElementById('userMessage');
                        if (!userMessageElement) {
                            console.error('Élément userMessage introuvable');
                            reject('Élément userMessage introuvable');
                            return;
                        }
                        userMessageElement.innerHTML = message;



                    // Extraire le terme inclusif de la position
                const inclusiveTerm = extractInclusiveTerm(position);
                if (!inclusiveTerm) return reject('Aucun terme inclusif trouvé');
        
                const genderOptions = genderOptionsMap[inclusiveTerm];
                if (!genderOptions) return reject('Aucune option de genre trouvée');
        
                // Récupère l'élément où insérer les options
                const positionOptions = document.getElementById('positionOptions');
                positionOptions.innerHTML = ''; // Efface les options précédentes
        
                // Crée les boutons pour les versions masculine et féminine
                const masculineOption = document.createElement('button');
                masculineOption.textContent = genderOptions.masculine;
                masculineOption.classList.add('masculine-button'); //
                masculineOption.addEventListener('click', () => {
                    chooseGender(inclusiveTerm, genderOptions.masculine);
                    resolve();
                });
        
                const feminineOption = document.createElement('button');
                feminineOption.textContent = genderOptions.feminine;
                feminineOption.classList.add('feminine-button');
                feminineOption.addEventListener('click', () => {
                    chooseGender(inclusiveTerm, genderOptions.feminine);
                    resolve();
                });
        
                positionOptions.appendChild(masculineOption);
                positionOptions.appendChild(feminineOption);
        
                document.getElementById('inclusiveWritingModal').style.display = 'block';
            });
        }
        
        // Fonction pour choisir le genre et mettre à jour le champ de position
            function chooseGender(originalPosition, newPositionValue) {
                ['newPosition', 'newPosition2', 'newPosition3'].forEach(function(positionId) {
                    let positionField = document.getElementById(positionId);
                    if (positionField.value.includes(originalPosition)) {
                        positionField.value = positionField.value.replace(originalPosition, newPositionValue);
                    }
                });
            
                document.getElementById('inclusiveWritingModal').style.display = 'none';
            }
            






        // fonction pour valider le formulaire
        function validateUserForm() {
            const username = document.getElementById('newUsername').value.trim();
            const password = document.getElementById('newPassword').value;
            const passwordConfirm = document.getElementById('newPasswordConfirm').value;
            const role = document.getElementById('newRole').value;
            const firstName = document.getElementById('newFirstname').value.trim();
            const lastName = document.getElementById('newLastname').value.trim();
            const phoneNumber = document.getElementById('newPhoneNumber').value.trim();
            const position = document.getElementById('newPosition').value;
            const position2 = document.getElementById('newPosition2').value;
            const position3 = document.getElementById('newPosition3').value;

            const errorMessage = document.getElementById('errorMessage');

            if (!validateInput(username) || !validateInput(firstName) || !validateInput(lastName)) {
                errorMessage.textContent = "Les champs ne doivent contenir que des lettres, des chiffres, des tirets et des espaces.";
                errorMessage.style.display = 'block';
                return false;
            }

            if (password !== passwordConfirm) {
                errorMessage.textContent = "Les mots de passe ne correspondent pas.";
                errorMessage.style.display = 'block';
                return false;
            }

            return true;
        }




        // fonction pour soumettre le formulaire
        async function submitUserForm() {
            const username = document.getElementById('newUsername').value.trim();
            const password = document.getElementById('newPassword').value;
            const passwordConfirm = document.getElementById('newPasswordConfirm').value;
            const role = document.getElementById('newRole').value;
            const firstName = document.getElementById('newFirstname').value.trim();
            const lastName = document.getElementById('newLastname').value.trim();
            const phoneNumber = document.getElementById('newPhoneNumber').value.trim();
            const position = document.getElementById('newPosition').value;
            const position2 = document.getElementById('newPosition2').value;
            const position3 = document.getElementById('newPosition3').value;
            const errorMessage = document.getElementById('errorMessage');

            const token = localStorage.getItem('token');
            try {
                const response = await fetch('http://localhost:3000/api/users', {
                    method: 'POST',
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({ username, password, role, firstName, lastName, position, phoneNumber, position2, position3 })
                });

                if (response.ok) {
                    await loadAllUsers();
                    document.getElementById('addUserModal').style.display = 'none';
                    showConfirmationModal();
                } else {
                    const errorResponse = await response.json();
                    errorMessage.textContent = errorResponse.error || 'Une erreur s\'est produite';
                    errorMessage.style.display = 'block';
                }
            } catch (error) {
                console.error('Erreur lors de l\'ajout de l\'utilisateur:', error);
                errorMessage.textContent = 'Une erreur s\'est produite lors de la connexion au serveur.';
                errorMessage.style.display = 'block';
            }
        }


   

     // Gestionnaire pour confirmer la suppression d'un utilisateur
     document.getElementById('confirmDeleteButton').addEventListener('click', async function() {
        const userId = document.getElementById('deleteConfirmationModal').getAttribute('data-user-id');
        if (!userId) return;
    
        const token = localStorage.getItem('token');
        try {
            const response = await fetch(`http://localhost:3000/api/users/${userId}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${token}` }
            });
    
            if (response.ok) {
                document.getElementById('successMessage').textContent = 'Utilisateur supprimé avec succès.';
                document.getElementById('successModal').style.display = 'block';
                await loadAllUsers();
            } else {
                const errorResponse = await response.json();
                // Gérer l'affichage des messages d'erreur ici
            }
        } catch (error) {
            console.error('Erreur lors de la suppression de l\'utilisateur:', error);
            // Gérer l'affichage des messages d'erreur ici
        }
        document.getElementById('deleteConfirmationModal').style.display = 'none';
    });
    




    document.getElementById('addUserForm').addEventListener('submit', async function(e) {
        e.preventDefault();
    
        const positions = [
            document.getElementById('newPosition').value, 
            document.getElementById('newPosition2').value, 
            document.getElementById('newPosition3').value
        ];
    
        for (const position of positions) {
            if (hasInclusiveWriting(position)) {
                try {
                    await showInclusiveWritingModal(position);
                } catch (error) {
                    console.error('Error in inclusive writing modal:', error);
                    return; // Arrêter le traitement si une erreur se produit
                }
            }
        }
    
        // Vérifications spécifiques pour les mots de passe en mode édition
        if (formMode === 'update' && document.getElementById('newPassword').style.display !== 'none') {
            const password = document.getElementById('newPassword').value;
            const passwordConfirm = document.getElementById('newPasswordConfirm').value;
            const errorMessage = document.getElementById('errorMessage');
    
            if (password === '' || passwordConfirm === '') {
                errorMessage.textContent = "Veuillez remplir les champs de mot de passe.";
                errorMessage.style.display = 'block';
                return;
            }
    
            if (password !== passwordConfirm) {
                errorMessage.textContent = "Les mots de passe ne correspondent pas.";
                errorMessage.style.display = 'block';
                return;
            }
        }
    
        if (validateUserForm()) {
            if (formMode === 'update') {
                await updateUserForm(); // Appel pour la mise à jour
            } else {
                await submitUserForm(); // Appel pour la création
            }
        }
    });
    
    


    document.querySelector('.close').addEventListener('click', function() {
        
        document.getElementById('addUserModal').style.display = 'none';
    });

    document.getElementById('finishButton').addEventListener('click', function() {
        document.getElementById('confirmationModal').style.display = 'none';
    });

    document.getElementById('addAnotherUserButton').addEventListener('click', function() {
        document.getElementById('confirmationModal').style.display = 'none';
        resetAddUserForm();
        document.getElementById('addUserModal').style.display = 'block';
    });

    const closeButtonConfirmation = document.querySelector('.close-confirmation');
    if (closeButtonConfirmation) {
        closeButtonConfirmation.addEventListener('click', function() {
            document.getElementById('confirmationModal').style.display = 'none';
        });
    } else {
        console.error('Le bouton de fermeture de la fenêtre de confirmation est introuvable.');
    }
});


// Fonction pour charger tous les utilisateurs depuis le serveur
async function loadAllUsers() {
    const token = localStorage.getItem('token');
    const tenantId = localStorage.getItem('tenantId');
        const url = `http://localhost:3000/api/users?all=true&tenantId=${tenantId}`;


    const response = await fetch(url, {
        method: 'GET',
        headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
        },
    });

    if (response.ok) {
        const responseData = await response.json();
        users = responseData.users; // Mise à jour de la liste globale des utilisateurs avec tous les utilisateurs chargés
        totalUsers = responseData.totalUsers;
        totalPages = Math.ceil(totalUsers / itemsPerPage);
        currentPage = 1; // Reset à la première page
        updateTableDisplay();// Mise à jour initiale de l'affichage
        updatePaginationDisplay(); 
    } else {
        console.error('Erreur lors du chargement des utilisateurs');
    }
}

// Fonction pour trier les utilisateurs et mettre à jour l'affichage
function sortTable(field) {
    if (currentSortField === field) {
        sortDirection = sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
        sortDirection = 'asc';
    }
    currentSortField = field;

    users.sort((a, b) => {
        let valueA, valueB;

        // Si le tri est basé sur "fullName", utilise seulement "lastName" pour le tri
        if (field === 'fullName') {
            valueA = a.lastName.toLowerCase();
            valueB = b.lastName.toLowerCase();
        } else {
            valueA = a[field].toLowerCase();
            valueB = b[field].toLowerCase();
        }

        return sortDirection === 'asc' ? (valueA > valueB ? 1 : -1) : (valueA < valueB ? 1 : -1);
    });

    updateTableDisplay(); // Mise à jour de l'affichage après le tri
    updateSortIcons(field, sortDirection); // Mise à jour des icônes de tri
}


// Mise à jour de l'affichage du tableau avec les utilisateurs triés
function updateTableDisplay(displayedUsers = users) {
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = Math.min(startIndex + itemsPerPage, displayedUsers.length); // Assure-toi de ne pas dépasser la longueur de la liste
    const usersToDisplay = displayedUsers.slice(startIndex, endIndex); // Sélectionne les utilisateurs pour la page actuelle à partir des utilisateurs filtrés

    let tableHTML = `<table class="users-table">
    <tr>
        <th class="username"><span class="sortable-header" data-sort="username" onclick="sortTable('username')">Identifiant <i class="fas fa-sort"></i></span></th>
        <th class="fullName"><span class="sortable-header" data-sort="fullName" onclick="sortTable('fullName')">Nom complet <i class="fas fa-sort"></i></span></th>
        <th class="role"><span class="sortable-header" data-sort="role" onclick="sortTable('role')">Niveau d'accès <i class="fas fa-sort"></i></span></th>
        <th class="status"><span class="sortable-header" data-sort="status" onclick="sortTable('status')">Statut <i class="fas fa-sort"></i></span></th>
        <th class="actions">Actions</th>
    </tr>`;

    // Génère les lignes du tableau pour les utilisateurs à afficher
    usersToDisplay.forEach(user => {
        tableHTML += `<tr>
                        <td>${user.username}</td>
                        <td>${user.lastName} ${user.firstName}</td>
                        <td>${user.role}</td>
                        <td class="user-status ${user.status === 'ACTIF' ? 'status-actif' : 'status-inactif'}">${user.status}</td>
                        <td>
                            <button class="button-voir" onclick="viewUser(${user.id})">Voir</button>
                            <button class="button-modifier" onclick="editUser(${user.id})">Modifier</button>
                            <button class="button-supprimer" onclick="deleteUser(${user.id}, '${user.firstName} ${user.lastName}')">Supprimer</button>
                        </td>
                    </tr>`;
    });

    tableHTML += `</table>`;
    const usersList = document.getElementById('usersList');
    usersList.innerHTML = tableHTML;

    // Mettre à jour le nombre total de pages et l'affichage de la pagination si nécessaire
    totalPages = Math.ceil(displayedUsers.length / itemsPerPage);
    updatePaginationDisplay(); // Assure-toi que cette fonction ajuste l'affichage de la pagination en fonction de totalPages
}


// Mise à jour des icônes de tri en fonction du champ et de la direction du tri
function updateSortIcons(sortedField, direction) {
    // Supprime les classes des icônes précédentes
    document.querySelectorAll('.sortable-header i').forEach(icon => {
        icon.classList.remove('fa-sort-up', 'fa-sort-down');
    });

    // Trouve l'élément span correspondant au champ actuellement trié
    const currentSortSpan = document.querySelector(`.sortable-header[data-sort="${sortedField}"]`);

    if (currentSortSpan) {
        const icon = currentSortSpan.querySelector('i');
        if (icon) {
            // Ajoute la classe appropriée à l'icône pour indiquer la direction du tri
            const className = direction === 'asc' ? 'fa-sort-down' : 'fa-sort-up';
            icon.classList.add(className);
        }
    }
}



document.querySelectorAll('.fas.fa-sort').forEach(icon => {
    icon.classList.remove('fa-sort-up', 'fa-sort-down');
    if (icon.parentElement.getAttribute('data-sort') === field) {
        icon.classList.add(sortDirection === 'asc' ? 'fa-sort-up' : 'fa-sort-down');
    }
});


function updatePaginationDisplay() {
    // Met à jour l'affichage des informations de pagination
    document.getElementById('paginationNumbers').textContent = `Page ${currentPage} / ${totalPages}`;

        // Masque le bouton "Précédent" si c'est la première page
        document.getElementById('prevPage').style.visibility  = currentPage === 1 ? 'hidden' : 'visible';
        document.getElementById('firstPage').style.visibility  = currentPage === 1 ? 'hidden' : 'visible';

        // Masque le bouton "Suivant" si c'est la dernière page
        document.getElementById('nextPage').style.visibility  = currentPage === totalPages ? 'hidden' : 'visible';
        document.getElementById('lastPage').style.visibility  = currentPage === totalPages ? 'hidden' : 'visible';

}





function viewUser(userId) {
    console.log('Voir les détails de l\'utilisateur', userId);
    // Ajouter ici la logique pour afficher les détails de l'utilisateur
}







async function deleteUser(userId, username) {
    // Prépare et affiche la modale de confirmation
    document.getElementById('deleteConfirmationMessage').innerHTML = `Etes-vous sûrs de vouloir supprimer définitivement l'utilisateur <strong>${username}</strong> ?<br><br>Cette action est irréversible et l'utilisateur ne pourra plus se connecter.`;
    document.getElementById('deleteConfirmationModal').setAttribute('data-user-id', userId);
    document.getElementById('deleteConfirmationModal').style.display = 'block';
}




function validateInput(input) {
    const regex = /^[a-zA-Z0-9- ]+$/;  // Autorise lettres, chiffres, tirets et espaces
    return regex.test(input);
}





function resetAddUserForm() {
    document.getElementById('newUsername').value = '';
    document.getElementById('newPassword').value = '';
    document.getElementById('newPasswordConfirm').value = '';
    document.getElementById('newRole').value = 'AGENT';
    document.getElementById('newFirstname').value = '';
    document.getElementById('newLastname').value = '';
    document.getElementById('newPosition').value = '';
    document.getElementById('newPhoneNumber').value = '';
    document.getElementById('errorMessage').textContent = '';
    document.getElementById('errorMessage').style.display = 'none';
    document.getElementById('newPosition2').style.display = 'none';
    document.getElementById('newPosition2').value = '';
    document.getElementById('newPosition3').style.display = 'none';
    document.getElementById('newPosition3').value = '';
    document.getElementById('subPositionResponsable').style.display = 'none';
    document.getElementById('subPositionAssistant').style.display = 'none';
    document.getElementById('subPositionAgent').style.display = 'none';
    document.getElementById('subPositionDirecteur').style.display = 'none';


        // Masquer les boutons radio pour le statut
        document.getElementById('userStatusContainer').style.display = 'none';

        document.getElementById('createUserButton').style.display = 'block';
        document.getElementById('saveChangesButton').style.display = 'none';
       
        
        // Masquer les labels supplémentaires
        if (document.getElementById('labelPosition2')) {
            document.getElementById('labelPosition2').style.display = 'none';
        }
        if (document.getElementById('labelPosition3')) {
            document.getElementById('labelPosition3').style.display = 'none';
        }

    nextPositionNumber = 2;

    // Réafficher le bouton pour ajouter un poste supplémentaire
    document.getElementById('labelPosition1').innerText = 'Poste (Optionnel):';
    document.getElementById('addPositionButton').style.display = 'block';
    addPositionButton.style.gridRow = 7;

    // Rétablir le texte original du bouton de fermeture
    const closeButton = document.getElementById('closeAddUserModal');
    closeButton.textContent = 'Fermer';
    closeButton.style.width = ''; // Réinitialise à la valeur par défaut 
    closeButton.style.marginLeft = '30px';


    // Rétablir le texte original du label pour le mot de passe
    const newPasswordLabel = document.querySelector('label[for="password"]');
    newPasswordLabel.textContent = 'Mot de passe:';
    
    // Rétablir les boutons radio dans la ligne par défaut
    const userStatusContainer = document.getElementById('userStatusContainer');
    userStatusContainer.style.gridRow = '2'; // Nouvelle position
    userStatusContainer.style.gridColumn = '3'; 

    isEditingUser = false;
    document.querySelector('#addUserModal h2').textContent = 'Nouvel Utilisateur';
    document.getElementById('newPassword').style.display = 'block';
    document.querySelector('label[for="password"]').style.display = 'block'; 
    document.getElementById('newPasswordConfirm').style.display = 'block';
    document.querySelector('label[for="passwordConfirm"]').style.display = 'block'; 


}





function showConfirmationModal() {
    console.log('showConfirmationModal appelée');
    const confirmationModal = document.getElementById('confirmationModal');
    if (confirmationModal) {
        console.log('confirmationModal trouvé');
        confirmationModal.style.display = 'block';
    } else {
        console.error('Élément confirmationModal non trouvé');
    }
}
function showConfirmationModal2() {
    console.log('showConfirmationModal2 appelée');
    const confirmationModal2 = document.getElementById('confirmationModal2');
    if (confirmationModal2) {
        console.log('confirmationModal2 trouvé');
        confirmationModal2.style.display = 'block';
    } else {
        console.error('Élément confirmationModal non trouvé');
    }
}








// Fonction pour vérifier et afficher la liste déroulante appropriée
function checkPosition(value, positionId) {
    var subPositionElements = {
        'Responsable': subPositionResponsable,
        'Directeur(trice)': subPositionDirecteur,
        'Agent(e)': subPositionAgent,
        'Assistant(e)': subPositionAssistant
    };

    Object.values(subPositionElements).forEach(element => {
        element.style.display = 'none';
    });

    if (subPositionElements[value]) {
        subPositionElements[value].style.display = 'block';
        subPositionElements[value].setAttribute('data-active-position', positionId);
    }
}

// Gestionnaire d'événements pour newPosition, newPosition2, et newPosition3
['newPosition', 'newPosition2', 'newPosition3'].forEach(function(positionId) {
    document.getElementById(positionId).addEventListener('change', function() {
        checkPosition(this.value, positionId);
    });
});

// Gestionnaire d'événements pour la sélection dans les listes de sous-positions
['Responsable', 'Directeur', 'Agent', 'Assistant'].forEach(function(position) {
    document.getElementById('subPosition' + position).addEventListener('change', function() {
        var activePositionId = this.getAttribute('data-active-position'); // Récupère l'ID actif
        var mainPosition = document.getElementById(activePositionId).value; // Récupère la valeur actuelle
        var subPosition = this.value; // Récupère la sous-position sélectionnée

        // Vérifie la position principale et ajuste pour l'écriture inclusive
        switch (mainPosition) {
            case "Responsable":
                mainPositionInclusive = "Responsable";
                break;
            case "Directeur":
                mainPositionInclusive = "Directeur(trice)";
                break;
            case "Agent":
                mainPositionInclusive = "Agent(e)";
                break;
            case "Assistant":
                mainPositionInclusive = "Assistant(e)";
                break;
            default:
                mainPositionInclusive = mainPosition; // Conserve la position principale telle quelle si elle ne correspond à aucun cas
        }

        // Met à jour le champ newPosition avec l'écriture inclusive
        document.getElementById(activePositionId).value = mainPositionInclusive + ' ' + subPosition; // Met à jour le bon champ
        this.style.display = 'none'; // Masque la liste
    });
});

var nextPositionNumber = 2;
// ...

// Fonction pour gérer l'ajout de postes supplémentaires
function addAdditionalPosition() {
    var buttonAddPosition = document.getElementById('addPositionButton');
    var labelPosition1 = document.getElementById('labelPosition1'); // Assure-toi d'avoir un élément avec cet ID
    var labelPosition2 = document.getElementById('labelPosition2'); // Assure-toi d'avoir un élément avec cet ID
    var labelPosition3 = document.getElementById('labelPosition3'); // Assure-toi d'avoir un élément avec cet ID

    return function() {
        var newPositionElement = document.getElementById('newPosition' + nextPositionNumber);
        if (newPositionElement) {
            if (nextPositionNumber === 2) {
                labelPosition1.textContent = 'Poste 1';
                labelPosition2.style.display = 'block';
                buttonAddPosition.style.gridRow = 8;
            } else if (nextPositionNumber === 3) {
                labelPosition3.style.display = 'block';
                buttonAddPosition.style.gridRow = 9;
            }
            newPositionElement.style.display = 'block';
            nextPositionNumber++;
            if (nextPositionNumber > 3) {
                buttonAddPosition.style.display = 'none';
            }
        }
    };
}
// Fonction pour déplacer les sous-positions à la ligne appropriée
function moveSubPositionsToLine(positionId) {
    var gridRow;
    switch (positionId) {
        case 'newPosition':
            gridRow = 7;
            break;
        case 'newPosition2':
            gridRow = 8;
            break;
        case 'newPosition3':
            gridRow = 9;
            break;
        default:
            gridRow = 7;
            break;
    }

    [subPositionResponsable, subPositionDirecteur, subPositionAgent, subPositionAssistant].forEach(function(element) {
        element.style.gridRow = gridRow;
    });
}

// Gestionnaire d'événements 'focus' pour chaque champ de texte de position
['newPosition', 'newPosition2', 'newPosition3'].forEach(function(positionId) {
    document.getElementById(positionId).addEventListener('focus', function() {
        moveSubPositionsToLine(positionId);
        // Assurez-vous de vérifier et d'afficher les sous-options appropriées
        checkPosition(this.value, positionId);
    });
});




// Initialiser la fonction d'ajout de postes supplémentaires
var handleAddPosition = addAdditionalPosition();
let isEditingUser = false; // Variable d'état pour suivre le mode de la fenêtre modale
let currentUserEditingId = null; // Variable globale pour stocker l'ID de l'utilisateur





async function editUser(userId) {
    console.log('Modifier l\'utilisateur', userId);
    currentUserEditingId = userId; // Stocke l'ID de l'utilisateur

    // Récupère le token JWT stocké (par exemple, dans localStorage)
    const token = localStorage.getItem('token');
    if (!token) {
        console.error('Aucun token JWT trouvé');
        // Gérer l'absence de token, par exemple, rediriger vers la page de connexion
        return;
    }

    // Récupérer les données de l'utilisateur depuis la base de données ou une API
    const response = await fetch(`http://localhost:3000/api/users/${userId}`, {
        method: 'GET',
        headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
        }
    });

    if (!response.ok) {
        console.error('Erreur lors de la récupération des données utilisateur');
        return;
    }

    const userData = await response.json();
    // Remplir le formulaire avec les données de l'utilisateur
    document.getElementById('newUsername').value = userData.username || '';
    document.getElementById('newPassword').value = ''; // Le mot de passe n'est généralement pas récupéré pour des raisons de sécurité
    document.getElementById('newPasswordConfirm').value = ''; // Idem pour la confirmation
    document.getElementById('newRole').value = userData.role || '';
    document.getElementById('newFirstname').value = userData.firstName || '';
    document.getElementById('newLastname').value = userData.lastName || '';
    document.getElementById('newPhoneNumber').value = userData.phoneNumber || '';
    document.getElementById('newPosition').value = userData.position || '';
    document.getElementById('newPosition2').value = userData.position2 || '';
    document.getElementById('newPosition3').value = userData.position3 || '';



    // Afficher les boutons radio pour le statut et sélectionner la valeur appropriée
    document.getElementById('userStatusContainer').style.display = 'flex';
    if (userData.status === 'ACTIF') {
        document.getElementById('statusActive').checked = true;
    } else if (userData.status === 'INACTIF') {
        document.getElementById('statusInactive').checked = true;
    }


    document.getElementById('saveChangesButton').disabled = true;
    document.getElementById('createUserButton').style.display = 'none';
    document.getElementById('saveChangesButton').style.display = 'block';
     // Affiche le bouton de réinitialisation du mot de passe en mode édition
    document.getElementById('resetPasswordButton').style.display = 'block';


     // Gérer les postes supplémentaires
     if (userData.position2) {
        document.getElementById('newPosition2').value = userData.position2;
        document.getElementById('newPosition2').style.display = 'block';
        document.getElementById('labelPosition2').style.display = 'block'; // Assurez-vous que cet élément existe
    }

    if (userData.position3) {
        document.getElementById('newPosition3').value = userData.position3;
        document.getElementById('newPosition3').style.display = 'block';
        document.getElementById('labelPosition3').style.display = 'block'; // Assurez-vous que cet élément existe
    }

         // Gérer l'affichage du bouton pour ajouter des postes supplémentaires
    if (document.getElementById('newPosition3').style.display === 'block') {
        // Masquer le bouton si newPosition3 est affiché
        document.getElementById('addPositionButton').style.display = 'none';
        labelPosition1.textContent = 'Poste 1';
    } else {
        // Afficher le bouton et ajuster sa position
        document.getElementById('addPositionButton').style.display = 'block';
        let buttonRow = 7; // Ligne de base pour le bouton

        if (document.getElementById('newPosition2').style.display === 'block') {
            buttonRow = 8;
            labelPosition1.textContent = 'Poste 1';
        }

        document.getElementById('addPositionButton').style.gridRow = buttonRow;
    }

     // Mettre à jour le mode de la fenêtre modale
     isEditingUser = true;
     updateModalForEditing();

     formMode = 'update'; // Change le mode pour mise à jour
     updateModalForEditing();

    // Afficher la fenêtre modale pour la modification
    document.getElementById('addUserModal').style.display = 'block';

}





function updateModalForEditing() {
    // Modifier le titre de la fenêtre modale
    document.querySelector('#addUserModal h2').textContent = 'Modifier l\'Utilisateur';

    // Masquer les champs de mot de passe
    document.getElementById('newPassword').style.display = 'none';
    document.querySelector('label[for="password"]').style.display = 'none'; // Modifié
    document.getElementById('newPasswordConfirm').style.display = 'none';
    document.querySelector('label[for="passwordConfirm"]').style.display = 'none'; // Modifié

}










async function updateUserForm() {
    if (!currentUserEditingId) {
        console.error('Aucun ID utilisateur défini pour la mise à jour');
        return;
    }

    const username = document.getElementById('newUsername').value.trim();
    const role = document.getElementById('newRole').value;
    const firstName = document.getElementById('newFirstname').value.trim();
    const lastName = document.getElementById('newLastname').value.trim();
    const phoneNumber = document.getElementById('newPhoneNumber').value.trim();
    const position = document.getElementById('newPosition').value;
    const position2 = document.getElementById('newPosition2').value;
    const position3 = document.getElementById('newPosition3').value;
    const status = document.querySelector('input[name="userStatus"]:checked').value;
    const errorMessage = document.getElementById('errorMessage');

    const token = localStorage.getItem('token');

    let newPassword = null;
    if (document.getElementById('newPassword').style.display !== 'none') {
        newPassword = document.getElementById('newPassword').value;
        const passwordConfirm = document.getElementById('newPasswordConfirm').value;
        if (!newPassword || newPassword !== passwordConfirm) {
            errorMessage.textContent = "Les mots de passe ne correspondent pas.";
            errorMessage.style.display = 'block';
            return;
        }
        // Tu peux ajouter des validations supplémentaires pour le mot de passe ici si nécessaire
    }

    // Validation des entrées pour les champs vides et les caractères spéciaux
    if (!firstName || !lastName || !username) {
        errorMessage.textContent = "Les champs requis ne peuvent pas être vides.";
        errorMessage.style.display = 'block';
        return; 
    } else if (!validateInput(firstName) || !validateInput(lastName) || !validateInput(username)) {
        errorMessage.textContent = "Les champs ne doivent contenir que des lettres, des chiffres, des tirets et des espaces.";
        errorMessage.style.display = 'block';
        return;
    }

    // Préparation des données de l'utilisateur pour la mise à jour
    let userData = {
        username, role, firstName, lastName, phoneNumber, position, position2, position3, status
    };

    // Inclure le nouveau mot de passe seulement s'il a été fourni
    if (newPassword) {
        userData.password = newPassword;
    }

    try {
        const response = await fetch(`http://localhost:3000/api/users/${currentUserEditingId}`, {
            method: 'PUT',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(userData)
        });

        const responseText = await response.text();
        try {
            const responseData = JSON.parse(responseText);
            if (response.ok) {
                await loadAllUsers();
                document.getElementById('addUserModal').style.display = 'none';
                showConfirmationModal2();
                document.getElementById('errorMessage').textContent = '';
                document.getElementById('errorMessage').style.display = 'none';
            } else {
                errorMessage.textContent = responseData.error || 'Une erreur s\'est produite';
                errorMessage.style.display = 'block';
            }
        } catch (jsonParseError) {
            console.error("Erreur lors du parsing JSON:", jsonParseError);
            errorMessage.textContent = 'Réponse non JSON du serveur. Détails : ' + responseText;
            errorMessage.style.display = 'block';
        }
    } catch (error) {
        console.error('Erreur lors de la mise à jour de l\'utilisateur:', error);
        errorMessage.textContent = 'Erreur lors de la connexion au serveur. Détails : ' + error.message;
        errorMessage.style.display = 'block';
    }
}


// fonction pour réinitialiser le formulaire en mode de création
function resetFormForCreate() {
    formMode = 'create';
    resetAddUserForm();
    // Autres réinitialisations nécessaires
    document.getElementById('createUserButton').style.display = 'block';
    document.getElementById('saveChangesButton').style.display = 'none';
     // Cache le bouton de réinitialisation du mot de passe en mode création
     document.getElementById('resetPasswordButton').style.display = 'none';

}


document.getElementById('resetPasswordButton').addEventListener('click', () => {
    // Sélectionner les éléments nécessaires
    const newPasswordField = document.getElementById('newPassword');
    const newPasswordConfirmField = document.getElementById('newPasswordConfirm');
    const newPasswordLabel = document.querySelector('label[for="password"]');
    const newPasswordConfirmLabel = document.querySelector('label[for="passwordConfirm"]');
    const resetPasswordButton = document.getElementById('resetPasswordButton');

   
    // Afficher les champs et les labels pour les nouveaux mots de passe
    newPasswordField.style.display = 'block';
    newPasswordConfirmField.style.display = 'block';
    newPasswordLabel.style.display = 'block';
    newPasswordConfirmLabel.style.display = 'block';

    // Masquer le bouton de réinitialisation du mot de passe
    resetPasswordButton.style.display = 'none';

    // Modifier le texte du label pour le nouveau mot de passe
    newPasswordLabel.textContent = 'Nouveau mot de passe:';

     // Modifier le texte du bouton de fermeture avec une balise span
    const closeButton = document.getElementById('closeAddUserModal');
    closeButton.innerHTML = 'Fermer <span class="small-text">(Annuler la réinitialisation du mot de passe)</span>';
    closeButton.style.width = 'auto';
    closeButton.style.marginLeft = '0';

    // Déplace les boutons radio dans la nouvelle ligne
    const userStatusContainer = document.getElementById('userStatusContainer');
    userStatusContainer.style.gridRow = '4'; // Nouvelle position


});




document.getElementById('addUserButton').addEventListener('click', function() {
    resetFormForCreate();
    document.getElementById('addUserModal').style.display = 'block';
});


document.getElementById('closeAddUserModal').addEventListener('click', function() {
    document.getElementById('addUserModal').style.display = 'none';
    resetAddUserForm();
});

document.querySelector('.close').addEventListener('click', function() {
        
    document.getElementById('addUserModal').style.display = 'none';
});

document.getElementById('finishButton').addEventListener('click', function() {
    document.getElementById('confirmationModal').style.display = 'none';
});
document.getElementById('finishButton2').addEventListener('click', function() {
    document.getElementById('confirmationModal2').style.display = 'none';
});


document.getElementById('addAnotherUserButton').addEventListener('click', function() {
    document.getElementById('confirmationModal').style.display = 'none';
    resetAddUserForm();
    document.getElementById('addUserModal').style.display = 'block';
});

// bouton "Ajouter un poste supplémentaire"
document.getElementById('addPositionButton').addEventListener('click', handleAddPosition);

// Bouton pour enregistrer les modifications
document.getElementById('saveChangesButton').addEventListener('click', function() {
    formMode = 'update'; // Change le mode pour mise à jour
    document.getElementById('addUserForm').dispatchEvent(new Event('submit'));
});

        // Fermer la modale de succès avec l'icône de fermeture
document.getElementById('closeSuccessModalIcon').addEventListener('click', function() {
    document.getElementById('successModal').style.display = 'none';
});

// Fermer la modale de succès avec le bouton "Fermer"
document.getElementById('closeSuccessModalButton').addEventListener('click', function() {
    document.getElementById('successModal').style.display = 'none';
});

    
// annuler la suppression d'un utilisateur
document.getElementById('cancelDeleteButton').addEventListener('click', function() {
    document.getElementById('deleteConfirmationModal').style.display = 'none';
});

async function resetPassword(userId, newPassword) {
    // ...logique pour envoyer la requête de réinitialisation...
}

document.getElementById('displayCount').addEventListener('change', function() {
    itemsPerPage = parseInt(this.value);
    totalPages = Math.ceil(totalUsers / itemsPerPage); // Recalcule le nombre total de pages
    currentPage = 1; // Réinitialise à la première page pour éviter d'être hors limites
    updateTableDisplay(); // Met à jour l'affichage avec les utilisateurs actuels
    updatePaginationDisplay(); // Met à jour l'affichage du nombre de pages
});


    document.getElementById('firstPage').addEventListener('click', firstPage);
    document.getElementById('prevPage').addEventListener('click', previousPage);
    document.getElementById('nextPage').addEventListener('click', nextPage);
    document.getElementById('lastPage').addEventListener('click', lastPage);


    function nextPage() {
        if (currentPage < totalPages) {
            currentPage++;
            updateTableDisplay(); // Met à jour l'affichage avec les utilisateurs actuels
            updatePaginationDisplay(); // Met à jour l'affichage des boutons et du numéro de page
            updateSortIcons(currentSortField, sortDirection); // Réapplique l'indication visuelle
        }
    }
    
    function previousPage() {
        if (currentPage > 1) {
            currentPage--;
            updateTableDisplay();
            updatePaginationDisplay();
            updateSortIcons(currentSortField, sortDirection); 
        }
    }
    
    function firstPage() {
        currentPage = 1;
        updateTableDisplay();
        updatePaginationDisplay();
        updateSortIcons(currentSortField, sortDirection); 
    }
    
    function lastPage() {
        currentPage = totalPages;
        updateTableDisplay();
        updatePaginationDisplay();
        updateSortIcons(currentSortField, sortDirection); 
    }


    document.getElementById('userSearch').addEventListener('input', function() {
        const searchValue = this.value.toLowerCase();
        
                            // Vérifie si le champ de recherche est vide
                    if (this.value.length > 0) {
                        document.getElementById('clearSearch').style.display = 'block';
                    } else {
                        document.getElementById('clearSearch').style.display = 'none';
                    }
               

        // Filtrer la liste complète des utilisateurs basée sur la recherche
        const filteredUsers = users.filter(user => {
            const username = user.username ? user.username.toLowerCase() : '';
            const fullName = user.lastName && user.firstName ? (user.lastName + ' ' + user.firstName).toLowerCase() : '';
            const role = user.role ? user.role.toLowerCase() : '';
    
            return username.includes(searchValue) || fullName.includes(searchValue) || role.includes(searchValue);
        });
    
        // Met à jour le nombre total d'utilisateurs filtrés et le nombre total de pages
        totalUsers = filteredUsers.length;
        totalPages = Math.ceil(totalUsers / itemsPerPage);
        currentPage = 1; // Réinitialise à la première page pour la nouvelle recherche
    
       
        updateTableDisplay(filteredUsers); 
        updatePaginationDisplay(); // Met à jour la pagination selon les nouveaux résultats
    });
    
    function clearSearch() {
        // Efface le contenu du champ de recherche
        document.getElementById('userSearch').value = '';
        
        // Masque la croix
        document.getElementById('clearSearch').style.display = 'none';
        
        // Optionnel : remet le focus sur le champ de recherche après réinitialisation
        document.getElementById('userSearch').focus();

        loadAllUsers();
    }
    
    
// Initialiser l'état de la croix au chargement de la page
document.getElementById('clearSearch').style.display = document.getElementById('userSearch').value.length > 0 ? 'block' : 'none';
    