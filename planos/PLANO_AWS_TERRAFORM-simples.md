# Plano de Aprendizado: AWS + Terraform

## Resumo Executivo

Plano gradual para aprender AWS e Terraform aplicando conceitos diretamente no projeto Niver (API Fastify + PostgreSQL). O plano transforma progressivamente a aplicação local em uma arquitetura AWS production-ready.

**Duração**: 16-20 semanas
**Dedicação**: 5-10 horas/semana
**Nível**: Básico → Avançado

---

## Abordagem Recomendada

### Filosofia: Manual Primeiro, Depois Automatizar

1. **Módulos 1-2** (Semanas 1-4): Deploy manual via console AWS
   - Objetivo: Entender O QUE são os serviços e COMO funcionam
   - Sem Terraform ainda - focar em conceitos fundamentais

2. **Módulo 3** (Semanas 5-6): Introdução ao Terraform
   - Importar recursos existentes para código
   - A partir daqui, toda infraestrutura será via Terraform

3. **Módulos 4-11** (Semanas 7-20): Evolução para produção
   - Arquitetura escalável, segura e monitorada
   - Tudo definido como Infrastructure as Code

---

## Estrutura do Plano: 11 Módulos Progressivos

### FASE 1: FUNDAMENTOS (Semanas 1-4)

#### Módulo 1: AWS Fundamentals & EC2 (8-12h)
**Objetivo**: Primeiro deploy na AWS

**Conceitos AWS**:
- IAM (usuários, roles, políticas)
- EC2 (instâncias, security groups, key pairs)
- Regiões e zonas de disponibilidade

**Hands-on**:
- Criar conta AWS e configurar MFA
- Lançar EC2 t3.micro
- Instalar Node.js e PostgreSQL
- Deploy manual da API Niver
- Configurar security groups (porta 22, 3000)

**Arquitetura**:
```
[EC2: Node.js + PostgreSQL local]
```

**Arquivos a modificar**:
- `server.js` - adicionar health check endpoint
- `db/connections.js` - variáveis de ambiente

---

#### Módulo 2: Managed Database (RDS) (10-14h)
**Objetivo**: Separar database em serviço gerenciado

**Conceitos AWS**:
- RDS (PostgreSQL gerenciado)
- VPC básico (default VPC)
- Security Groups para database
- Backups automáticos

**Hands-on**:
- Criar RDS PostgreSQL db.t3.micro
- Migrar dados do PostgreSQL local para RDS
- Configurar connection string
- Testar failover e backup

**Arquitetura**:
```
[EC2: Node.js] ---> [RDS: PostgreSQL]
```

**Arquivos a modificar**:
- `db/connections.js` - SSL/TLS para RDS, connection pooling
- `.env.example` - template de variáveis

---

### FASE 2: INFRASTRUCTURE AS CODE (Semanas 5-6)

#### Módulo 3: Terraform Introduction (12-16h)
**Objetivo**: Codificar infraestrutura existente

**Conceitos Terraform**:
- HCL syntax (HashiCorp Configuration Language)
- Providers (AWS)
- Resources, variables, outputs
- State management (local → S3)
- terraform init/plan/apply/destroy

**Hands-on**:
- Instalar Terraform CLI
- Importar RDS existente para Terraform
- Recrear EC2 com Terraform
- Criar VPC customizado
- Versionar código no Git

**Arquitetura**: (mesma, mas definida em código)

**Arquivos a criar**:
- `terraform/main.tf` - provider e backend
- `terraform/variables.tf` - inputs
- `terraform/outputs.tf` - outputs
- `terraform/ec2.tf` - instância EC2
- `terraform/rds.tf` - database
- `terraform/vpc.tf` - networking básico
- `terraform/security-groups.tf` - firewall rules

**A partir daqui**: Toda infraestrutura será via Terraform!

---

### FASE 3: ARQUITETURA DE PRODUÇÃO (Semanas 7-12)

#### Módulo 4: Load Balancing & Auto Scaling (12-16h)
**Objetivo**: Alta disponibilidade e escalabilidade

**Conceitos AWS**:
- Application Load Balancer (ALB)
- Target Groups
- Auto Scaling Groups (ASG)
- Launch Templates
- Health checks

**Hands-on**:
- Criar ALB com Terraform
- Configurar ASG (2-4 instâncias)
- Health checks HTTP
- Testar failover automático
- Distribuir across multiple AZs

