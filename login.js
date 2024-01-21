document.getElementById('loginForm').addEventListener('submit', async function(e) {
    e.preventDefault();
    var username = document.getElementById('username').value;
    var password = document.getElementById('password').value;
    const errorMessage = document.getElementById('errorMessage');

    try {
        const response = await fetch('http://localhost:3000/api/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ username, password })
        });

        if (response.ok) {
            const data = await response.json();
            localStorage.setItem('token', data.token);
            localStorage.setItem('tenantId', data.tenantId); // Stocke l'ID du tenant reçu du serveur
            localStorage.setItem('userRole', data.role);
            window.location.href = 'planning.html';
        } else {
            errorMessage.textContent = 'Échec de la connexion. Vérifiez votre Identifiant et mot de passe.';
        }
    } catch (error) {
        errorMessage.textContent = 'Erreur lors de la connexion au serveur.';
    }
});
