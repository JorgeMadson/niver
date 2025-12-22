# AWS + Terraform Learning Plan: Niver Project
## Progressive Deployment Journey from Local to Production

---

## Executive Summary

**Total Duration**: 12-16 weeks (5-10 hours/week)
**Approach**: Learn by doing - deploy the same Niver API in increasingly sophisticated ways
**Philosophy**: Manual first (understand WHY) → Terraform second (automate HOW)

This plan takes your Niver birthday management API from local Docker deployment to a production-ready AWS infrastructure with monitoring, CI/CD, and Infrastructure as Code.

---

## Module 1: AWS Fundamentals & First Deployment (Week 1-2)
**Time Commitment**: 8-12 hours
**Terraform**: Not yet - build foundation first

### Learning Objectives
- Understand AWS core concepts (regions, availability zones, IAM)
- Learn security best practices (never use root, MFA, least privilege)
- Deploy first application manually on EC2
- Connect to cloud resources securely

### AWS Services Covered
- **IAM** (Identity and Access Management)
- **EC2** (Elastic Compute Cloud)
- **Security Groups** (Firewall rules)

### Hands-On Tasks

#### 1.1 AWS Account Security Setup (2 hours)
- Enable MFA on root account
- Create IAM admin user with MFA
- Create IAM user for daily development (with programmatic access)
- Install AWS CLI and configure credentials
- Test with: `aws sts get-caller-identity`

#### 1.2 First EC2 Deployment - Manual PostgreSQL + Node.js (6-8 hours)
- Launch EC2 instance (t3.micro, Ubuntu 22.04 LTS)
- Understand Security Groups (allow SSH port 22, HTTP port 3000)
- SSH into instance and install dependencies:
  ```bash
  sudo apt update
  sudo apt install -y nodejs npm postgresql postgresql-contrib
  ```
- Create PostgreSQL database and user
- Clone/copy Niver code to EC2
- Update `db/connections.js` to use localhost
- Run the API: `node server.js`
- Test from browser: `http://<EC2-PUBLIC-IP>:3000/aniversariantes`

#### 1.3 Process Management with PM2 (2 hours)
- Install PM2: `npm install -g pm2`
- Create ecosystem.config.js for Niver
- Start with PM2 and enable auto-restart on boot
- Test: reboot instance and verify API comes back up

### Critical Challenges to Understand
- Why can't you connect? (Security Groups)
- What happens when SSH session ends? (Process management)
- How to persist data after reboot? (PostgreSQL on same instance)

### Key Takeaways
- EC2 is just a virtual computer in the cloud
- Security Groups = cloud firewall
- IAM controls WHO can do WHAT
- Running database on same instance as app = simple but not scalable

### Files Modified in Niver Project
- `/home/jorge/dev/niver/db/connections.js` - Update to use EC2 localhost
- **New file**: `/home/jorge/dev/niver/ecosystem.config.js` - PM2 configuration

---

## Module 2: Separate Database with RDS (Week 3-4)
**Time Commitment**: 10-14 hours
**Terraform**: Still manual - learn RDS concepts first

### Learning Objectives
- Understand managed database services vs self-hosted
- Learn VPC networking basics (private vs public subnets)
- Implement database backups and point-in-time recovery
- Configure secure database connections

### AWS Services Covered
- **RDS** (Relational Database Service) for PostgreSQL
- **VPC** (Virtual Private Cloud) basics
- **Subnet** (network segmentation)
- **Parameter Groups** (database configuration)

### Hands-On Tasks

#### 2.1 Understanding Your Default VPC (2 hours)
- Explore VPC console: understand CIDR blocks, subnets, route tables
- Identify which subnet your EC2 is in
- Understand Internet Gateway (how EC2 reaches the internet)
- Learn about public vs private IP addresses

#### 2.2 Launch RDS PostgreSQL Instance (4-6 hours)
- Create RDS PostgreSQL (db.t3.micro, PostgreSQL 15)
- Choose: **Publicly accessible = No** (security best practice)
- Create DB Subnet Group (spans multiple availability zones)
- Configure Security Group for RDS:
  - Allow inbound PostgreSQL (port 5432)
  - Source: EC2 Security Group (not 0.0.0.0/0!)
- Set automated backups (7 day retention)
- Note the endpoint: `niver-db.xxxxx.us-east-1.rds.amazonaws.com`

#### 2.3 Connect EC2 to RDS (2-3 hours)
- Install PostgreSQL client on EC2: `sudo apt install postgresql-client`
- Test connection: `psql -h <RDS_ENDPOINT> -U postgres`
- Create database and table using `create-scheme.sql`
- Insert sample data

