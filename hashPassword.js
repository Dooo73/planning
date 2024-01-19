const bcrypt = require('bcrypt');

const passwordToHash = '1234'; // Remplace par le mot de passe que tu veux hacher
const saltRounds = 10;

bcrypt.hash(passwordToHash, saltRounds, function(err, hash) {
  if (err) {
    console.error(err);
  } else {
    console.log('Mot de passe haché:', hash);
  }
});
