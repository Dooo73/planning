// verifyToken.js 

const jwt = require('jsonwebtoken');

// Middleware pour vérifier le token
const verifyToken = (req, res, next) => {
    console.log('Vérification du token...');
    const header = req.headers['authorization'];
    if (!header) {
        console.log('Aucun token fourni.');
        return res.status(403).send("Un token est requis pour l'authentification");
    }
    const token = header.split(' ')[1]; // Extrait le token du préfixe "Bearer"
    console.log('Token extrait:', token); // Log du token extrait

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        console.log('Token décodé :', decoded);
        req.user = decoded;
        next();
    } catch (err) {
        console.log('Erreur de vérification du token :', err.message);
        return res.status(401).send("Token invalide");
    }
};

// Middleware pour vérifier le rôle
const verifyRole = (role) => {
    return (req, res, next) => {
        verifyToken(req, res, () => {
            if (req.user.role !== role) {
                return res.status(401).send("Accès refusé, rôle insuffisant");
            }
            next();
        });
    };
};

module.exports = {
    verifyToken,
    verifyRole
};