#### 2.4 Update Niver API Configuration (2-3 hours)
- Update `/home/jorge/dev/niver/db/connections.js`:
  ```javascript
  const pool = new Pool({
    user: process.env.DB_USER || 'niver',
    host: process.env.DB_HOST || 'localhost',
    database: process.env.DB_NAME || 'niver',
    password: process.env.DB_PASSWORD || 'niver',
    port: parseInt(process.env.DB_PORT || '5432'),
    ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : false,
  })
  ```
- Create `.env` file (DO NOT commit to git!)
- Update PM2 config to load environment variables
- Restart API and test all endpoints

### Critical Challenges to Understand
- Why can't EC2 connect to RDS? (Security Groups, subnet routing)
- What's a subnet group and why does RDS need it?
- Public vs private subnets - when to use each?
- How to securely store database credentials?

### Key Takeaways
- RDS = managed database (automated backups, patching, multi-AZ)
- Security Groups can reference other Security Groups
- Never hardcode credentials - use environment variables
- VPC = your private network in AWS

### Files Modified in Niver Project
- `/home/jorge/dev/niver/db/connections.js` - Environment variable support
- **New file**: `/home/jorge/dev/niver/.env.example` - Template for configuration
- `/home/jorge/dev/niver/ecosystem.config.js` - Add env variable loading
- `/home/jorge/dev/niver/.gitignore` - Add `.env`

---

## Module 3: Introduction to Terraform (Week 5-6)
**Time Commitment**: 12-16 hours
**Terraform**: NOW we start! Recreate what you built manually

### Learning Objectives
- Understand Infrastructure as Code (IaC) principles
- Learn Terraform syntax (HCL)
- Manage state files and understand state management
- Recreate existing infrastructure with code

### Terraform Concepts Covered
- Providers (AWS provider configuration)
- Resources (EC2, Security Groups)
- Data sources (query existing AWS resources)
- Variables and outputs
- State management

### Hands-On Tasks

#### 3.1 Terraform Setup (2-3 hours)
- Install Terraform: `brew install terraform` (or download)
- Create project structure:
  ```
  terraform/
    ├── main.tf
    ├── variables.tf
    ├── outputs.tf
    ├── terraform.tfvars
    └── .gitignore
  ```
- Configure AWS provider
- Initialize: `terraform init`
- Learn commands: `plan`, `apply`, `destroy`, `show`, `state list`

#### 3.2 Import Existing RDS into Terraform (4-6 hours)
- Write Terraform code for your existing RDS instance
- Use `terraform import` to bring existing RDS under management
- Practice: `terraform plan` (should show no changes)
- Learn how to safely modify RDS settings via Terraform
- Understand state file and why it's critical

#### 3.3 Create New EC2 Instance with Terraform (4-6 hours)
- Write Terraform for EC2 instance (similar to Module 1 setup)
- Define Security Groups in Terraform
- Use `user_data` script to bootstrap instance (install Node.js, PostgreSQL client)
- Apply and SSH into new instance
- Deploy Niver manually to verify

#### 3.4 Terraform Best Practices (2 hours)
- Use variables for reusable values (instance type, region)
- Use outputs to display important values (EC2 IP, RDS endpoint)
- Organize code into logical files
- Version control Terraform code (but NOT state or .tfvars with secrets!)
- Learn about remote state (S3 + DynamoDB) - overview only

### Critical Challenges to Understand
- What is Terraform state and why does it matter?
- How to handle secrets in Terraform? (AWS Secrets Manager preview)
- When to use `import` vs recreating resources?
- How to make changes without downtime?

### Key Takeaways
- Terraform = declarative infrastructure (describe WHAT, not HOW)
- State file = source of truth for Terraform
- Import existing resources instead of destroying everything
- IaC enables version control, collaboration, and reproducibility

### Files Created for Terraform
- **New directory**: `/home/jorge/dev/niver/terraform/`
- `/home/jorge/dev/niver/terraform/main.tf` - Main infrastructure code
- `/home/jorge/dev/niver/terraform/variables.tf` - Input variables
- `/home/jorge/dev/niver/terraform/outputs.tf` - Output values
- `/home/jorge/dev/niver/terraform/terraform.tfvars.example` - Variable values template
- `/home/jorge/dev/niver/terraform/.gitignore` - Ignore state, .tfvars

---

## Module 4: Load Balancer & Auto Scaling (Week 7-8)
**Time Commitment**: 12-16 hours
**Terraform**: Yes - all infrastructure changes via Terraform now

### Learning Objectives
- Understand load balancing concepts (health checks, target groups)
- Learn high availability patterns (multi-AZ deployment)
- Implement auto-scaling based on CPU metrics
- Configure DNS with Route 53 (optional)

### AWS Services Covered
- **ALB** (Application Load Balancer)
- **Target Groups**
- **Auto Scaling Groups**
- **Launch Templates**
- **CloudWatch** (for scaling metrics)

### Hands-On Tasks

