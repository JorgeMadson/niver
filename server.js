// Import the framework and instantiate it
import Fastify from 'fastify'
import {
  todosAniversariantes,
  aniversario,
  addAniversariante,
  updateAniversariante,
  deleteAniversariante,
  closePool
} from './db/connections.js'

const fastify = Fastify({
  logger: true
})

// Rota raiz - Documentação da API
fastify.get('/', async function handler (request, reply) {
  return {
    message: 'API de Aniversariantes',
    version: '1.0.0',
    endpoints: [
      {
        method: 'GET',
        path: '/aniversariantes',
        description: 'Buscar todos os aniversariantes',
        exemplo: 'curl http://localhost:3000/aniversariantes'
      },
      {
        method: 'GET',
        path: '/aniversariantes/:id',
        description: 'Buscar aniversariante por ID',
        exemplo: 'curl http://localhost:3000/aniversariantes/1'
      },
      {
        method: 'POST',
        path: '/aniversariantes',
        description: 'Adicionar novo aniversariante',
        body: {
          nome: 'string (obrigatório)',
          data_nascimento: 'string YYYY-MM-DD (obrigatório)'
        },
        exemplo: 'curl -X POST http://localhost:3000/aniversariantes -H "Content-Type: application/json" -d \'{"nome": "João", "data_nascimento": "1990-05-15"}\''
      },
      {
        method: 'PUT',
        path: '/aniversariantes/:id',
        description: 'Atualizar aniversariante existente',
        body: {
          nome: 'string (obrigatório)',
          data_nascimento: 'string YYYY-MM-DD (obrigatório)'
        },
        exemplo: 'curl -X PUT http://localhost:3000/aniversariantes/1 -H "Content-Type: application/json" -d \'{"nome": "João Silva", "data_nascimento": "1990-05-15"}\''
      },
      {
        method: 'DELETE',
        path: '/aniversariantes/:id',
        description: 'Deletar aniversariante',
        exemplo: 'curl -X DELETE http://localhost:3000/aniversariantes/1'
      }
    ],
    database: {
      tabela: 'aniversario',
      campos: ['id', 'nome', 'data_nascimento']
    }
  }
})

// GET - Buscar todos os aniversariantes
fastify.get('/aniversariantes', async function handler (request, reply) {
  try {
    const dados = await todosAniversariantes()  // ✅ AWAIT é obrigatório!
    return dados
  } catch (err) {
    fastify.log.error(err)
    reply.status(500).send({ error: 'Erro ao buscar aniversariantes' })
  }
})

// GET - Buscar um aniversariante por ID
fastify.get('/aniversariantes/:id', async function handler (request, reply) {
  try {
    const { id } = request.params
    const dados = await aniversario(id)

    if (!dados) {
      return reply.status(404).send({ error: 'Aniversariante não encontrado' })
    }

    return dados
  } catch (err) {
    fastify.log.error(err)
    reply.status(500).send({ error: 'Erro ao buscar aniversariante' })
  }
})

// POST - Adicionar novo aniversariante
fastify.post('/aniversariantes', async function handler (request, reply) {
  try {
    const { nome, data_nascimento } = request.body

    if (!nome || !data_nascimento) {
      return reply.status(400).send({ error: 'Nome e data_nascimento são obrigatórios' })
    }

    const dados = await addAniversariante(nome, data_nascimento)
    return reply.status(201).send(dados)
  } catch (err) {
    fastify.log.error(err)
    reply.status(500).send({ error: 'Erro ao adicionar aniversariante' })
  }
})

// PUT - Atualizar aniversariante
fastify.put('/aniversariantes/:id', async function handler (request, reply) {
  try {
    const { id } = request.params
    const { nome, data_nascimento } = request.body

    if (!nome || !data_nascimento) {
      return reply.status(400).send({ error: 'Nome e data_nascimento são obrigatórios' })
    }

    const dados = await updateAniversariante(id, nome, data_nascimento)

    if (!dados) {
      return reply.status(404).send({ error: 'Aniversariante não encontrado' })
    }

    return dados
  } catch (err) {
    fastify.log.error(err)
    reply.status(500).send({ error: 'Erro ao atualizar aniversariante' })
  }
})

// DELETE - Deletar aniversariante
fastify.delete('/aniversariantes/:id', async function handler (request, reply) {
  try {
    const { id } = request.params
    const dados = await deleteAniversariante(id)

    if (!dados) {
      return reply.status(404).send({ error: 'Aniversariante não encontrado' })
    }

    return { message: 'Aniversariante deletado com sucesso', dados }
  } catch (err) {
    fastify.log.error(err)
    reply.status(500).send({ error: 'Erro ao deletar aniversariante' })
  }
})

// Graceful shutdown - fecha o pool quando o servidor parar
const gracefulShutdown = async () => {
  fastify.log.info('Encerrando servidor...')
  await closePool()
  fastify.log.info('Pool de conexões fechado')
  process.exit(0)
}

process.on('SIGTERM', gracefulShutdown)
process.on('SIGINT', gracefulShutdown)

// Run the server!
try {
  await fastify.listen({ port: 3000 })
  fastify.log.info('Servidor rodando em http://localhost:3000')
} catch (err) {
  fastify.log.error(err)
  await closePool()
  process.exit(1)
}