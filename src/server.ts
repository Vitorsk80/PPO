import { db } from "./database/databaseManager";
import { listarMaterias } from "./controllers/materiaController";
import { salvarFormularioCompleto } from "./controllers/adminController";

Bun.serve({
  port: 3000,
  async fetch(req) {
    const url = new URL(req.url);

    // Servir páginas HTML principais
    if (url.pathname === "/") return new Response(Bun.file("./public/index.html"));
    if (url.pathname === "/admin") return new Response(Bun.file("./public/admin.html"));

    // Servir arquivos estáticos (CSS, JS, Imagens)
    const arquivoEstatico = Bun.file(`./public${url.pathname}`);
    if (await arquivoEstatico.exists()) {
      return new Response(arquivoEstatico);
    }

    // --- ROTAS DAS APIS ---

    // Rota para carregar o <select> de matérias
    if (url.pathname === "/api/materias" && req.method === "GET") {
      return listarMaterias(req);
    }

    // Rota para salvar o formulário do admin
    if (url.pathname === "/api/admin/salvar-formulario" && req.method === "POST") {
      return salvarFormularioCompleto(req);
    }

    return new Response("Rota não encontrada", { status: 404 });
  },
});

console.log("🚀 Servidor rodando em http://localhost:3000");