**Arquitetura**:
```
                   ┌─> [EC2: Node.js] ─┐
[ALB] ─┬─> [EC2: Node.js] ─┼─> [RDS Multi-AZ]
       └─> [EC2: Node.js] ─┘
```

**Arquivos Terraform**:
- `terraform/alb.tf` - load balancer
- `terraform/asg.tf` - auto scaling
- `terraform/launch-template.tf` - EC2 configuration

---

#### Módulo 5: Containerization (ECS Fargate) (14-18h)
**Objetivo**: Modernizar com containers serverless

**Conceitos AWS**:
- ECR (Elastic Container Registry)
- ECS (Elastic Container Service)
- Fargate (serverless containers)
- Task Definitions
- Service Discovery

**Hands-on**:
- Criar Dockerfile para Niver
- Build e push para ECR
- Criar ECS Cluster
- Deploy containers no Fargate
- Conectar ao ALB

**Arquitetura**:
```
                   ┌─> [Fargate Task] ─┐
[ALB] ─┬─> [Fargate Task] ─┼─> [RDS]
       └─> [Fargate Task] ─┘

[ECR: Docker Images]
```

**Arquivos a criar**:
- `Dockerfile` - container definition
- `.dockerignore` - exclude files
- `terraform/ecr.tf` - container registry
- `terraform/ecs.tf` - cluster, tasks, services

---

#### Módulo 6: Advanced Networking & Security (10-14h)
**Objetivo**: Produção-ready security

**Conceitos AWS**:
- VPC customizado (CIDR, subnets)
- Public vs Private subnets
- NAT Gateway
- Secrets Manager
- Bastion host
- VPC Endpoints

**Hands-on**:
- Criar VPC customizado (10.0.0.0/16)
- Subnets públicas (ALB) e privadas (ECS, RDS)
- Migrar secrets para Secrets Manager
- Configurar bastion para acesso seguro
- Implementar VPC endpoints (ECR, S3)

**Arquitetura**:
```
PUBLIC SUBNETS           PRIVATE SUBNETS
┌──────────────┐        ┌─────────────────────┐
│ ALB          │───────>│ ECS Fargate Tasks   │
│ NAT Gateway  │        │ RDS (Multi-AZ)      │
│ Bastion      │        └─────────────────────┘
└──────────────┘

[Secrets Manager] [VPC Endpoints]
```

**Arquivos Terraform**:
- `terraform/vpc.tf` - atualizar com custom VPC
- `terraform/secrets.tf` - Secrets Manager
- `terraform/bastion.tf` - jump host

---

### FASE 4: OPERAÇÕES (Semanas 13-16)

#### Módulo 7: Monitoring & Observability (8-10h)
**Objetivo**: Visibilidade total da aplicação

**Conceitos AWS**:
- CloudWatch Logs
- CloudWatch Metrics
- CloudWatch Dashboards
- CloudWatch Alarms
- SNS (notificações)
- Performance Insights (RDS)

**Hands-on**:
- Centralizar logs no CloudWatch
- Criar custom metrics
- Dashboards com métricas chave
- Alarms (CPU, memória, erros)
- SNS para email/SMS

**Arquivos a modificar**:
- `server.js` - structured logging (JSON)
- `terraform/monitoring.tf` - CloudWatch resources

---

#### Módulo 8: CI/CD Pipeline (12-16h)
**Objetivo**: Automated deployments

**Conceitos AWS**:
- CodePipeline
- CodeBuild
- CodeDeploy
- Blue/Green deployments
- Automated testing

**Hands-on**:
- Criar pipeline GitHub → AWS
- CodeBuild para Docker build
- Deploy automático para ECS
- Implementar blue/green
- Rollback automático

**Arquitetura CI/CD**:
```
[GitHub] ─> [CodePipeline] ─> [CodeBuild] ─> [ECR]
                                                ↓
[CloudWatch Alarms] <─ [ECS Fargate] <─────────┘
```

**Arquivos a criar**:
- `buildspec.yml` - CodeBuild instructions
- `terraform/codepipeline.tf` - pipeline definition
- `test/api.test.js` - automated tests

---

#### Módulo 9: Cost Optimization (6-8h)
**Objetivo**: Reduzir custos sem perder performance

**Conceitos AWS**:
- Cost Explorer
- Fargate Spot
- Reserved Instances
- RDS right-sizing
- CloudWatch log retention

