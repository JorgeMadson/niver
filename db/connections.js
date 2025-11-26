import { Client } from 'pg'
const client = new Client(
   {
      user: 'niver',
      host: 'localhost',
      database: 'niver',
      password: 'niver',
      port: 5432,
   }
)

async function todosAniversariantes() {
   try {
      await client.connect()
      const res = await client.query('SELECT * from aniversario;')
      console.log(res.rows);
      return res.rows;
   } catch (err) {
      console.error(err);
   } finally {
      await client.end();
   }
}

async function aniversario(id) {
   try {
      const res = await client.query('SELECT * from aniversario WHERE id = $1;', [id]);
      console.log(res.rows[0]);
      return res.rows[0];
   } catch (err) {
      console.error(err);
   } finally {
      await client.end()
   }

}

async function addAniversariante(nome, data_nascimento) {
   try {
      const res = await client.query('INSERT INTO aniversario (nome, data_nascimento) VALUES ($1, $2) RETURNING *;', [nome, data_nascimento]);
      console.log(res.rows[0]);
      return res.rows[0];
   } catch (err) {
      console.error(err);
   } finally {
      await client.end()
   }

}

async function updateAniversariante(id, nome, data_nascimento) {
   try {
      const res = await client.query('UPDATE aniversario SET nome = $1, data_nascimento = $2 WHERE id = $3 RETURNING *;', [nome, data_nascimento, id]);
      console.log(res.rows[0]);
      return res.rows[0];
   } catch (err) {
      console.error(err);
   } finally {
      await client.end()
   }

}

async function deleteAniversariante(id) {
   try {
      const res = await client.query('DELETE FROM aniversario WHERE id = $1 RETURNING *;', [id]);
      console.log(res.rows[0]);
      return res.rows[0];
   } catch (err) {
      console.error(err);
   } finally {
      await client.end()
   }

}

export {
   todosAniversariantes,
   aniversario,
   addAniversariante,
   updateAniversariante,
   deleteAniversariante
}