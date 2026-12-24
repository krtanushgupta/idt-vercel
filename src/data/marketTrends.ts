import { RoleTrack, MarketTrendInsight } from '../types';

export const MARKET_TREND_INSIGHTS: MarketTrendInsight[] = [
  {
    technology: 'AI Agent Systems & RAG Architectures',
    category: 'Artificial Intelligence',
    growthRate: 142,
    hiringVelocity: 'Rapidly Accelerating',
    enterpriseAdoption: 76,
    salaryPremium: '+$34,000',
    status: 'Emerging Frontier',
    summary: 'Enterprises are transitioning from isolated LLM wrappers to production compound AI systems with vector search, tool routing, and verifiable agent loops.'
  },
  {
    technology: 'Cloud Infrastructure-as-Code (Terraform & OpenTofu)',
    category: 'Cloud & DevOps',
    growthRate: 46,
    hiringVelocity: 'Very High',
    enterpriseAdoption: 89,
    salaryPremium: '+$22,000',
    status: 'Core Standard',
    summary: 'Automated reproducible multi-cloud provisioning remains a non-negotiable prerequisite for modern engineering organizations.'
  },
  {
    technology: 'Container Orchestration (Kubernetes & Helm)',
    category: 'Platform Engineering',
    growthRate: 52,
    hiringVelocity: 'Very High',
    enterpriseAdoption: 91,
    salaryPremium: '+$28,000',
    status: 'Core Standard',
    summary: 'Standard runtime foundation across private and public clouds. Demand shifts towards internal developer platforms (IDP) and service meshes.'
  },
  {
    technology: 'Distributed Systems & High-Throughput Streaming (Kafka/Flink)',
    category: 'Data & Backend',
    growthRate: 38,
    hiringVelocity: 'High',
    enterpriseAdoption: 74,
    salaryPremium: '+$25,000',
    status: 'Core Standard',
    summary: 'Real-time event-driven streaming drives fraud detection, recommendation engines, and synchronized distributed data layers.'
  },
  {
    technology: 'Zero-Trust Architecture & Identity Governance',
    category: 'Cybersecurity',
    growthRate: 68,
    hiringVelocity: 'Rapidly Accelerating',
    enterpriseAdoption: 83,
    salaryPremium: '+$31,000',
    status: 'Core Standard',
    summary: 'Cloud-native zero-trust security postures and least-privilege IAM management mandated across regulated industries.'
  },
  {
    technology: 'TypeScript Full-Stack & Modern Web Standards',
    category: 'Software Engineering',
    growthRate: 32,
    hiringVelocity: 'Very High',
    enterpriseAdoption: 94,
    salaryPremium: '+$18,000',
    status: 'Core Standard',
    summary: 'Strict end-to-end type safety spanning edge runtimes, backend APIs, and modern component systems.'
  }
];

