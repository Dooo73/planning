//userController.js
const { Op } = require('sequelize');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
const { UserModel } = require('../models/sequelizeModels');

const saltRounds = 10;


// Fonction pour la connexion d'un utilisateur
const loginUser = async (req, res) => {
    try {
        const { username, password } = req.body;
        // Trouver l'utilisateur par username
        const foundUser = await UserModel.findOne({ where: { username } });
        if (!foundUser) {
            return res.status(401).json({ message: "Utilisateur non trouvé" });
        }

        // Comparer le mot de passe haché
        const match = await bcrypt.compare(password, foundUser.password);
        if (!match) {
            return res.status(401).json({ message: "Mot de passe incorrect" });
        }

        // L'utilisateur est authentifié, créer un JWT en incluant le rôle
        const token = jwt.sign(
            { userId: foundUser.id, tenantId: foundUser.tenantId, role: foundUser.role },
            process.env.JWT_SECRET,
            { expiresIn: '1h' }
        );

        // Renvoyer le token et le rôle dans la réponse
        res.status(200).json({ message: "Connexion réussie", token, role: foundUser.role });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// affiche la liste des utilisateurs
const listUsers = async (req, res) => {
    try {
        const limit = parseInt(req.query.limit) || 10; // Nombre d'utilisateurs par page
        const page = parseInt(req.query.page) || 1;    // Numéro de la page
        const offset = (page - 1) * limit;             // Calcul de l'offset
        const tenantId = req.user.tenantId; // Assumant que tu as extrait le tenantId de l'utilisateur connecté et l'as ajouté à req.user dans un middleware d'authentification

        // Récupère les utilisateurs de la base de données avec pagination et filtrage par tenantId
        const { rows, count } = await UserModel.findAndCountAll({
            where: { tenantId: tenantId }, // Filtre pour renvoyer uniquement les utilisateurs du même tenant
            limit: limit,
            offset: offset
        });

        // Calcul du nombre total de pages
        const totalPages = Math.ceil(count / limit);

        res.status(200).json({ 
            users: rows, 
            totalUsers: count, 
            totalPages: totalPages,
            currentPage: page 
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};



const createUser = async (req, res) => {
    try {
        const { username, password, role, firstName, lastName, phoneNumber, status, position, position2, position3 } = req.body;
        // Récupérer le tenantId du superviseur à partir des informations stockées dans req.user
        const tenantId = req.user.tenantId;

        // Vérifier si l'utilisateur existe déjà
        const existingUser = await UserModel.findOne({ where: { username } });
        if (existingUser) {
            return res.status(400).json({ error: "Cet Identifiant existe déjà." });
        }

        // Hacher le mot de passe avant de le stocker dans la base de données
        const hashedPassword = await bcrypt.hash(password, saltRounds);

        // Crée un nouvel utilisateur avec le mot de passe haché et le tenantId récupéré
        const newUser = await UserModel.create({
            username,
            password: hashedPassword,
            role,
            firstName,
            lastName,
            phoneNumber,
            status: status || 'ACTIF',
            position,
            position2,
            position3,
            tenantId // Utiliser le tenantId récupéré pour associer l'utilisateur à l'entreprise du superviseur
        });

        // Envoie une réponse de succès
        res.status(201).json(newUser);
    } catch (error) {
        // Envoie une réponse d'erreur
        res.status(500).json({ error: error.message });
    }
};


// Fonction pour supprimer un utilisateur
const deleteUser = async (req, res) => {
    try {
        const userId = req.params.id;
        const user = await UserModel.findByPk(userId);
        if (!user) {
            return res.status(404).json({ message: "Utilisateur non trouvé" });
        }
        await user.destroy();
        res.status(200).json({ message: "Utilisateur supprimé avec succès" });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Fonction pour récupérer les détails d'un utilisateur
const getUser = async (req, res) => {
    try {
        const userId = req.params.id;
        console.log("getUser called with userId:", userId);
        
        const user = await UserModel.findByPk(userId);
        if (!user) {
            return res.status(404).json({ message: "Utilisateur non trouvé" });
        }

        res.status(200).json(user);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Fonction pour mettre à jour un utilisateur
const updateUser = async (req, res) => {
    try {
        const userId = req.params.id;
        const { username, role, firstName, lastName, phoneNumber, status, position, position2, position3, password } = req.body;

        // Trouver l'utilisateur par son ID
        const userToUpdate = await UserModel.findByPk(userId);
        if (!userToUpdate) {
            return res.status(404).json({ message: "Utilisateur non trouvé" });
        }

        // Vérifier si l'identifiant est utilisé par un autre utilisateur
        const existingUser = await UserModel.findOne({ 
            where: { 
                username: username,
                id: { [Op.ne]: userId } // Exclut l'utilisateur actuel de la vérification
            } 
        });

        if (existingUser) {
            return res.status(400).json({ error: "Cet Identifiant existe déjà." });
        }

        // Mettre à jour les informations de l'utilisateur
        userToUpdate.username = username;
        userToUpdate.role = role;
        userToUpdate.firstName = firstName;
        userToUpdate.lastName = lastName;
        userToUpdate.phoneNumber = phoneNumber;
        userToUpdate.status = status;
        userToUpdate.position = position;
        userToUpdate.position2 = position2;
        userToUpdate.position3 = position3;

        // Vérifier et hacher le nouveau mot de passe, si fourni
        if (password && password.trim() !== '') {
            const hashedPassword = await bcrypt.hash(password, saltRounds);
            userToUpdate.password = hashedPassword;
        }

        // Enregistrer les modifications
        await userToUpdate.save();

        // Envoie une réponse de succès
        res.status(200).json({ message: "Utilisateur mis à jour avec succès", user: userToUpdate });
    } catch (error) {
        // Envoie une réponse d'erreur
        res.status(500).json({ error: error.message });
    }
};


// Fonction pour réinitialiser le mot de passe d'un utilisateur
const resetPassword = async (req, res) => {
    try {
        const { userId } = req.params;
        const { newPassword } = req.body;

        const hashedPassword = await bcrypt.hash(newPassword, saltRounds);

        const user = await UserModel.findByPk(userId);
        if (!user) {
            return res.status(404).json({ message: "Utilisateur non trouvé" });
        }

        user.password = hashedPassword;
        await user.save();

        res.status(200).json({ message: "Mot de passe réinitialisé avec succès" });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

module.exports = {
    createUser,
    loginUser,
    listUsers,
    deleteUser,
    getUser,
    updateUser,
    resetPassword,
};