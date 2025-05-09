const db = require("../database/db");

exports.criarUsuario = async (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ error: "Usuário e senha são obrigatórios." });
  }

  const usernameLower = username.toLowerCase();

  try {
    // Verifica se já existe usuário com o mesmo e-mail
    db.get(
      "SELECT * FROM users WHERE lower(username) = ?",
      [usernameLower],
      (err, userExists) => {
        if (err) {
          console.error("Erro ao buscar usuário:", err);
          return res.status(500).json({ error: "Erro interno no servidor." });
        }

        if (userExists) {
          return res
            .status(409)
            .json({ error: "Nome de usuário já está em uso." });
        }

        db.run(
          "INSERT INTO users (username, password) VALUES (?, ?)",
          [username, password],
          function (err) {
            if (err) {
              console.error("Erro ao inserir usuário:", err);
              return res.status(500).json({ error: "Erro ao criar usuário." });
            }

            return res.status(201).json({
              mensagem: "Usuário criado com sucesso.",
              usuario: {
                id: this.lastID,
                username,
                password,
              },
            });
          }
        );
      }
    );
  } catch (err) {
    console.error("Erro ao criar usuário:", err);
    return res.status(500).json({ error: "Erro interno no servidor." });
  }
};
