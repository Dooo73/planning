require('dotenv').config(); 


const { app, BrowserWindow } = require('electron');
const express = require('express'); // Ajoute cette ligne pour importer Express
const sequelize = require('./backend/database');
const userRoutes = require('./backend/routes/userRoutes'); // Assure-toi que le chemin est correct
const cors = require('cors');

// Créer une application Express
const expressApp = express();
expressApp.use(express.json()); // Middleware pour parser les requêtes JSON

// Configuration CORS pour autoriser toutes les origines pendant le développement
expressApp.use(cors()); // Pas besoin de spécifier une option si tu veux autoriser toutes les origines

// Utiliser les routes utilisateur
expressApp.use('/api', userRoutes);

// Démarrer le serveur Express sur le port 3000, en écoutant seulement sur localhost
const PORT = 3000;
expressApp.listen(PORT, 'localhost', () => {
  console.log(`Serveur Express écoutant sur http://localhost:${PORT}`);
});


function createWindow() {
    // Synchronise les modèles avec la base de données
    sequelize.sync().then(() => {
        console.log("Les tables ont été créées avec succès.");

        const win = new BrowserWindow({
            width: 800,
            height: 600,
            webPreferences: {
                nodeIntegration: true,
                contextIsolation: false // Important pour Electron 12 et versions ultérieures
            }
        });

        // Charger login.html
        win.loadFile('login.html');
    }).catch((error) => {
        console.error("Erreur de connexion à la base de données :", error);
    });
}

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') app.quit();
});

app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
});