#### 4.1 Create Application Load Balancer with Terraform (4-6 hours)
- Define ALB in `terraform/alb.tf`
- Create Target Group (port 3000, health check path `/`)
- Create ALB Security Group (allow HTTP 80, HTTPS 443)
- Update EC2 Security Group (allow traffic only from ALB, not internet)
- Register EC2 instance with Target Group
- Test: access API via ALB DNS name

#### 4.2 Auto Scaling Group Setup (6-8 hours)
- Create Launch Template with user_data script:
  ```bash
  #!/bin/bash
  # Install Node.js, clone code, configure, start PM2
  ```
- Define Auto Scaling Group (min 2, desired 2, max 4)
- Configure scaling policies:
  - Scale up when CPU > 70% for 2 minutes
  - Scale down when CPU < 30% for 5 minutes
- Test scaling: generate load with `ab` (Apache Bench)
- Watch new instances launch and register with ALB

#### 4.3 Health Checks and Self-Healing (2 hours)
- Implement health check endpoint in Niver:
  ```javascript
  fastify.get('/health', async () => {
    // Check DB connection
    try {
      await pool.query('SELECT 1')
      return { status: 'healthy', database: 'connected' }
    } catch (err) {
      reply.status(503).send({ status: 'unhealthy', database: 'disconnected' })
    }
  })
  ```
- Configure Target Group health check to use `/health`
- Simulate failure: stop PM2 on one instance
- Watch ALB detect unhealthy instance and route traffic away
- Watch Auto Scaling replace unhealthy instance

### Critical Challenges to Understand
- How does ALB route traffic? (Round robin by default)
- What happens during rolling updates?
- How to deploy new code without downtime?
- Sticky sessions - when and why?

### Key Takeaways
- Load balancer = single entry point, distributes traffic
- Auto Scaling = respond to demand automatically
- Health checks = automatic recovery from failures
- Multi-AZ = survive datacenter failures

### Files Modified in Niver Project
- `/home/jorge/dev/niver/server.js` - Add `/health` endpoint
- `/home/jorge/dev/niver/terraform/alb.tf` - New file for ALB resources
- `/home/jorge/dev/niver/terraform/asg.tf` - New file for Auto Scaling
- `/home/jorge/dev/niver/terraform/launch_template.tf` - EC2 bootstrap script
- `/home/jorge/dev/niver/scripts/bootstrap.sh` - User data script (new directory)

---

## Module 5: Containerization with ECR & ECS (Week 9-10)
**Time Commitment**: 14-18 hours
**Terraform**: Yes - define entire container infrastructure as code

### Learning Objectives
- Understand containers vs VMs
- Learn Docker multi-stage builds for production
- Deploy containers on AWS ECS Fargate (serverless containers)
- Implement container orchestration and service discovery

### AWS Services Covered
- **ECR** (Elastic Container Registry)
- **ECS** (Elastic Container Service)
- **Fargate** (serverless compute for containers)
- **CloudWatch Logs** (centralized logging)

### Hands-On Tasks

#### 5.1 Dockerize Niver API (4-6 hours)
- Create production-ready Dockerfile:
  ```dockerfile
  # Multi-stage build
  FROM node:20-alpine AS builder
  WORKDIR /app
  COPY package*.json ./
  RUN npm ci --only=production
  
  FROM node:20-alpine
  WORKDIR /app
  COPY --from=builder /app/node_modules ./node_modules
  COPY . .
  EXPOSE 3000
  USER node
  CMD ["node", "server.js"]
  ```
- Create `.dockerignore`
- Test locally: `docker build -t niver:latest .`
- Run: `docker run -e DB_HOST=... -p 3000:3000 niver:latest`

#### 5.2 Push to ECR with Terraform (3-4 hours)
- Create ECR repository in Terraform
- Configure lifecycle policy (keep only 10 recent images)
- Authenticate Docker: `aws ecr get-login-password | docker login...`
- Tag and push: 
  ```bash
  docker tag niver:latest <ECR_URL>/niver:latest
  docker push <ECR_URL>/niver:latest
  ```

#### 5.3 Deploy on ECS Fargate (6-8 hours)
- Create ECS Cluster in Terraform
- Define Task Definition:
  - Container image from ECR
  - Environment variables (DB connection)
  - Resources: 0.25 vCPU, 512 MB RAM
  - CloudWatch Logs configuration
- Create ECS Service:
  - Desired count: 2
  - Load balancer integration (reuse ALB from Module 4)
  - Service discovery (optional)
- Deploy and test

#### 5.4 CI/CD Preview - Automated Image Builds (2 hours)
- Learn concept: git push → build image → push to ECR → update ECS
- Manual simulation: update code, build, push, force new deployment
- Preview GitHub Actions / CodePipeline (detailed in Module 10)

### Critical Challenges to Understand
- Containers vs EC2 - when to use each?
- Why multi-stage builds? (smaller images, security)
- How does Fargate differ from EC2-based ECS?
- Secret management - environment variables vs AWS Secrets Manager?

