const jwt = require("jsonwebtoken");
const db = require("../database/db");

const SECRET = process.env.JWT_SECRET || "segredo-super-seguro";

exports.login = async (req, res) => {
  if (!req.body?.username || !req.body?.password) {
    return res.status(400).json({ error: "Usuário e senha são obrigatórios." });
  }

  const { username, password } = req.body;
  const usernameLower = username.toLowerCase();

  try {
    db.get(
      "SELECT * FROM users WHERE lower(username) = ?",
      [username],
      (err, user) => {
        if (err) {
          console.error("Erro ao buscar usuário:", err);
          return res.status(500).json({ error: "Erro interno no servidor." });
        }

        if (user?.status === "I") {
          return res.status(401).json({
            error: "Usuário inativo. Entre em contato com o administrador.",
          });
        }

        if (!user || user.password !== password) {
          return res.status(401).json({ error: "Credenciais inválidas." });
        }

        delete user.password;

        const token = jwt.sign({ ...user }, SECRET, { expiresIn: "365d" });

        return res.json({
          mensagem: "Login realizado com sucesso.",
          token,
          user,
        });
      }
    );
  } catch (err) {
    console.error("Erro no login:", err);
    return res.status(500).json({ error: "Erro interno no servidor." });
  }
};
