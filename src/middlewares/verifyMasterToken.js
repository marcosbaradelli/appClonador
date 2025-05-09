// middlewares/verifyToken.js
const jwt = require("jsonwebtoken");
const SECRET = process.env.MASTER_API_TOKEN;

module.exports = (req, res, next) => {
  const token = req.headers.authorization?.split(" ")[1];

  if (!token) {
    return res.status(401).json({ error: "Token não fornecido." });
  }

  if (token !== SECRET) {
    return res.status(403).json({ error: "Token inválido." });
  }

  next();
};
