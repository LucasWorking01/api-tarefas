require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { createClient } = require('@supabase/supabase-js');

const app = express();
app.use(cors());
app.use(express.json());

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_KEY
);

// Rota inicial de teste
app.get('/', (req, res) => {
  res.send('API de Tarefas rodando!');
});

// GET - Listar todas as tarefas
app.get('/api/tarefas', async (req, res) => {
  const { data, error } = await supabase
    .from('tarefas')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});

// POST - Cadastrar nova tarefa
app.post('/api/tarefas', async (req, res) => {
  const { titulo, descricao } = req.body;
  if (!titulo) return res.status(400).json({ error: 'Título é obrigatório' });

  const { data, error } = await supabase
    .from('tarefas')
    .insert([{ titulo, descricao }])
    .select();

  if (error) return res.status(500).json({ error: error.message });
  res.status(201).json(data[0]);
});

// PUT - Editar ou concluir tarefa
app.put('/api/tarefas/:id', async (req, res) => {
  const { id } = req.params;
  const { titulo, descricao, concluida } = req.body;

  const { data, error } = await supabase
    .from('tarefas')
    .update({ titulo, descricao, concluida })
    .eq('id', id)
    .select();

  if (error) return res.status(500).json({ error: error.message });
  res.json(data[0]);
});

// DELETE - Excluir tarefa
app.delete('/api/tarefas/:id', async (req, res) => {
  const { id } = req.params;

  const { error } = await supabase
    .from('tarefas')
    .delete()
    .eq('id', id);

  if (error) return res.status(500).json({ error: error.message });
  res.status(204).send();
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Servidor rodando na porta ${PORT}`));

module.exports = app;