### Key Takeaways
- Containers = consistent environments (dev = prod)
- ECR = private Docker registry
- Fargate = no server management, pay per second
- ECS = orchestration (manage containers at scale)

### Files Modified in Niver Project
- **New file**: `/home/jorge/dev/niver/Dockerfile` - Container definition
- **New file**: `/home/jorge/dev/niver/.dockerignore`
- `/home/jorge/dev/niver/terraform/ecr.tf` - ECR repository
- `/home/jorge/dev/niver/terraform/ecs.tf` - ECS cluster, service, task definition
- `/home/jorge/dev/niver/db/connections.js` - Handle container networking

---

## Module 6: Advanced Networking & Security (Week 11-12)
**Time Commitment**: 10-14 hours
**Terraform**: Yes - build production-grade VPC

### Learning Objectives
- Design custom VPC with public/private subnets
- Implement bastion host for secure access
- Configure NAT Gateway for private subnet internet access
- Use AWS Secrets Manager for credential management
- Add WAF for API protection

### AWS Services Covered
- **VPC** (custom design)
- **NAT Gateway**
- **VPC Endpoints** (private access to AWS services)
- **Secrets Manager**
- **WAF** (Web Application Firewall) - optional

### Hands-On Tasks

#### 6.1 Design Production VPC (4-6 hours)
- Create custom VPC with Terraform:
  - CIDR: 10.0.0.0/16
  - Public subnets (2 AZs): 10.0.1.0/24, 10.0.2.0/24
  - Private subnets (2 AZs): 10.0.11.0/24, 10.0.12.0/24
  - Internet Gateway for public subnets
  - NAT Gateway in each public subnet
- Deploy ECS tasks in private subnets
- Deploy ALB in public subnets
- Understand route tables and associations

#### 6.2 Implement Secrets Manager (3-4 hours)
- Create database credentials in Secrets Manager
- Update Terraform to reference secrets
- Update ECS task definition to retrieve secrets:
  ```json
  "secrets": [
    {
      "name": "DB_PASSWORD",
      "valueFrom": "arn:aws:secretsmanager:..."
    }
  ]
  ```
- Remove hardcoded credentials from code
- Test secret rotation (manual rotation first)

#### 6.3 Bastion Host for RDS Access (2-3 hours)
- Move RDS to private subnet (if not already)
- Create bastion host in public subnet
- Configure Security Groups:
  - Bastion: allow SSH from your IP only
  - RDS: allow 5432 from bastion only
- Practice: SSH to bastion, then psql to RDS
- Learn about Session Manager (SSM) as alternative to bastion

#### 6.4 VPC Endpoints (1-2 hours)
- Create VPC endpoint for ECR (avoid NAT Gateway costs)
- Create VPC endpoint for Secrets Manager
- Understand PrivateLink and when to use VPC endpoints

### Critical Challenges to Understand
- Why private subnets for databases and app containers?
- NAT Gateway costs - when do you need it?
- How does ECS pull images from ECR in private subnet?
- Secrets in environment variables vs Secrets Manager?

### Key Takeaways
- Production = custom VPC with defense in depth
- Private subnets = no direct internet access (more secure)
- Secrets Manager = encrypted, rotatable credentials
- VPC endpoints = private AWS service access (no internet)

### Files Modified in Niver Project
- `/home/jorge/dev/niver/terraform/vpc.tf` - Custom VPC infrastructure
- `/home/jorge/dev/niver/terraform/secrets.tf` - Secrets Manager resources
- `/home/jorge/dev/niver/terraform/bastion.tf` - Bastion host (optional)
- `/home/jorge/dev/niver/terraform/endpoints.tf` - VPC endpoints
- Update all other Terraform files to reference new VPC/subnets

---

## Module 7: Monitoring & Observability (Week 13)
**Time Commitment**: 8-10 hours
**Terraform**: Yes - monitoring as code

### Learning Objectives
- Implement comprehensive logging with CloudWatch
- Create custom metrics and dashboards
- Set up alarms and notifications (SNS)
- Understand distributed tracing concepts (X-Ray preview)

### AWS Services Covered
- **CloudWatch Logs** (centralized logging)
- **CloudWatch Metrics** (custom metrics)
- **CloudWatch Dashboards**
- **CloudWatch Alarms**
- **SNS** (Simple Notification Service)
- **X-Ray** (distributed tracing) - optional

### Hands-On Tasks

#### 7.1 Centralized Logging (2-3 hours)
- Configure ECS to send logs to CloudWatch Logs
- Create log groups with retention policies (7 days)
- Add structured logging to Niver:
  ```javascript
  fastify.log.info({ 
    userId: id, 
    action: 'fetch_birthday' 
  }, 'Fetching birthday')
  ```
