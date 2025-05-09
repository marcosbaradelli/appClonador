const db = require("../database/db");

exports.deleteUser = async (req, res) => {
  const { id } = req.params;

  if (!id) {
    return res.status(400).json({ error: "ID do usuário é obrigatório." });
  }

  try {
    db.run("DELETE FROM users WHERE id = ?", [id], function (err) {
      if (err) {
        console.error("Erro ao deletar usuário:", err);
        return res.status(500).json({ error: "Erro ao deletar usuário." });
      }

      if (this.changes === 0) {
        return res.status(404).json({ error: "Usuário não encontrado." });
      }

      return res.json({ mensagem: "Usuário deletado com sucesso." });
    });
  } catch (err) {
    console.error("Erro ao deletar usuário:", err);
    return res.status(500).json({ error: "Erro interno no servidor." });
  }
};
