document.addEventListener('DOMContentLoaded', async () => {
    await loadUsers();

    // Gestionnaire pour ouvrir la modale
    document.getElementById('addUserButton').addEventListener('click', function() {
        document.getElementById('addUserModal').style.display = 'block';
    });

    // Gestionnaire d'événements pour la soumission du formulaire "Ajouter un utilisateur"
    document.getElementById('addUserForm').addEventListener('submit', async function(e) {
        e.preventDefault();

        const username = document.getElementById('newUsername').value.trim().toLowerCase();
        const password = document.getElementById('newPassword').value;
        const passwordConfirm = document.getElementById('newPasswordConfirm').value;
        const role = document.getElementById('newRole').value;
        const firstname = document.getElementById('newFirstname').value.trim();
        const lastname = document.getElementById('newLastname').value.trim();
        const errorMessage = document.getElementById('errorMessage');

        // Vérifie si les mots de passe correspondent
        if (password !== passwordConfirm) {
            errorMessage.textContent = "Les mots de passe ne correspondent pas.";
            errorMessage.style.display = 'block'; // Affiche le message
            return;
        } else {
            errorMessage.style.display = 'none'; // Cache le message en cas de correspondance
        }

        const token = localStorage.getItem('token');
        try {
            const response = await fetch('http://localhost:3000/api/users', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ username, password, role, firstname, lastname })
            });
            if (response.ok) {
                loadUsers(); // Recharge la liste des utilisateurs après l'ajout
                 // Réinitialise les champs du formulaire
                document.getElementById('newUsername').value = '';
                document.getElementById('newPassword').value = '';
                document.getElementById('newPasswordConfirm').value = '';
                document.getElementById('newRole').value = 'SUPERVISEUR'; // ou une autre valeur par défaut
                document.getElementById('newFirstname').value = '';
                document.getElementById('newLastname').value = '';
                
                document.getElementById('addUserModal').style.display = 'none'; // Cache la fenêtre modale
                document.getElementById('confirmationModal').style.display = 'block'; // Affiche la fenêtre de confirmation
            } else {
                // Si la réponse n'est pas OK, gère l'erreur
                const errorText = await response.text();
                console.error('Erreur lors du chargement des utilisateurs:', errorText);
                errorMessage.textContent = errorText; // Affiche le message d'erreur du serveur
                errorMessage.style.display = 'block';    
                    }
                } catch (error) {
                    console.error('Erreur lors de l\'ajout de l\'utilisateur:', error);
                }
    });

    // Gestionnaire pour fermer la modale
    document.querySelector('.close').addEventListener('click', function() {
    // Ferme la fenêtre modale
    document.getElementById('addUserModal').style.display = 'none';

    // Réinitialise les champs du formulaire
    document.getElementById('newUsername').value = '';
    document.getElementById('newPassword').value = '';
    document.getElementById('newPasswordConfirm').value = '';
    document.getElementById('newRole').value = 'SUPERVISEUR'; // Ou une autre valeur par défaut si nécessaire
    document.getElementById('newFirstname').value = '';
    document.getElementById('newLastname').value = '';
    document.getElementById('errorMessage').textContent = ''; // Réinitialise également le message d'erreur s'il y en a un
    });


// Gestionnaire pour les boutons de la fenêtre de confirmation
document.getElementById('finishButton').addEventListener('click', function() {
    document.getElementById('confirmationModal').style.display = 'none'; // Cache la fenêtre de confirmation
});

document.getElementById('addAnotherUserButton').addEventListener('click', function() {
    document.getElementById('confirmationModal').style.display = 'none'; // Cache la fenêtre de confirmation
    document.getElementById('addUserModal').style.display = 'block'; // Réaffiche la première fenêtre modale
});

// Gestionnaire pour fermer la fenêtre de confirmation
document.querySelector('.close-confirmation').addEventListener('click', function() {
    document.getElementById('confirmationModal').style.display = 'none';
});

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
        console.log("Utilisateurs reçus:", users);
        const usersList = document.getElementById('usersList');
        usersList.innerHTML = users.map(user => `
            <div class="user-item">
                <span>${user.firstName} ${user.lastName} - ${user.role}</span>
                <div class="user-actions">
                    <button class="button-voir">Voir</button>
                    <button class="button-modifier">Modifier</button>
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
    // Ici tu ouvres une fenêtre modale ou une nouvelle page avec les détails de l'utilisateur
}

function editUser(userId) {
    console.log('Modifier l\'utilisateur', userId);
    // Ici tu ouvres une fenêtre modale ou un formulaire pour éditer les informations de l'utilisateur
}

async function deleteUser(userId, username) {
    const confirmation = confirm(`Etes-vous sûrs de vouloir supprimer définitivement l'utilisateur ${username} ? Cette action est irréversible et l'utilisateur ne pourra plus se connecter.`);
    if (confirmation) {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`http://localhost:3000/api/users/${userId}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (response.ok) {
                alert('Utilisateur supprimé avec succès.');
                loadUsers(); // Recharge la liste des utilisateurs après la suppression
            } else {
                // Gérer les erreurs du serveur ici
                alert('Erreur lors de la suppression de l\'utilisateur.');
            }
        } catch (error) {
            console.error('Erreur lors de la suppression de l\'utilisateur:', error);
            alert('Une erreur s\'est produite lors de la suppression.');
        }
    }
}