- Use CloudWatch Logs Insights to query logs:
  ```sql
  fields @timestamp, @message
  | filter @message like /error/
  | sort @timestamp desc
  ```

#### 7.2 Custom Metrics & Dashboards (3-4 hours)
- Publish custom metrics from Niver:
  ```javascript
  // Count API calls
  const cloudwatch = new CloudWatchClient(...)
  await cloudwatch.send(new PutMetricDataCommand({
    Namespace: 'Niver/API',
    MetricData: [{
      MetricName: 'APIRequests',
      Value: 1,
      Unit: 'Count'
    }]
  }))
  ```
- Create CloudWatch Dashboard with Terraform:
  - ECS CPU/Memory utilization
  - RDS connections, IOPS
  - ALB request count, latency, 5xx errors
  - Custom API metrics

#### 7.3 Alarms & Notifications (2-3 hours)
- Create SNS topic for alerts (email subscription)
- Define CloudWatch Alarms in Terraform:
  - ALB 5xx errors > 10 in 5 minutes
  - RDS CPU > 80% for 5 minutes
  - ECS task count = 0 (service down!)
- Test: trigger alarm, receive email
- Learn about alarm actions (Auto Scaling integration)

#### 7.4 Performance Insights (1 hour)
- Enable RDS Performance Insights
- Explore slow query analysis
- Learn about Enhanced Monitoring

### Critical Challenges to Understand
- What's the difference between logs, metrics, and traces?
- How to design useful dashboards?
- Alert fatigue - how to set meaningful thresholds?
- Costs of CloudWatch Logs (log retention strategies)

### Key Takeaways
- Observability = logs + metrics + traces
- CloudWatch = unified monitoring for AWS
- Alarms enable proactive incident response
- Structured logging makes searching/filtering easier

### Files Modified in Niver Project
- `/home/jorge/dev/niver/server.js` - Add structured logging
- **New file**: `/home/jorge/dev/niver/monitoring/cloudwatch.js` - Custom metrics helper
- `/home/jorge/dev/niver/terraform/monitoring.tf` - CloudWatch resources
- `/home/jorge/dev/niver/terraform/alarms.tf` - Alarm definitions
- `/home/jorge/dev/niver/package.json` - Add `@aws-sdk/client-cloudwatch`

---

## Module 8: CI/CD Pipeline (Week 14-15)
**Time Commitment**: 12-16 hours
**Terraform**: Yes - define pipeline infrastructure

### Learning Objectives
- Implement automated testing and deployment
- Learn blue/green deployment patterns
- Understand pipeline stages (build, test, deploy)
- Configure automated rollback on failure

### AWS Services Covered
- **CodePipeline** (orchestration)
- **CodeBuild** (build and test)
- **CodeDeploy** (deployment to ECS)
- **S3** (artifact storage)
- **EventBridge** (automation triggers)

### Hands-On Tasks

#### 8.1 Source Control & Branching Strategy (2 hours)
- Set up Git repository on GitHub/CodeCommit
- Define branching strategy:
  - `main` = production
  - `develop` = staging
  - `feature/*` = development
- Create environments: `dev`, `staging`, `prod`
- Configure Terraform workspaces or separate state files

#### 8.2 Build Stage with CodeBuild (4-6 hours)
- Create buildspec.yml for Niver:
  ```yaml
  version: 0.2
  phases:
    pre_build:
      commands:
        - echo Logging in to ECR...
        - aws ecr get-login-password --region $AWS_REGION | docker login ...
    build:
      commands:
        - echo Build started on `date`
        - docker build -t niver:$CODEBUILD_RESOLVED_SOURCE_VERSION .
        - docker tag niver:$CODEBUILD_RESOLVED_SOURCE_VERSION $ECR_URI:latest
    post_build:
      commands:
        - docker push $ECR_URI:latest
        - printf '[{"name":"niver","imageUri":"%s"}]' $ECR_URI:latest > imagedefinitions.json
  artifacts:
    files: imagedefinitions.json
  ```
- Define CodeBuild project in Terraform
- Test manual build

#### 8.3 Automated Deployment with CodeDeploy (4-6 hours)
- Configure ECS CodeDeploy for blue/green deployments
- Define deployment config (10% traffic every 5 minutes)
- Create CodePipeline in Terraform:
  - Source: GitHub webhook
  - Build: CodeBuild project
  - Deploy: ECS service
- Trigger pipeline: commit and push to main
- Watch automated deployment

#### 8.4 Testing & Quality Gates (2-4 hours)
- Add test stage to pipeline
- Create basic tests for Niver:
  ```javascript
  // test/api.test.js
  import { test } from 'node:test'
  import assert from 'node:assert'
  
  test('Health check returns 200', async () => {
    const res = await fetch('http://localhost:3000/health')
    assert.strictEqual(res.status, 200)
  })
  ```
