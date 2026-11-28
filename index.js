require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { createClient } = require('@supabase/supabase-js');

const app = express();
app.use(cors());
app.use(express.json());

function getSupabase() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_KEY;
  if (!url || !key) {
    throw new Error('Variáveis SUPABASE_URL ou SUPABASE_KEY não configuradas na Vercel.');
  }
  return createClient(url, key);
}

app.get('/', (req, res) => {
  res.send('API de Tarefas rodando!');
});

app.get('/api/tarefas', async (req, res) => {
  try {
    const supabase = getSupabase();
    const { data, error } = await supabase
      .from('tarefas')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) return res.status(500).json({ error: error.message });
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/tarefas', async (req, res) => {
  try {
    const supabase = getSupabase();
    const { titulo, descricao } = req.body;
    if (!titulo) return res.status(400).json({ error: 'Título é obrigatório' });

    const { data, error } = await supabase
      .from('tarefas')
      .insert([{ titulo, descricao }])
      .select();

    if (error) return res.status(500).json({ error: error.message });
    res.status(201).json(data[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/tarefas/:id', async (req, res) => {
  try {
    const supabase = getSupabase();
    const { id } = req.params;
    const { titulo, descricao, concluida } = req.body;

    const { data, error } = await supabase
      .from('tarefas')
      .update({ titulo, descricao, concluida })
      .eq('id', id)
      .select();

    if (error) return res.status(500).json({ error: error.message });
    res.json(data[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/tarefas/:id', async (req, res) => {
  try {
    const supabase = getSupabase();
    const { id } = req.params;

    const { error } = await supabase
      .from('tarefas')
      .delete()
      .eq('id', id);

    if (error) return res.status(500).json({ error: error.message });
    res.status(204).send();
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

if (process.env.NODE_ENV !== 'production') {
  const PORT = process.env.PORT || 3000;
  app.listen(PORT, () => console.log(`Servidor rodando na porta ${PORT}`));
}

module.exports = app;