**Hands-on**:
- Analisar custos no Cost Explorer
- Migrar para Fargate Spot (70% economia)
- Right-size RDS baseado em métricas
- Configurar billing alerts
- Limpar recursos não usados

---

### BÔNUS: TÓPICOS AVANÇADOS (Semanas 17-20)

#### Módulo 10: Serverless Alternative (10-14h)
**Objetivo**: Comparar containers vs serverless

**Conceitos AWS**:
- AWS Lambda
- API Gateway
- RDS Proxy
- Cold starts
- Event-driven architecture

**Hands-on**:
- Refatorar Niver para Lambda
- API Gateway integration
- RDS Proxy para connection pooling
- Comparar custos: Fargate vs Lambda

**Arquitetura Serverless**:
```
[API Gateway] ─> [Lambda] ─> [RDS Proxy] ─> [RDS]
```

**Arquivos a criar**:
- `lambda/handler.js` - Lambda functions
- `terraform/lambda.tf` - serverless stack

---

#### Módulo 11: Multi-Environment & Production (8-12h)
**Objetivo**: Produção real com múltiplos ambientes

**Conceitos**:
- Terraform workspaces (dev/staging/prod)
- HTTPS com ACM certificates
- Route 53 (DNS)
- Disaster recovery
- Observability avançada

**Hands-on**:
- Criar ambientes dev/staging/prod
- HTTPS com ACM
- Custom domain (niverapi.com)
- Backup/restore procedures
- Documentação completa

---

## Evolução da Arquitetura

### Semana 2 (Módulo 1)
```
[EC2: Node.js + PostgreSQL local]
```

### Semana 4 (Módulo 2)
```
[EC2: Node.js] ---> [RDS: PostgreSQL]
```

### Semana 6 (Módulo 3)
```
[EC2: Node.js] ---> [RDS: PostgreSQL]
     ↑
(Definido em Terraform)
```

### Semana 8 (Módulo 4)
```
                   ┌─> [EC2] ─┐
[Internet] → [ALB] ┼─> [EC2] ─┼─> [RDS Multi-AZ]
                   └─> [EC2] ─┘
```

### Semana 10 (Módulo 5)
```
                   ┌─> [Fargate] ─┐
[Internet] → [ALB] ┼─> [Fargate] ─┼─> [RDS]
                   └─> [Fargate] ─┘
```

### Semana 12 (Módulo 6)
```
INTERNET
    ↓
PUBLIC SUBNETS           PRIVATE SUBNETS
┌──────────────┐        ┌─────────────────────┐
│ ALB          │───────>│ ECS Fargate Tasks   │
│ NAT Gateway  │        │ RDS (Multi-AZ)      │
└──────────────┘        └─────────────────────┘
```

### Semana 15 (Módulo 8)
```
[GitHub] → [CodePipeline] → [ECR] → [ECS Fargate] → [RDS]
                ↑                           ↓
         [CloudWatch] ←─────────────────────┘
```

---

## Arquivos Críticos do Projeto

### Arquivos Existentes (a modificar)
1. **`db/connections.js`** - Lógica de conexão com banco
   - Adicionar SSL/TLS para RDS
   - Variables de ambiente
   - Connection pooling otimizado

2. **`server.js`** - Entry point da aplicação
   - Health check endpoint (`/health`)
   - Structured logging (JSON para CloudWatch)
   - Graceful shutdown (SIGTERM)

3. **`package.json`** - Dependencies
   - Scripts para build/test
   - Produção dependencies apenas

### Arquivos Novos (a criar)

#### Deployment
4. **`Dockerfile`** - Container definition
5. **`.dockerignore`** - Exclude node_modules, .git
6. **`buildspec.yml`** - CI/CD build instructions
7. **`.env.example`** - Template de variáveis

#### Terraform (novo diretório)
8. **`terraform/main.tf`** - Provider, backend, main config
9. **`terraform/variables.tf`** - Input variables
10. **`terraform/outputs.tf`** - Output values
11. **`terraform/vpc.tf`** - VPC, subnets, routing
12. **`terraform/security-groups.tf`** - Firewall rules
13. **`terraform/ec2.tf`** - EC2 instances (Módulo 1-4)
14. **`terraform/rds.tf`** - Database
15. **`terraform/alb.tf`** - Load balancer
16. **`terraform/asg.tf`** - Auto scaling
17. **`terraform/ecr.tf`** - Container registry
18. **`terraform/ecs.tf`** - ECS cluster, tasks, services
19. **`terraform/secrets.tf`** - Secrets Manager
20. **`terraform/monitoring.tf`** - CloudWatch
21. **`terraform/codepipeline.tf`** - CI/CD

