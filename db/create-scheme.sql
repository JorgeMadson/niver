-- Cria o banco de dados
CREATE DATABASE niver;

-- Conectar ao banco (no psql use: \c niver)
\connect niver;

-- Cria a tabela aniversario
CREATE TABLE IF NOT EXISTS aniversario (
    id SERIAL PRIMARY KEY,
    nome TEXT NOT NULL,
    aniversario DATE NOT NULL,
    relacao TEXT CHECK (relacao IN ('familia', 'amigo'))
);