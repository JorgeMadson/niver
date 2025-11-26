import { Pool } from 'pg'

// Pool de conexões - melhor para APIs
const pool = new Pool({
   user: 'niver',
   host: 'localhost',
   database: 'niver',
   password: 'niver',
   port: 5432,
   max: 20, // máximo de conexões no pool
   idleTimeoutMillis: 30000,
   connectionTimeoutMillis: 2000,
})

async function todosAniversariantes() {
   try {
      const res = await pool.query('SELECT * FROM aniversario;')
      return res.rows
   } catch (err) {
      console.error('Erro ao buscar aniversariantes:', err)
      throw err // repassa o erro para quem chamou
   }
}

async function aniversario(id) {
   try {
      const res = await pool.query('SELECT * FROM aniversario WHERE id = $1;', [id])
      return res.rows[0]
   } catch (err) {
      console.error('Erro ao buscar aniversariante:', err)
      throw err
   }
}

async function addAniversariante(nome, data_nascimento) {
   try {
      const res = await pool.query(
         'INSERT INTO aniversario (nome, data_nascimento) VALUES ($1, $2) RETURNING *;',
         [nome, data_nascimento]
      )
      return res.rows[0]
   } catch (err) {
      console.error('Erro ao adicionar aniversariante:', err)
      throw err
   }
}

async function updateAniversariante(id, nome, data_nascimento) {
   try {
      const res = await pool.query(
         'UPDATE aniversario SET nome = $1, data_nascimento = $2 WHERE id = $3 RETURNING *;',
         [nome, data_nascimento, id]
      )
      return res.rows[0]
   } catch (err) {
      console.error('Erro ao atualizar aniversariante:', err)
      throw err
   }
}

async function deleteAniversariante(id) {
   try {
      const res = await pool.query('DELETE FROM aniversario WHERE id = $1 RETURNING *;', [id])
      return res.rows[0]
   } catch (err) {
      console.error('Erro ao deletar aniversariante:', err)
      throw err
   }
}

// Função para fechar o pool (usar ao encerrar a aplicação)
async function closePool() {
   await pool.end()
}

export {
   todosAniversariantes,
   aniversario,
   addAniversariante,
   updateAniversariante,
   deleteAniversariante,
   closePool
}