- Update buildspec.yml to run tests
- Configure automatic rollback on deployment failure

### Critical Challenges to Understand
- How to handle database migrations in CI/CD?
- Blue/green vs rolling deployments - pros/cons?
- How to prevent broken code from reaching production?
- Secrets in CI/CD pipeline (avoid hardcoding!)

### Key Takeaways
- CI/CD = automated path from code commit to production
- Pipeline stages create quality gates
- Blue/green deployment = zero-downtime updates
- Infrastructure as code + CI/CD = full automation

### Files Modified in Niver Project
- **New file**: `/home/jorge/dev/niver/buildspec.yml` - Build instructions
- **New directory**: `/home/jorge/dev/niver/test/` - Test files
- `/home/jorge/dev/niver/package.json` - Add test script and dependencies
- `/home/jorge/dev/niver/terraform/codepipeline.tf` - Pipeline definition
- `/home/jorge/dev/niver/terraform/codebuild.tf` - Build project
- `/home/jorge/dev/niver/terraform/iam.tf` - Service roles for pipeline

---

## Module 9: Cost Optimization & Best Practices (Week 16)
**Time Commitment**: 6-8 hours
**Terraform**: Yes - optimize infrastructure code

### Learning Objectives
- Understand AWS pricing models
- Implement cost-saving strategies
- Use AWS Cost Explorer and budgets
- Right-size resources based on metrics

### AWS Services Covered
- **Cost Explorer**
- **Budgets**
- **Trusted Advisor**
- **Compute Optimizer** (recommendations)

### Hands-On Tasks

#### 9.1 Cost Analysis (2-3 hours)
- Enable Cost Allocation Tags in Terraform
- Review AWS Cost Explorer:
  - Identify top cost drivers
  - Analyze trends (month-over-month)
- Set up billing alerts (Budget)
- Learn about Free Tier limits

#### 9.2 Right-Sizing and Optimization (2-3 hours)
- Review CloudWatch metrics for ECS tasks
- Adjust CPU/Memory allocations based on actual usage
- Consider Fargate Spot for non-critical workloads (70% savings)
- Evaluate RDS instance size (db.t4g.micro with Graviton)
- Remove unused resources:
  - Delete old ECR images
  - Remove unused Elastic IPs
  - Delete detached EBS volumes

#### 9.3 Architecture Optimizations (2 hours)
- Evaluate alternatives:
  - Lambda instead of ECS? (for low-traffic APIs)
  - Aurora Serverless instead of RDS? (scale to zero)
  - CloudFront CDN for static responses?
- Consider Savings Plans and Reserved Instances
- Understand NAT Gateway costs (VPC endpoints alternative)

### Critical Challenges to Understand
- When to optimize? (premature optimization vs cost control)
- Free Tier vs real costs - what to expect?
- How to estimate costs before deploying?
- Spot instances - when are they appropriate?

### Key Takeaways
- AWS costs scale with usage (be aware!)
- Tagging enables cost attribution
- Right-sizing saves money without sacrificing performance
- Consider serverless for variable workloads

### Files Modified in Niver Project
- `/home/jorge/dev/niver/terraform/variables.tf` - Add cost optimization flags
- `/home/jorge/dev/niver/terraform/tags.tf` - Standardized tagging
- `/home/jorge/dev/niver/terraform/ecs.tf` - Adjust resource allocations
- `/home/jorge/dev/niver/docs/cost-analysis.md` - Cost documentation

---

## Module 10: Serverless Alternative (Bonus - Week 17-18)
**Time Commitment**: 10-14 hours
**Terraform**: Yes - serverless infrastructure

### Learning Objectives
- Understand serverless computing paradigm
- Compare ECS Fargate vs Lambda
- Implement API Gateway + Lambda architecture
- Learn Lambda cold starts and optimization

### AWS Services Covered
- **Lambda** (serverless functions)
- **API Gateway** (HTTP API)
- **RDS Proxy** (connection pooling for Lambda)

### Hands-On Tasks

#### 10.1 Refactor Niver for Lambda (6-8 hours)
- Create Lambda handler:
  ```javascript
  // lambda/handler.js
  import Fastify from 'fastify'
  import awsLambdaFastify from '@fastify/aws-lambda'
  import { todosAniversariantes } from '../db/connections.js'
  
  const fastify = Fastify()
  
  fastify.get('/aniversariantes', async () => {
    return await todosAniversariantes()
  })
  
  export const handler = awsLambdaFastify(fastify)
  ```
- Package Lambda deployment zip (include node_modules)
- Create Lambda function in Terraform:
  - Runtime: Node.js 20.x
  - Memory: 512 MB
  - Timeout: 10 seconds
  - VPC config (to reach RDS)
- Deploy and test with Lambda console

