import { db } from './databaseManager';

async function rodarSeed() {
  console.log('⚡ semeando o banco de dados com matérias e simulados...');

  // 1. Inserir Usuários de Teste (para o Ranking)
  const senhaPadrao = await Bun.password.hash('123456', { algorithm: 'bcrypt', cost: 10 });

  const stmtUsuario = db.prepare(`
    INSERT INTO usuario (nome, email, senha, tipo_usuario, xp, nivel, streak)
    VALUES ($nome, $email, $senha, $tipo_usuario, $xp, $nivel, $streak)
    ON CONFLICT(email) DO NOTHING;
  `);

  stmtUsuario.run({ $nome: 'Professor Admin', $email: 'admin@enem.com', $senha: senhaPadrao, $tipo_usuario: 'admin', $xp: 2500, $nivel: 10, $streak: 15 });
  stmtUsuario.run({ $nome: 'Dev Teste', $email: 'dev@enem.com', $senha: senhaPadrao, $tipo_usuario: 'usuario', $xp: 1400, $nivel: 6, $streak: 5 });
  stmtUsuario.run({ $nome: 'Ana Clara', $email: 'ana@enem.com', $senha: senhaPadrao, $tipo_usuario: 'usuario', $xp: 950, $nivel: 4, $streak: 3 });

  // 2. Inserir Matérias
const materias = [
  // Linguagens (ID 1)
  { nome: 'Português', area: 'Linguagens e Códigos' },
  
  // Humanas (IDs 2, 3, 4, 5)
  { nome: 'História', area: 'Ciências Humanas' },
  { nome: 'Geografia', area: 'Ciências Humanas' },
  { nome: 'Filosofia', area: 'Ciências Humanas' },
  { nome: 'Sociologia', area: 'Ciências Humanas' },

  // Natureza (IDs 6, 7, 8)
  { nome: 'Biologia', area: 'Ciências da Natureza' },
  { nome: 'Física', area: 'Ciências da Natureza' },
  { nome: 'Química', area: 'Ciências da Natureza' },

  // Matemática (ID 9)
  { nome: 'Matemática', area: 'Matemática e suas Tecnologias' }
];

  const stmtMateria = db.prepare(`
    INSERT INTO materia (nome, area_conhecimento) VALUES ($nome, $area)
    ON CONFLICT(nome) DO NOTHING;
  `);

  for (const m of materias) {
    stmtMateria.run({ $nome: m.nome, $area: m.area });
  }

  // Função auxiliar para pegar ID da matéria pelo nome
  const getMateriaId = (nome: string) => {
    const res = db.query("SELECT id_materia FROM materia WHERE nome = ?").get(nome) as any;
    return res.id_materia;
  };

  // 3. Estrutura de Simulados e Questões por Matéria
  const dadosSimulados = [
    // --- MATEMÁTICA ---
    {
      materia: 'Matemática',
      titulo: 'Simulado de Geometria e Porcentagem',
      dificuldade: 'Fácil',
      questoes: [
        {
          enunciado: 'Um produto custava R$ 200,00 e recebeu um desconto de 20%. Qual é o novo preço?',
          alternativas: [
            { letra: 'A', descricao: 'R$ 150,00', correta: 0 },
            { letra: 'B', descricao: 'R$ 160,00', correta: 1 },
            { letra: 'C', descricao: 'R$ 170,00', correta: 0 },
            { letra: 'D', descricao: 'R$ 180,00', correta: 0 }
          ]
        }
      ]
    },
    // --- PORTUGUÊS ---
    {
      materia: 'Português',
      titulo: 'Gramática e Interpretação de Texto',
      dificuldade: 'Médio',
      questoes: [
        {
          enunciado: 'Na frase "Os alunos estudaram bastante para a prova", a palavra "bastante" exerce função de:',
          alternativas: [
            { letra: 'A', descricao: 'Substantivo', correta: 0 },
            { letra: 'B', descricao: 'Adjetivo', correta: 0 },
            { letra: 'C', descricao: 'Advérbio de intensidade', correta: 1 },
            { letra: 'D', descricao: 'Verbo', correta: 0 }
          ]
        }
      ]
    },
    // --- HISTÓRIA ---
    {
      materia: 'História',
      titulo: 'Brasil Colônia e República',
      dificuldade: 'Médio',
      questoes: [
        {
          enunciado: 'Em que ano foi proclamada a Independência do Brasil?',
          alternativas: [
            { letra: 'A', descricao: '1500', correta: 0 },
            { letra: 'B', descricao: '1822', correta: 1 },
            { letra: 'C', descricao: '1889', correta: 0 },
            { letra: 'D', descricao: '1988', correta: 0 }
          ]
        }
      ]
    },
    // --- BIOLOGIA ---
    {
      materia: 'Biologia',
      titulo: 'Citologia e Ecologia Básica',
      dificuldade: 'Fácil',
      questoes: [
        {
          enunciado: 'Qual organela celular é responsável pela respiração celular e produção de energia (ATP)?',
          alternativas: [
            { letra: 'A', descricao: 'Complexo de Golgi', correta: 0 },
            { letra: 'B', descricao: 'Ribossomo', correta: 0 },
            { letra: 'C', descricao: 'Mitocôndria', correta: 1 },
            { letra: 'D', descricao: 'Lisossomo', correta: 0 }
          ]
        }
      ]
    }
  ];

  // 4. Inserção dos Simulados, Questões e Alternativas no Banco
  const stmtQuest = db.prepare("INSERT INTO questionario (titulo, dificuldade, id_materia) VALUES ($titulo, $dificuldade, $id_materia)");
  const stmtQuestao = db.prepare("INSERT INTO questao (enunciado, id_questionario) VALUES ($enunciado, $id_questionario)");
  const stmtAlt = db.prepare("INSERT INTO alternativa (letra, descricao, correta, id_questao) VALUES ($letra, $descricao, $correta, $id_questao)");

  for (const sim of dadosSimulados) {
    const idMateria = getMateriaId(sim.materia);
    
    // Insere Questionário
    const infoQuest = stmtQuest.run({ $titulo: sim.titulo, $dificuldade: sim.dificuldade, $id_materia: idMateria });
    const idQuestionario = infoQuest.lastInsertRowid;

    // Insere Questões
    for (const q of sim.questoes) {
      const infoQ = stmtQuestao.run({ $enunciado: q.enunciado, $id_questionario: idQuestionario });
      const idQuestao = infoQ.lastInsertRowid;

      // Insere Alternativas
      for (const alt of q.alternativas) {
        stmtAlt.run({
          $letra: alt.letra,
          $descricao: alt.descricao,
          $correta: alt.correta,
          $id_questao: idQuestao
        });
      }
    }
  }

  console.log('✅ Banco de dados populado com sucesso!');
  console.log('📚 Matérias criadas: Matemática, Português, História e Biologia.');
}

rodarSeed();