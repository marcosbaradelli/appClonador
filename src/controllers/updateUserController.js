const db = require("../database/db");
const { z } = require("zod");

exports.atualizarUsuario = async (req, res) => {
  try {
    const paramsSchema = z.object({
      id: z.coerce
        .number()
        .int()
        .positive()
        .min(1, "ID deve ser um número positivo"),
    });
    const bodySchema = z.object({
      username: z.string().optional(),
      status: z.enum(["A", "I"]).optional(),
      password: z.string().optional(),
    });

    const { id } = paramsSchema.parse(req.params);
    const { password, status, username } = bodySchema.parse(req.body);

    const fields = [];
    const values = [];

    if (username) {
      fields.push("username = ?");
      values.push(username);
    }

    if (status) {
      fields.push("status = ?");
      values.push(status);
    }

    if (password) {
      fields.push("password = ?");
      values.push(password);
    }

    values.push(id);

    const query = `UPDATE users SET ${fields.join(", ")} WHERE id = ?`;

    try {
      db.run(query, values, function (err) {
        if (err) {
          console.error("Erro ao atualizar usuário:", err);
          return res.status(500).json({ error: "Erro ao atualizar usuário." });
        }

        if (this.changes === 0) {
          return res.status(404).json({ error: "Usuário não encontrado." });
        }

        return res.json({ mensagem: "Usuário atualizado com sucesso." });
      });
    } catch (err) {
      console.error("Erro ao atualizar usuário:", err);
      return res.status(500).json({ error: "Erro interno no servidor." });
    }
  } catch (error) {
    return res
      .status(400)
      .json({ error: error.errors ? error.errors[0].message : error.message });
  }
};