#### 10.2 API Gateway Integration (2-3 hours)
- Create HTTP API in Terraform
- Configure Lambda integration (proxy)
- Map routes: `GET /aniversariantes` → Lambda function
- Deploy and test: `https://<api-id>.execute-api.us-east-1.amazonaws.com/aniversariantes`

#### 10.3 RDS Proxy for Connection Pooling (2-3 hours)
- Create RDS Proxy in Terraform
- Configure Lambda to connect via proxy (not directly to RDS)
- Understand why: Lambda scales to 1000s of instances, RDS has connection limits
- Test under load: simulate concurrent requests

### Critical Challenges to Understand
- Lambda cold starts - what causes them? How to mitigate?
- When to use Lambda vs containers?
- VPC Lambda performance (ENI creation delay)
- Database connections from Lambda (connection pooling importance)

### Key Takeaways
- Serverless = pay per request, auto-scaling
- Lambda best for event-driven, variable workloads
- API Gateway = managed API layer
- RDS Proxy solves connection pooling for serverless

### Files Modified in Niver Project
- **New directory**: `/home/jorge/dev/niver/lambda/` - Lambda handlers
- **New file**: `/home/jorge/dev/niver/lambda/package.sh` - Build script
- `/home/jorge/dev/niver/terraform/lambda.tf` - Lambda functions
- `/home/jorge/dev/niver/terraform/apigateway.tf` - API Gateway
- `/home/jorge/dev/niver/terraform/rds_proxy.tf` - RDS Proxy
- `/home/jorge/dev/niver/package.json` - Add `@fastify/aws-lambda`

---

## Module 11: Multi-Environment & Production Readiness (Bonus)
**Time Commitment**: 8-12 hours

### Learning Objectives
- Manage multiple environments (dev, staging, prod)
- Implement Terraform workspaces or modules
- Add HTTPS with ACM (AWS Certificate Manager)
- Configure custom domain with Route 53

### Hands-On Tasks

#### 11.1 Terraform Workspaces (3-4 hours)
- Create workspaces: dev, staging, prod
- Parameterize configurations (instance sizes, counts)
- Use conditionals: `count = var.environment == "prod" ? 2 : 1`

#### 11.2 HTTPS & Custom Domain (3-4 hours)
- Register domain (Route 53 or external)
- Create SSL certificate (ACM)
- Update ALB listener (HTTPS 443)
- Create Route 53 alias record: `api.niver.com` → ALB

#### 11.3 Production Checklist (2-4 hours)
- Enable RDS deletion protection
- Configure automated RDS snapshots
- Set up cross-region backup replication
- Enable CloudTrail (audit logging)
- Review IAM policies (least privilege)
- Document disaster recovery procedures

---

## Learning Path Summary & Timeline

```
Week 1-2:   Module 1  - AWS Fundamentals & EC2
Week 3-4:   Module 2  - RDS Database
Week 5-6:   Module 3  - Terraform Introduction
Week 7-8:   Module 4  - Load Balancer & Auto Scaling
Week 9-10:  Module 5  - Containers (ECR/ECS)
Week 11-12: Module 6  - Advanced Networking
Week 13:    Module 7  - Monitoring
Week 14-15: Module 8  - CI/CD Pipeline
Week 16:    Module 9  - Cost Optimization
Week 17-18: Module 10 - Serverless (Bonus)
Week 19-20: Module 11 - Production Ready (Bonus)
```

**Total Time**: 16-20 weeks at 5-10 hours/week = 80-200 hours

---

## Terraform Integration Philosophy

### Phase 1 (Modules 1-2): Manual Setup
**Why**: Learn the services before automating them. Understand what Terraform will create.

### Phase 2 (Module 3): Terraform Basics
**Why**: Import existing infrastructure. Practice Terraform without destroying working systems.

### Phase 3 (Modules 4-11): Infrastructure as Code
**Why**: All new infrastructure defined in Terraform. Reproducible, version-controlled infrastructure.

---

## Critical Files for Implementation

Based on the Niver project structure, here are the files that will need modification or creation:

### Existing Files to Modify
1. `/home/jorge/dev/niver/db/connections.js`
   - Reason: Add environment variable support, SSL configuration for RDS, connection pooling optimization
   
2. `/home/jorge/dev/niver/server.js`
   - Reason: Add health check endpoint, structured logging, graceful shutdown enhancements, CloudWatch metrics

3. `/home/jorge/dev/niver/package.json`
   - Reason: Add dependencies (dotenv, AWS SDK, testing libraries), add npm scripts (test, build)

### New Files to Create

4. `/home/jorge/dev/niver/Dockerfile`
   - Reason: Containerize the application for ECS deployment (Module 5)

5. `/home/jorge/dev/niver/terraform/main.tf`
   - Reason: Core Terraform configuration - provider, backend, and main resources (Module 3+)

