import { db } from "../databaseManager";

export async function listarSimulados(req: Request): Promise<Response> {
  try {
    const simulados = db.query(`
      SELECT 
        q.id_questionario, 
        q.titulo, 
        q.dificuldade, 
        q.id_materia,
        m.nome AS nome_materia
      FROM questionario q
      JOIN materia m ON q.id_materia = m.id_materia
    `).all();

    return Response.json(simulados);
  } catch (error) {
    return Response.json({ erro: "Erro ao buscar simulados." }, { status: 500 });
  }
}