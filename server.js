// Import the framework and instantiate it
import Fastify from 'fastify'
import { todosAniversariantes } from './db/connections.js';
const fastify = Fastify({
  logger: true
})

// Declare a route
fastify.get('/', async function handler (request, reply) {
  const dados = todosAniversariantes();
  return dados;
})

// Run the server!
try {
  await fastify.listen({ port: 3000 })
} catch (err) {
  fastify.log.error(err)
  process.exit(1)
}