#### Testing
22. **`test/api.test.js`** - API tests

#### Lambda (Módulo 10)
23. **`lambda/handler.js`** - Lambda functions

---

## Custos Estimados

### Durante Aprendizado

| Fase | Serviços | Custo/mês |
|------|----------|-----------|
| Módulos 1-2 | EC2 t3.micro + RDS db.t3.micro | $15-25 |
| Módulos 4-5 | + ALB + Fargate | $30-50 |
| Módulos 6-8 | + NAT Gateway + VPC Endpoints | $50-80 |

### Otimização
- **Terraform destroy** quando não estiver usando: $0/mês
- **Fargate Spot**: 70% economia
- **Free Tier**: 750h/mês EC2 + RDS (12 meses)
- **Trabalhar em us-east-1**: região mais barata

---

## Timeline e Checkpoints

### Checkpoint 1: Semana 8 (Módulo 4)
**Você será capaz de**:
- ✅ Explicar AWS networking (VPC, subnets, security groups)
- ✅ Deploy de aplicações highly available
- ✅ Escrever Terraform para EC2, RDS, ALB
- ✅ Troubleshoot problemas de conectividade

### Checkpoint 2: Semana 15 (Módulo 8)
**Você será capaz de**:
- ✅ Escolher entre EC2, containers e serverless
- ✅ Construir pipelines CI/CD
- ✅ Monitorar aplicações em produção
- ✅ Implementar security best practices

### Checkpoint 3: Semana 20 (Módulo 11)
**Você será capaz de**:
- ✅ Desenhar arquiteturas AWS production-ready
- ✅ Otimizar custos e performance
- ✅ Gerenciar múltiplos ambientes
- ✅ Entrevistar com confiança para vagas AWS

---

## Próximos Passos (Pós-Planejamento)

### Imediato
1. ✅ Revisar este plano completo
2. ⬜ Configurar conta AWS (se ainda não tiver)
3. ⬜ Instalar AWS CLI e Terraform CLI
4. ⬜ Criar repositório Git para tracking
5. ⬜ Começar Módulo 1

### Durante o Aprendizado
- Documentar cada módulo (notas, diagramas)
- Commitar código Terraform regularmente
- Criar dashboards de custos
- Participar de comunidades (r/aws, Terraform Discord)

### Longo Prazo
- Considerar certificação AWS Solutions Architect Associate (após Módulo 9)
- Aplicar conhecimentos em projetos pessoais
- Contribuir em projetos open source relacionados a AWS/Terraform

---

## Recursos de Aprendizado

### Documentação Oficial
- [AWS Documentation](https://docs.aws.amazon.com/)
- [Terraform AWS Provider](https://registry.terraform.io/providers/hashicorp/aws/latest/docs)
- [AWS Free Tier](https://aws.amazon.com/free/)
- [AWS Well-Architected Framework](https://aws.amazon.com/architecture/well-architected/)

### Comunidades
- Reddit: r/aws, r/terraform
- Discord: AWS Community, Terraform
- Stack Overflow
- AWS re:Post

### Ferramentas Úteis
- AWS CLI
- Terraform CLI
- AWS Cost Calculator
- Draw.io (diagramas de arquitetura)

---

## Por Que Este Plano Funciona?

1. **Progressivo**: Começa simples, evolui para complexo
2. **Hands-on**: Projeto real, não exemplos de brinquedo
3. **Multiple Approaches**: Compara EC2 vs Containers vs Serverless
4. **Terraform Integration**: Manual primeiro (entender), depois IaC (automatizar)
5. **Production Focus**: Segurança, monitoramento, CI/CD desde o início
6. **Flexível**: Adapte o ritmo conforme necessário

---

## Nota Final

Este plano foi criado especificamente para o projeto Niver, mas os conceitos se aplicam a qualquer aplicação Node.js + PostgreSQL. A jornada de 16-20 semanas pode parecer longa, mas ao final você terá:

- Conhecimento profundo de AWS
- Experiência prática com Terraform
- Arquiteturas production-ready
- Skills para vagas Senior Fullstack/DevOps

**Importante**: Use `terraform destroy` liberalmente. Não tenha medo de quebrar e reconstruir. É assim que se aprende!

**Bom aprendizado!** 🚀
