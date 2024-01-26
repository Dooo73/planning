document.addEventListener('DOMContentLoaded', async () => {
    await loadUsers();

    document.getElementById('addUserButton').addEventListener('click', function() {
        resetAddUserForm();
        document.getElementById('addUserModal').style.display = 'block';
    });

    document.getElementById('closeAddUserModal').addEventListener('click', function() {
        document.getElementById('addUserModal').style.display = 'none';
    });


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
                await loadUsers();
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
    
        // Fermer la modale de succès avec l'icône de fermeture
document.getElementById('closeSuccessModalIcon').addEventListener('click', function() {
    document.getElementById('successModal').style.display = 'none';
});

// Fermer la modale de succès avec le bouton "Fermer"
document.getElementById('closeSuccessModalButton').addEventListener('click', function() {
    document.getElementById('successModal').style.display = 'none';
});

    

// Gestionnaire pour annuler la suppression d'un utilisateur
document.getElementById('cancelDeleteButton').addEventListener('click', function() {
    document.getElementById('deleteConfirmationModal').style.display = 'none';
});

    document.getElementById('addUserForm').addEventListener('submit', async function(e) {
        e.preventDefault();

        const username = document.getElementById('newUsername').value.trim();
        const password = document.getElementById('newPassword').value;
        const passwordConfirm = document.getElementById('newPasswordConfirm').value;
        const role = document.getElementById('newRole').value;
        const firstName = document.getElementById('newFirstname').value.trim();
        const lastName = document.getElementById('newLastname').value.trim();
        const phoneNumber = document.getElementById('newPhoneNumber').value.trim();
        const position = document.getElementById('newPosition').value;
        const errorMessage = document.getElementById('errorMessage');


        if (!validateInput(username) || !validateInput(firstName) || !validateInput(lastName)) {
            errorMessage.textContent = "Les champs ne doivent contenir que des lettres, des chiffres, des tirets et des espaces.";
            errorMessage.style.display = 'block';
            return;
        } else {
            errorMessage.style.display = 'none';
        }
        


        if (password !== passwordConfirm) {
            errorMessage.textContent = "Les mots de passe ne correspondent pas.";
            errorMessage.style.display = 'block';
            return;
        } else {
            errorMessage.style.display = 'none';
        }

        const token = localStorage.getItem('token');
        try {
            const response = await fetch('http://localhost:3000/api/users', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ username, password, role, firstName, lastName, position, phoneNumber })
            });
            if (response.ok) {
                await loadUsers();
                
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






async function loadUsers() {
    const token = localStorage.getItem('token');
    const response = await fetch('http://localhost:3000/api/users', {
        method: 'GET',
        headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
        },
    });

    if (response.ok) {
        const users = await response.json();
        const usersList = document.getElementById('usersList');
        usersList.innerHTML = users.map(user => `
            <div class="user-item">
                <span>${user.firstName} ${user.lastName} - ${user.role} - ${user.username}</span>
                <div class="user-actions">
                    <button class="button-voir" onclick="viewUser(${user.id})">Voir</button>
                    <button class="button-modifier" onclick="editUser(${user.id})">Modifier</button>
                    <button class="button-supprimer" onclick="deleteUser(${user.id}, '${user.firstName} ${user.lastName}')">Supprimer</button>
                </div>
            </div>
        `).join('');
    } else {
        console.error('Erreur lors du chargement des utilisateurs');
    }
}

function viewUser(userId) {
    console.log('Voir les détails de l\'utilisateur', userId);
    // Ajouter ici la logique pour afficher les détails de l'utilisateur
}

function editUser(userId) {
    console.log('Modifier l\'utilisateur', userId);
    // Ajouter ici la logique pour modifier les informations de l'utilisateur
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
    document.getElementById('newRole').value = 'SUPERVISEUR';
    document.getElementById('newFirstname').value = '';
    document.getElementById('newLastname').value = '';
    document.getElementById('newPosition').value = '';
    document.getElementById('newPhoneNumber').value = '';
    document.getElementById('errorMessage').textContent = '';
    document.getElementById('errorMessage').style.display = 'none';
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

// Fonction pour vérifier et afficher la liste déroulante appropriée
function checkPosition(value) {
    var subPositionResponsable = document.getElementById('subPositionResponsable');
    var subPositionDirecteur = document.getElementById('subPositionDirecteur');
    var subPositionAgent = document.getElementById('subPositionAgent');
    var subPositionAssistant = document.getElementById('subPositionAssistant');

    // Cache toutes les sous-listes
    subPositionResponsable.style.display = 'none';
    subPositionDirecteur.style.display = 'none';
    subPositionAgent.style.display = 'none';
    subPositionAssistant.style.display = 'none';

    // Affiche la sous-liste appropriée en fonction de la valeur sélectionnée
    if (value === 'Responsable') {
        subPositionResponsable.style.display = 'block';
    } else if (value === 'Directeur(trice)') {
        subPositionDirecteur.style.display = 'block';
    } else if (value === 'Agent(e)') {
        subPositionAgent.style.display = 'block';
    } else if (value === 'Assistant(e)') {
        subPositionAssistant.style.display = 'block';
    }
}

// Gestionnaire d'événements pour la sélection de la position principale
document.getElementById('newPosition').addEventListener('change', function() {
    checkPosition(this.value);
});

// Gestionnaire d'événements pour la sélection dans les listes de sous-positions
document.getElementById('subPositionResponsable').addEventListener('change', function() {
    updatePosition('Responsable', this);
});
document.getElementById('subPositionDirecteur').addEventListener('change', function() {
    updatePosition('Directeur(trice)', this);
});
document.getElementById('subPositionAgent').addEventListener('change', function() {
    updatePosition('Agent(e)', this);
});
document.getElementById('subPositionAssistant').addEventListener('change', function() {
    updatePosition('Assistant(e)', this);
});

// Fonction pour mettre à jour la position principale et masquer la sous-liste
function updatePosition(mainPosition, subPositionElement) {
    var newPosition = document.getElementById('newPosition');
    newPosition.value = mainPosition + ' ' + subPositionElement.value; // Ajoute la sélection à la valeur actuelle
    subPositionElement.style.display = 'none'; // Masque la liste déroulante
}
