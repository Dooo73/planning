const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
const { user } = require('../models/sequelizeModels');

const saltRounds = 10;

// Fonction pour la connexion d'un utilisateur
const loginUser = async (req, res) => {
    try {
        const { username, password } = req.body;
        // Trouver l'utilisateur par username
        const foundUser = await user.findOne({ where: { username } });
        if (!foundUser) {
            return res.status(401).json({ message: "Utilisateur non trouvé" });
        }

        // Comparer le mot de passe haché
        const match = await bcrypt.compare(password, foundUser.password);
        if (!match) {
            return res.status(401).json({ message: "Mot de passe incorrect" });
        }

        // L'utilisateur est authentifié, créer un JWT
        const token = jwt.sign(
            { userId: foundUser.id, tenantId: foundUser.tenantId },
            process.env.JWT_SECRET,
            { expiresIn: '1h' }
        );

        // Renvoyer le token dans la réponse
        res.status(200).json({ message: "Connexion réussie", token });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};


// Fonction pour créer un nouvel utilisateur
const createUser = async (req, res) => {
    try {
        const { username, password, role, firstName, lastName, phoneNumber, status, position } = req.body;

        // Hache le mot de passe avant de le stocker dans la base de données
        const hashedPassword = await bcrypt.hash(password, saltRounds);

        // Crée un nouvel utilisateur avec le mot de passe haché
        const newUser = await user.create({
            username,
            password: hashedPassword,
            role,
            firstName,
            lastName,
            phoneNumber,
            status,
            position
        });

        // Envoie une réponse de succès
        res.status(201).json(newUser);
    } catch (error) {
        // Envoie une réponse d'erreur
        res.status(500).json({ error: error.message });
    }
};

module.exports = {
    createUser,
    loginUser
};