6. `/home/jorge/dev/niver/.env.example`
   - Reason: Template for environment variables needed for AWS deployment (Module 2)

7. `/home/jorge/dev/niver/buildspec.yml`
   - Reason: CodeBuild instructions for CI/CD pipeline (Module 8)

8. `/home/jorge/dev/niver/ecosystem.config.js`
   - Reason: PM2 process management configuration for EC2 deployment (Module 1)

---

## Additional Resources for Each Module

### Module 1-2 Resources
- AWS Free Tier limits: https://aws.amazon.com/free/
- EC2 instance types: https://instances.vantage.sh/
- RDS best practices: https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/CHAP_BestPractices.html

### Module 3-6 Resources
- Terraform AWS Provider: https://registry.terraform.io/providers/hashicorp/aws/latest/docs
- VPC design best practices: https://aws.amazon.com/answers/networking/aws-single-vpc-design/
- ECS Fargate pricing: https://aws.amazon.com/fargate/pricing/

### Module 7-9 Resources
- CloudWatch Logs Insights query syntax: https://docs.aws.amazon.com/AmazonCloudWatch/latest/logs/CWL_QuerySyntax.html
- AWS Well-Architected Framework: https://aws.amazon.com/architecture/well-architected/
- AWS Pricing Calculator: https://calculator.aws/

### Module 10-11 Resources
- Lambda best practices: https://docs.aws.amazon.com/lambda/latest/dg/best-practices.html
- Serverless patterns: https://serverlessland.com/patterns
- AWS Solutions Library: https://aws.amazon.com/solutions/

---

## Success Metrics & Checkpoints

### After Module 4 (Week 8) - Checkpoint 1
**You should be able to:**
- Deploy a highly available API with load balancing
- Explain AWS networking (VPC, subnets, security groups)
- Manage infrastructure with Terraform
- Scale automatically based on traffic

### After Module 8 (Week 15) - Checkpoint 2
**You should be able to:**
- Deploy containers to ECS Fargate
- Implement CI/CD with automated testing
- Monitor applications with CloudWatch
- Secure credentials with Secrets Manager

### After Module 11 (Week 20) - Production Ready
**You should be able to:**
- Design and deploy production AWS architectures
- Choose between EC2, containers, and serverless
- Optimize costs and performance
- Implement disaster recovery and high availability

---

## Common Pitfalls & How to Avoid Them

1. **Not using .gitignore properly**
   - NEVER commit: `.env`, `terraform.tfstate`, `terraform.tfvars` with secrets
   - Use `.env.example` and `terraform.tfvars.example` instead

2. **Forgetting to destroy test resources**
   - RDS instances, NAT Gateways, and ALBs cost money even when idle
   - Use `terraform destroy` when not actively learning

3. **Public databases**
   - ALWAYS deploy RDS in private subnets
   - Use bastion host or VPN for admin access

4. **Hardcoded credentials**
   - Use environment variables, then Secrets Manager
   - Rotate credentials regularly

5. **Ignoring CloudWatch costs**
   - Set log retention policies (7-30 days)
   - Use Logs Insights sparingly (queries cost money)

6. **Not testing Terraform changes**
   - ALWAYS run `terraform plan` before `apply`
   - Use `-target` flag to limit changes when testing

7. **Skipping backups**
   - Enable automated RDS backups from day one
   - Test restore procedures (backups you can't restore are useless!)

---

## Next Steps After Completing This Plan

Congratulations! You've built production-grade AWS infrastructure. Consider:

1. **Advanced Topics**
   - AWS Organizations (multi-account strategy)
   - Service Mesh (App Mesh)
   - Kubernetes on EKS
   - Event-driven architectures (EventBridge, SQS, SNS)

2. **Certifications**
   - AWS Certified Solutions Architect - Associate
   - AWS Certified Developer - Associate
   - HashiCorp Terraform Associate

3. **Apply to Real Projects**
   - Migrate existing applications to AWS
   - Build new microservices with learned patterns
   - Contribute to open-source AWS tooling

4. **Continuous Learning**
   - AWS re:Invent sessions (annual conference)
   - AWS News Blog
   - Infrastructure as Code community (Terraform, Pulumi, CDK)

---

## Final Notes

This plan is designed to be **flexible**. If you find a module too easy, move faster. If something is challenging, take extra time. The key is **hands-on practice** - reading alone won't make you proficient.

Each module builds on the previous one, but you can adjust based on your interests:
- More interested in containers? Deep dive into Module 5 (ECS)
- Prefer serverless? Skip ahead to Module 10 (Lambda)
- Want to focus on cost? Emphasize Module 9

The Niver project is simple enough to understand quickly, but complex enough to demonstrate real-world AWS patterns. By the end, you'll have transformed a local Docker Compose setup into a production-ready, auto-scaling, monitored, and cost-optimized cloud application.

**Good luck on your AWS learning journey!**