export const INITIAL_ROLE_TRACKS: RoleTrack[] = [
  {
    id: 'ai-ml-engineer',
    title: 'AI & Machine Learning Engineer',
    category: 'Artificial Intelligence',
    description: 'Design, evaluate, and scale generative models, agentic workflows, and inference pipelines for production workloads.',
    marketDemandIndex: 96,
    averageSalary: '$165,000 - $225,000',
    annualOpenings: '48,200',
    skills: [
      {
        id: 'llm-rag',
        name: 'LLM Pipelines & RAG Architectures',
        category: 'Applied AI',
        marketDemand: 95,
        personalProficiency: 45,
        importance: 'essential',
        growthYoY: '+142%',
        medianSalaryImpact: '+$35,000',
        description: 'Context retrieval, embedding models, semantic chunking, re-ranking, and production vector databases.',
        recommendedLearningWeeks: 4,
        resources: [
          { type: 'documentation', title: 'LangChain & LlamaIndex Production Docs', provider: 'Official Docs', url: 'https://docs.llamaindex.ai' },
          { type: 'project', title: 'Enterprise Document Q&A with Pinecone & Hybrid Search', provider: 'GitHub Labs', url: 'https://github.com' }
        ]
      },
      {
        id: 'pytorch',
        name: 'PyTorch & Deep Learning Foundations',
        category: 'Core ML',
        marketDemand: 91,
        personalProficiency: 60,
        importance: 'essential',
        growthYoY: '+28%',
        medianSalaryImpact: '+$24,000',
        description: 'Tensors, backpropagation, attention mechanisms, transfer learning, and model fine-tuning.',
        recommendedLearningWeeks: 5,
        resources: [
          { type: 'documentation', title: 'PyTorch Official Deep Learning Tutorials', provider: 'PyTorch.org', url: 'https://pytorch.org/tutorials' },
          { type: 'course', title: 'Deep Learning Specialization', provider: 'DeepLearning.AI', url: 'https://coursera.org' }
        ]
      },
      {
        id: 'vector-dbs',
        name: 'Vector Databases (Pinecone / Qdrant / pgvector)',
        category: 'Data Storage',
        marketDemand: 88,
        personalProficiency: 40,
        importance: 'high_growth',
        growthYoY: '+110%',
        medianSalaryImpact: '+$22,000',
        description: 'HNSW indexing, cosine similarity, distance metrics, hybrid BM25 search, and scalable embedding indexing.',
        recommendedLearningWeeks: 3,
        resources: [
          { type: 'documentation', title: 'pgvector High-Scale Indexing Guide', provider: 'PostgreSQL Docs', url: 'https://github.com/pgvector/pgvector' }
        ]
      },
      {
        id: 'model-evaluation',
        name: 'Model Evaluation, Safety & Guardrails',
        category: 'Evaluation & Governance',
        marketDemand: 86,
        personalProficiency: 30,
        importance: 'high_growth',
        growthYoY: '+94%',
        medianSalaryImpact: '+$20,000',
        description: 'Ragas evaluation framework, NeMo Guardrails, hallucination metrics, latency benchmarks, and red-teaming.',
        recommendedLearningWeeks: 3,
        resources: [
          { type: 'documentation', title: 'RAGAS Evaluation Framework Documentation', provider: 'Exploding Gradients', url: 'https://docs.ragas.io' }
        ]
      },
      {
        id: 'mlops',
        name: 'MLOps, Model Serving & Triton / vLLM',
        category: 'Platform & Serving',
        marketDemand: 89,
        personalProficiency: 35,
        importance: 'essential',
        growthYoY: '+78%',
        medianSalaryImpact: '+$28,000',
        description: 'PagedAttention, vLLM continuous batching, model quantization (AWQ/GGUF), Docker containerization, and GPU scheduling.',
        recommendedLearningWeeks: 4,
        resources: [
          { type: 'documentation', title: 'vLLM High-Throughput Serving Engine', provider: 'vLLM Project', url: 'https://docs.vllm.ai' }
        ]
      },
      {
        id: 'python-data',
        name: 'Advanced Python, NumPy & Polars',
        category: 'Core Programming',
        marketDemand: 94,
        personalProficiency: 82,
        importance: 'essential',
        growthYoY: '+18%',
        medianSalaryImpact: '+$14,000',
        description: 'Asyncio, vectorized data structures, streaming query engines, typing protocols, and memory profiling.',
        recommendedLearningWeeks: 2,
        resources: [
          { type: 'documentation', title: 'Polars Fast DataFrames', provider: 'Polars Docs', url: 'https://pola.rs' }
        ]
      }
    ]
  },
  {
    id: 'full-stack-engineer',
    title: 'Full-Stack Software Engineer',
    category: 'Software Engineering',
    description: 'Build modern responsive applications, robust API architectures, distributed state, and scalable data layers.',
    marketDemandIndex: 94,
    averageSalary: '$140,000 - $195,000',
    annualOpenings: '85,400',
    skills: [
      {
        id: 'typescript',
        name: 'TypeScript & Modern ECMAScript',
        category: 'Frontend & Backend',
        marketDemand: 96,
        personalProficiency: 75,
        importance: 'essential',
        growthYoY: '+32%',
        medianSalaryImpact: '+$18,000',
        description: 'Generics, conditional types, discriminated unions, utility types, and runtime schema validators (Zod).',
        recommendedLearningWeeks: 3,
        resources: [
          { type: 'documentation', title: 'TypeScript Handbook', provider: 'Microsoft', url: 'https://typescriptlang.org' }
        ]
      },
      {
        id: 'react-next',
        name: 'React 19 & Next.js / Modern Server Components',
        category: 'Frontend Frameworks',
        marketDemand: 94,
        personalProficiency: 70,
        importance: 'essential',
        growthYoY: '+26%',
        medianSalaryImpact: '+$16,000',
        description: 'Server actions, suspense boundaries, concurrent rendering, optimistic mutations, and asset caching.',
        recommendedLearningWeeks: 4,
        resources: [
          { type: 'documentation', title: 'React Official Documentation', provider: 'React Team', url: 'https://react.dev' }
        ]
      },
      {
        id: 'system-design',
        name: 'Distributed System Design & Scalability',
        category: 'Architecture',
        marketDemand: 93,
        personalProficiency: 45,
        importance: 'essential',
        growthYoY: '+48%',
        medianSalaryImpact: '+$32,000',
        description: 'Microservices partitioning, rate limiting, caching strategies (Redis), idempotent API transactions, and CQRS.',
        recommendedLearningWeeks: 6,
        resources: [
          { type: 'project', title: 'Designing Data-Intensive Applications Study Guide', provider: 'OReilly Systems', url: 'https://dataintensive.net' }
        ]
      },
      {
        id: 'postgresql-sql',
        name: 'PostgreSQL, Query Optimization & Indexing',
        category: 'Database Systems',
        marketDemand: 90,
        personalProficiency: 62,
        importance: 'essential',
        growthYoY: '+24%',
        medianSalaryImpact: '+$19,000',
        description: 'EXPLAIN ANALYZE, B-tree vs GIN indexes, partitioning, transaction isolation levels, and migration management.',
        recommendedLearningWeeks: 3,
        resources: [
          { type: 'documentation', title: 'Use The Index, Luke!', provider: 'Markus Winand', url: 'https://use-the-index-luke.com' }
        ]
      },
      {
        id: 'graphql-grpc',
        name: 'REST, GraphQL & gRPC API Engineering',
        category: 'API Protocols',
        marketDemand: 82,
        personalProficiency: 50,
        importance: 'high_growth',
        growthYoY: '+30%',
        medianSalaryImpact: '+$15,000',
        description: 'OpenAPI 3.1 specifications, Protocol Buffers, schema stitching, HTTP/2 streaming, and pagination contracts.',
        recommendedLearningWeeks: 3,
        resources: [
          { type: 'documentation', title: 'gRPC Architecture & Protocol Buffers', provider: 'CNCF', url: 'https://grpc.io' }
        ]
      },
      {
        id: 'testing-observability',
        name: 'Automated Testing, CI/CD & OpenTelemetry',
        category: 'Quality & Observability',
        marketDemand: 85,
        personalProficiency: 40,
        importance: 'high_growth',
        growthYoY: '+44%',
        medianSalaryImpact: '+$21,000',
        description: 'Playwright E2E, Vitest unit testing, GitHub Actions matrix runners, structured logging, and distributed tracing.',
        recommendedLearningWeeks: 4,
        resources: [
          { type: 'documentation', title: 'Playwright Best Practices', provider: 'Microsoft', url: 'https://playwright.dev' }
        ]
      }
    ]
  },
  {
    id: 'cloud-devops-architect',
    title: 'Cloud & DevOps Platform Engineer',
    category: 'Cloud Infrastructure',
    description: 'Architect resilient cloud infrastructure, automated GitOps pipelines, container clusters, and site reliability.',
    marketDemandIndex: 95,
    averageSalary: '$155,000 - $210,000',
    annualOpenings: '52,100',
    skills: [
      {
        id: 'kubernetes',
        name: 'Kubernetes & Container Orchestration',
        category: 'Infrastructure',
        marketDemand: 96,
        personalProficiency: 50,
        importance: 'essential',
        growthYoY: '+52%',
        medianSalaryImpact: '+$30,000',
        description: 'Pods, Deployments, StatefulSets, Ingress controllers, Helm charts, CRDs, and Operator patterns.',
        recommendedLearningWeeks: 6,
        resources: [
          { type: 'documentation', title: 'Kubernetes Official Tasks & Concepts', provider: 'CNCF', url: 'https://kubernetes.io/docs' },
          { type: 'certification', title: 'CKA: Certified Kubernetes Administrator', provider: 'Linux Foundation', url: 'https://cncf.io' }
        ]
      },
      {
        id: 'terraform-iac',
        name: 'Terraform & Infrastructure-as-Code',
        category: 'IaC & Automation',
        marketDemand: 93,
        personalProficiency: 55,
        importance: 'essential',
        growthYoY: '+46%',
        medianSalaryImpact: '+$24,000',
        description: 'Declarative state management, modular configuration, Terraform Cloud/Atlantis workflows, and drift detection.',
        recommendedLearningWeeks: 4,
        resources: [
          { type: 'documentation', title: 'Terraform Associate Certification Path', provider: 'HashiCorp', url: 'https://hashicorp.com' }
        ]
      },
      {
        id: 'aws-cloud',
        name: 'AWS / GCP Multi-Cloud Architecture',
        category: 'Cloud Providers',
        marketDemand: 92,
        personalProficiency: 65,
        importance: 'essential',
        growthYoY: '+30%',
        medianSalaryImpact: '+$22,000',
        description: 'VPC peering, IAM policies, auto-scaling groups, S3 tiering, RDS failover, and serverless compute.',
        recommendedLearningWeeks: 5,
        resources: [
          { type: 'certification', title: 'AWS Solutions Architect Associate', provider: 'Amazon Web Services', url: 'https://aws.amazon.com' }
        ]
      },
      {
        id: 'observability',
        name: 'Observability (Prometheus, Grafana, OpenTelemetry)',
        category: 'Reliability & SRE',
        marketDemand: 89,
        personalProficiency: 35,
        importance: 'high_growth',
        growthYoY: '+62%',
        medianSalaryImpact: '+$26,000',
        description: 'Metrics scraping, PromQL queries, dashboard alerts, distributed traces, and SLO/SLI error budgets.',
        recommendedLearningWeeks: 4,
        resources: [
          { type: 'documentation', title: 'OpenTelemetry Architecture & Instrumentation', provider: 'CNCF', url: 'https://opentelemetry.io' }
        ]
      },
      {
        id: 'gitops-cicd',
        name: 'GitOps (ArgoCD) & Enterprise CI/CD Pipelines',
        category: 'Delivery Systems',
        marketDemand: 87,
        personalProficiency: 42,
        importance: 'high_growth',
        growthYoY: '+58%',
        medianSalaryImpact: '+$20,000',
        description: 'Declarative continuous deployment, automated canary rollouts, artifact signing with Sigstore, and vulnerability scanning.',
        recommendedLearningWeeks: 3,
        resources: [
          { type: 'documentation', title: 'ArgoCD Declarative GitOps Guide', provider: 'Argo Project', url: 'https://argo-cd.readthedocs.io' }
        ]
      },
      {
        id: 'linux-networking',
        name: 'Linux Internals, eBPF & Cloud Networking',
        category: 'Core Systems',
        marketDemand: 88,
        personalProficiency: 60,
        importance: 'essential',
        growthYoY: '+35%',
        medianSalaryImpact: '+$18,000',
        description: 'Kernel namespaces, cgroups v2, IPTables/NFTables, DNS resolution debugging, and TCP congestion tuning.',
        recommendedLearningWeeks: 4,
        resources: [
          { type: 'documentation', title: 'Brendan Gregg Systems Performance', provider: 'Systems Perf', url: 'https://brendangregg.com' }
        ]
      }
    ]
  },
  {
    id: 'cybersecurity-analyst',
    title: 'Cybersecurity & SecOps Architect',
    category: 'Information Security',
    description: 'Fortify enterprise assets, implement zero-trust access control, mitigate threats, and audit cloud attack surfaces.',
    marketDemandIndex: 93,
    averageSalary: '$148,000 - $205,000',
    annualOpenings: '39,800',
    skills: [
      {
        id: 'cloud-security',
        name: 'Cloud Security Posture (CSPM & CWPP)',
        category: 'SecOps',
        marketDemand: 94,
        personalProficiency: 42,
        importance: 'essential',
        growthYoY: '+72%',
        medianSalaryImpact: '+$31,000',
        description: 'AWS Security Hub, misconfiguration audits, least privilege IAM, KMS envelope encryption, and container runtime guards.',
        recommendedLearningWeeks: 5,
        resources: [
          { type: 'documentation', title: 'CIS Benchmarks for Cloud Security', provider: 'CIS', url: 'https://cisecurity.org' }
        ]
      },
      {
        id: 'zero-trust',
        name: 'Zero-Trust Architecture & Identity (OIDC/SAML)',
        category: 'Identity & Access',
        marketDemand: 91,
        personalProficiency: 48,
        importance: 'essential',
        growthYoY: '+68%',
        medianSalaryImpact: '+$25,000',
        description: 'Context-aware authentication, mTLS mutual encryption, OAuth2 tokens, and fine-grained authorization.',
        recommendedLearningWeeks: 4,
        resources: [
          { type: 'documentation', title: 'NIST Zero Trust Architecture (SP 800-207)', provider: 'NIST', url: 'https://nist.gov' }
        ]
      },
      {
        id: 'threat-modeling',
        name: 'Threat Modeling & STRIDE Methodologies',
        category: 'Governance & Architecture',
        marketDemand: 86,
        personalProficiency: 35,
        importance: 'high_growth',
        growthYoY: '+45%',
        medianSalaryImpact: '+$19,000',
        description: 'Data flow diagrams, STRIDE threat trees, vulnerability CVSS scoring, and mitigation validation.',
        recommendedLearningWeeks: 3,
        resources: [
          { type: 'documentation', title: 'OWASP Threat Dragon & Modeling Guide', provider: 'OWASP', url: 'https://owasp.org' }
        ]
      },
      {
        id: 'pen-testing',
        name: 'Application Penetration Testing & OWASP Top 10',
        category: 'Offensive Security',
        marketDemand: 89,
        personalProficiency: 52,
        importance: 'essential',
        growthYoY: '+38%',
        medianSalaryImpact: '+$22,000',
        description: 'Burp Suite Pro, SQLi/SSRF exploitation, JWT forgery, API fuzzing, and cryptographic flaws.',
        recommendedLearningWeeks: 5,
        resources: [
          { type: 'course', title: 'PortSwigger Web Security Academy', provider: 'PortSwigger', url: 'https://portswigger.net/web-security' }
        ]
      },
      {
        id: 'siem-soar',
        name: 'SIEM & Threat Detection Engineering (Splunk/Elastic)',
        category: 'Incident Response',
        marketDemand: 85,
        personalProficiency: 30,
        importance: 'high_growth',
        growthYoY: '+54%',
        medianSalaryImpact: '+$23,000',
        description: 'Sigma rule writing, query alert tuning, automated playbook execution, and memory forensic triage.',
        recommendedLearningWeeks: 4,
        resources: [
          { type: 'documentation', title: 'Sigma Generic Signature Format', provider: 'SigmaHQ', url: 'https://github.com/SigmaHQ/sigma' }
        ]
      }
    ]
  },
  {
    id: 'data-engineer',
    title: 'Data & Analytics Systems Engineer',
    category: 'Data Platform',
    description: 'Construct resilient data pipelines, analytical warehouses, stream processing engines, and semantic metrics layers.',
    marketDemandIndex: 92,
    averageSalary: '$145,000 - $198,000',
    annualOpenings: '46,300',
    skills: [
      {
        id: 'dbt-snowflake',
        name: 'dbt Core & Modern Cloud Warehousing (Snowflake / BigQuery)',
        category: 'Data Modeling',
        marketDemand: 95,
        personalProficiency: 58,
        importance: 'essential',
        growthYoY: '+64%',
        medianSalaryImpact: '+$27,000',
        description: 'Incremental models, dimensional star schemas, data testing macros, and lineage documentation.',
        recommendedLearningWeeks: 4,
        resources: [
          { type: 'documentation', title: 'dbt Fundamentals & Best Practices', provider: 'dbt Labs', url: 'https://docs.getdbt.com' }
        ]
      },
      {
        id: 'apache-spark',
        name: 'Apache Spark & Distributed Compute (PySpark)',
        category: 'Batch Processing',
        marketDemand: 90,
        personalProficiency: 45,
        importance: 'essential',
        growthYoY: '+32%',
        medianSalaryImpact: '+$24,000',
        description: 'DAG execution graphs, data skew mitigation, partition tuning, broadcast joins, and Delta Lake format.',
        recommendedLearningWeeks: 5,
        resources: [
          { type: 'documentation', title: 'Apache Spark Performance Tuning Guide', provider: 'Apache', url: 'https://spark.apache.org' }
        ]
      },
      {
        id: 'orchestration',
        name: 'Pipeline Orchestration (Apache Airflow / Dagster)',
        category: 'Workflow Management',
        marketDemand: 88,
        personalProficiency: 62,
        importance: 'essential',
        growthYoY: '+38%',
        medianSalaryImpact: '+$18,000',
        description: 'DAG dependencies, dynamic task mapping, sensor hooks, backfilling, and idempotency guarantees.',
        recommendedLearningWeeks: 3,
        resources: [
          { type: 'documentation', title: 'Dagster Asset-Based Orchestration', provider: 'Dagster Project', url: 'https://dagster.io' }
        ]
      },
      {
        id: 'kafka-streaming',
        name: 'Real-Time Streaming (Kafka & Flink)',
        category: 'Stream Processing',
        marketDemand: 86,
        personalProficiency: 32,
        importance: 'high_growth',
        growthYoY: '+56%',
        medianSalaryImpact: '+$28,000',
        description: 'Event log offsets, consumer lag monitoring, schema registry evolution, and exactly-once semantics.',
        recommendedLearningWeeks: 5,
        resources: [
          { type: 'documentation', title: 'Confluent Kafka Definitive Guide', provider: 'Confluent', url: 'https://confluent.io' }
        ]
      },
      {
        id: 'data-quality',
        name: 'Data Observability & Contract Testing (Great Expectations)',
        category: 'Reliability',
        marketDemand: 82,
        personalProficiency: 38,
        importance: 'emerging',
        growthYoY: '+88%',
        medianSalaryImpact: '+$19,000',
        description: 'Schema assertion contracts, anomaly detection, statistical profiling, and automated alerts.',
        recommendedLearningWeeks: 3,
        resources: [
          { type: 'documentation', title: 'Great Expectations Data Docs', provider: 'Great Expectations', url: 'https://greatexpectations.io' }
        ]
      }
    ]
  }
];
