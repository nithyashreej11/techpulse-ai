import { User } from '../../models/User';
import { ModelRelease } from '../../models/ModelRelease';
import { Company } from '../../models/Company';
import { JobOpportunity } from '../../models/JobOpportunity';
import { LearningTopic } from '../../models/LearningTopic';
import { DailyDiscovery } from '../../models/DailyDiscovery';
import { UserProgress } from '../../models/UserProgress';

export async function seedInitialData(): Promise<void> {
  console.log('[Seed] Verifying initial system datasets...');

  // 1. Ensure Admin User
  const adminEmail = 'admin@techpulse.ai';
  let admin = await User.findOne({ email: adminEmail });
  if (!admin) {
    admin = await User.create({
      email: adminEmail,
      password: 'TechPulse2026!',
      name: 'Nithyashree J',
      role: 'admin',
      skills: ['Python', 'Java', 'C', 'React', 'Node.js', 'Express', 'MongoDB', 'MySQL', 'SQLite', 'Streamlit', 'Git/GitHub'],
      targetRoles: ['AI/ML Engineer', 'Software Engineer', 'GenAI Developer', 'Backend Engineer']
    });
    console.log('[Seed] Created default admin user: admin@techpulse.ai');
  }

  // Ensure UserProgress for admin
  let progress = await UserProgress.findOne({ userId: admin._id });
  if (!progress) {
    await UserProgress.create({
      userId: admin._id,
      completedTopics: ['rag-retrieval-augmented-generation'],
      completedDiscoveries: [],
      streakDays: 3,
      lastActiveDate: new Date().toISOString().split('T')[0]
    });
  }

  // 2. Seed Verified AI Models
  const modelsCount = await ModelRelease.countDocuments();
  if (modelsCount === 0) {
    await ModelRelease.insertMany([
      {
        name: 'DeepSeek-R1',
        developer: 'DeepSeek',
        releaseDate: new Date('2025-01-20'),
        version: '1.0',
        modalities: ['text->text'],
        contextWindow: '128K tokens',
        parametersCount: '671B (37B active MoE)',
        license: 'MIT (Open Weights)',
        apiAvailable: true,
        pricing: { inputPer1M: 0.55, outputPer1M: 2.19, currency: 'USD' },
        benchmarks: [
          { benchmarkName: 'AIME 2024 (Pass@1)', score: 79.8, metric: '%', verified: true },
          { benchmarkName: 'MATH-500', score: 97.3, metric: '%', verified: true },
          { benchmarkName: 'Codeforces Percentile', score: 96.3, metric: 'percentile', verified: true },
          { benchmarkName: 'MMLU', score: 90.8, metric: '%', verified: true }
        ],
        capabilities: ['Reinforcement Learning Reasoning', 'Complex Mathematics', 'Competitive Code Generation', 'Chain-of-Thought Reflection'],
        architecture: 'Multi-head Latent Attention (MLA) with DeepSeekMoE Sparse Architecture',
        officialAnnouncementUrl: 'https://github.com/deepseek-ai/DeepSeek-R1',
        paperUrl: 'https://arxiv.org/abs/2501.12948',
        huggingFaceUrl: 'https://huggingface.co/deepseek-ai/DeepSeek-R1'
      },
      {
        name: 'Claude 3.5 Sonnet',
        developer: 'Anthropic',
        releaseDate: new Date('2024-10-22'),
        version: 'v2',
        modalities: ['text->text', 'vision->text'],
        contextWindow: '200K tokens',
        parametersCount: 'Undisclosed',
        license: 'Proprietary API',
        apiAvailable: true,
        pricing: { inputPer1M: 3.00, outputPer1M: 15.00, currency: 'USD' },
        benchmarks: [
          { benchmarkName: 'SWE-bench Verified', score: 49.0, metric: '%', verified: true },
          { benchmarkName: 'HumanEval (0-shot)', score: 93.7, metric: '%', verified: true },
          { benchmarkName: 'MMLU (5-shot)', score: 88.7, metric: '%', verified: true },
          { benchmarkName: 'GPQA Diamond', score: 65.0, metric: '%', verified: true }
        ],
        capabilities: ['Computer Use (GUI Automation)', 'Artifacts Interactive Execution', 'Advanced Code Architecture', 'Complex Multimodal Reasoning'],
        architecture: 'Transformer with Anthropics constitutional RLHF & tool use optimizations',
        officialAnnouncementUrl: 'https://www.anthropic.com/news/claude-3-5-sonnet',
        paperUrl: 'https://www.anthropic.com/claude-3-5-model-card.pdf'
      },
      {
        name: 'GPT-4o',
        developer: 'OpenAI',
        releaseDate: new Date('2024-05-13'),
        version: '2024-08-06',
        modalities: ['text->text', 'audio->audio', 'vision->text'],
        contextWindow: '128K tokens',
        parametersCount: 'Undisclosed MoE',
        license: 'Proprietary API',
        apiAvailable: true,
        pricing: { inputPer1M: 2.50, outputPer1M: 10.00, currency: 'USD' },
        benchmarks: [
          { benchmarkName: 'MMLU', score: 88.7, metric: '%', verified: true },
          { benchmarkName: 'HumanEval', score: 90.2, metric: '%', verified: true },
          { benchmarkName: 'MGSM (Grade Math)', score: 90.5, metric: '%', verified: true },
          { benchmarkName: 'MathVista', score: 63.8, metric: '%', verified: true }
        ],
        capabilities: ['Native Omnimodal Processing (Audio/Vision/Text)', 'Real-time Voice Conversation', 'Structured Outputs (JSON Schema Strict)'],
        architecture: 'Single end-to-end trained multimodal Transformer',
        officialAnnouncementUrl: 'https://openai.com/index/hello-gpt-4o/',
        paperUrl: 'https://openai.com/index/gpt-4o-system-card/'
      },
      {
        name: 'Llama 3.3 70B Instruct',
        developer: 'Meta',
        releaseDate: new Date('2024-12-06'),
        version: '3.3',
        modalities: ['text->text'],
        contextWindow: '128K tokens',
        parametersCount: '70B Dense',
        license: 'Llama 3.3 Community License',
        apiAvailable: true,
        pricing: { inputPer1M: 0.59, outputPer1M: 0.79, currency: 'USD' },
        benchmarks: [
          { benchmarkName: 'MMLU', score: 88.6, metric: '%', verified: true },
          { benchmarkName: 'MATH-500', score: 70.0, metric: '%', verified: true },
          { benchmarkName: 'HumanEval', score: 89.0, metric: '%', verified: true },
          { benchmarkName: 'GPQA', score: 51.1, metric: '%', verified: true }
        ],
        capabilities: ['405B-level capabilities in 70B footprint', 'Multilingual Translation (8+ languages)', 'Tool calling & Function agent workflows'],
        architecture: 'Dense Auto-regressive Transformer with Grouped Query Attention (GQA)',
        officialAnnouncementUrl: 'https://ai.meta.com/blog/llama-3-3-70b-open-source/',
        paperUrl: 'https://arxiv.org/abs/2407.21783',
        huggingFaceUrl: 'https://huggingface.co/meta-llama/Llama-3.3-70B-Instruct'
      },
      {
        name: 'Qwen 2.5 72B Instruct',
        developer: 'Alibaba Qwen',
        releaseDate: new Date('2024-09-19'),
        version: '2.5',
        modalities: ['text->text'],
        contextWindow: '128K tokens',
        parametersCount: '72.7B',
        license: 'Apache 2.0',
        apiAvailable: true,
        pricing: { inputPer1M: 0.40, outputPer1M: 0.40, currency: 'USD' },
        benchmarks: [
          { benchmarkName: 'MMLU', score: 86.8, metric: '%', verified: true },
          { benchmarkName: 'MATH-500', score: 83.1, metric: '%', verified: true },
          { benchmarkName: 'HumanEval', score: 86.6, metric: '%', verified: true },
          { benchmarkName: 'LiveCodeBench', score: 35.5, metric: '%', verified: true }
        ],
        capabilities: ['Coding excellence', 'Mathematical theorem solving', 'Long-context document retrieval (up to 128K tokens)', 'Role-play'],
        architecture: 'Dense Transformer with SwiGLU activation and RoPE embeddings',
        officialAnnouncementUrl: 'https://qwenlm.github.io/blog/qwen2.5/',
        paperUrl: 'https://arxiv.org/abs/2412.15115',
        huggingFaceUrl: 'https://huggingface.co/Qwen/Qwen2.5-72B-Instruct'
      }
    ]);
    console.log('[Seed] Seeded verified AI model registry.');
  }

  // 3. Seed Verified Tech Companies
  const companiesCount = await Company.countDocuments();
  if (companiesCount === 0) {
    await Company.insertMany([
      {
        name: 'Google DeepMind',
        slug: 'google-deepmind',
        headquarters: 'London, UK & Mountain View, CA',
        foundedYear: 2010,
        overview: 'Google DeepMind is the premier AI research laboratory uniting DeepMind and Google Brain, driving breakthroughs from AlphaFold to Gemini.',
        products: ['Gemini 1.5 Pro / Flash', 'AlphaFold 3', 'AlphaCode', 'Imagen 3', 'Veo Video Generator'],
        engineeringAreas: ['Frontier Foundation Models', 'Reinforcement Learning', 'Structural Biology AI', 'Multimodal Architecture', 'TPU Infrastructure'],
        aiInitiatives: ['Gemini Ultra scaling', 'AI for Science & Materials Discovery', 'Responsible AI & Watermarking (SynthID)'],
        recentAnnouncements: [
          { headline: 'Gemini 2.0 Flash release with real-time multimodal streaming', date: '2024-12-11', url: 'https://blog.google/technology/ai/google-gemini-ai-update-december-2024/' },
          { headline: 'AlphaFold 3 open release for academic molecular biology', date: '2024-11-11', url: 'https://deepmind.google/discover/blog/alphafold-3-is-now-freely-available-for-scientists-globally/' }
        ],
        acquisitions: ['DeepMind (2014)'],
        researchHighlights: ['AlphaGo', 'Transformer Attention Paper (Vaswani et al.)', 'AlphaFold 1/2/3', 'Gemma Open Weights'],
        careersPageUrl: 'https://deepmind.google/careers/',
        engineeringBlogUrl: 'https://deepmind.google/research/'
      },
      {
        name: 'OpenAI',
        slug: 'openai',
        headquarters: 'San Francisco, CA',
        foundedYear: 2015,
        overview: 'OpenAI is an AI research and deployment company whose mission is to ensure that artificial general intelligence benefits all of humanity.',
        products: ['ChatGPT', 'GPT-4o', 'OpenAI o1 Reasoning Model', 'Sora Video', 'Whisper Speech Recognition'],
        engineeringAreas: ['Large-Scale RL Reasoning', 'Distributed Supercomputing (Microsoft Azure)', 'Post-Training Alignment', 'Real-Time Voice Systems'],
        aiInitiatives: ['Strawberry / o1 Reinforcement Learning Scaling', 'Autonomous Operator Agent', 'Safe Superalignment'],
        recentAnnouncements: [
          { headline: 'OpenAI o1 reasoning model released for coding and math', date: '2024-09-12', url: 'https://openai.com/index/introducing-openai-o1-preview/' },
          { headline: 'Operator autonomous browser agent preview', date: '2025-01-23', url: 'https://openai.com/index/introducing-operator/' }
        ],
        acquisitions: ['Rockset (2024)', 'Global Illumination (2023)'],
        researchHighlights: ['GPT 1-4 Series', 'CLIP', 'DALL-E', 'PPO Reinforcement Learning', 'o1 Chain-of-Thought RL'],
        careersPageUrl: 'https://openai.com/careers/',
        engineeringBlogUrl: 'https://openai.com/news/'
      },
      {
        name: 'Anthropic',
        slug: 'anthropic',
        headquarters: 'San Francisco, CA',
        foundedYear: 2021,
        overview: 'Anthropic is an AI safety and research company that builds reliable, interpretable, and steerable AI systems including Claude.',
        products: ['Claude 3.5 Sonnet', 'Claude 3.5 Haiku', 'Claude 3 Opus', 'Model Context Protocol (MCP)'],
        engineeringAreas: ['Mechanistic Interpretability', 'Constitutional AI', 'Model Context Protocol (MCP)', 'Computer Use GUI Automation'],
        aiInitiatives: ['Open-sourcing Model Context Protocol (MCP)', 'Dictionary Learning for Neural Interpretability', 'Autonomous Software Engineering'],
        recentAnnouncements: [
          { headline: 'Anthropic open-sources Model Context Protocol (MCP)', date: '2024-11-25', url: 'https://www.anthropic.com/news/model-context-protocol' },
          { headline: 'Claude 3.5 Computer Use public beta', date: '2024-10-22', url: 'https://www.anthropic.com/news/3-5-models-and-computer-use' }
        ],
        acquisitions: [],
        researchHighlights: ['Constitutional AI RL', 'Towards Monosemanticity in Transformers', 'Sleeper Agents Research'],
        careersPageUrl: 'https://www.anthropic.com/careers',
        engineeringBlogUrl: 'https://www.anthropic.com/research'
      },
      {
        name: 'NVIDIA',
        slug: 'nvidia',
        headquarters: 'Santa Clara, CA & Bengaluru, India',
        foundedYear: 1993,
        overview: 'NVIDIA invented the GPU and leads the global computing revolution powering accelerated AI training, inference, and physical robotics.',
        products: ['Blackwell B200 / GB200 NVL72', 'Hopper H100 / H200', 'CUDA Toolkit', 'TensorRT-LLM', 'NIM Microservices', 'Nemotron Models'],
        engineeringAreas: ['High-Performance Computing', 'CUDA Kernel Optimization', 'NVLink Distributed Interconnect', 'Simulation & Omniverse', 'AI Foundry'],
        aiInitiatives: ['Blackwell Architecture deployment', 'Llama-Nemotron open reasoning weights', 'Physical AI & Project GR00T Humanoid Robotics'],
        recentAnnouncements: [
          { headline: 'NVIDIA Blackwell Ultra computing systems ramp', date: '2025-01-07', url: 'https://nvidianews.nvidia.com/' },
          { headline: 'Llama-3.1-Nemotron-70B-Reward model open-sourced', date: '2024-10-15', url: 'https://blogs.nvidia.com/blog/nemotron-reward-model/' }
        ],
        acquisitions: ['Run:ai (2024)', 'Mellanox (2020)'],
        researchHighlights: ['Tensor Cores', 'Megatron-LM', 'NVLink Switch Fabric', 'PhysX'],
        careersPageUrl: 'https://www.nvidia.com/en-in/about-nvidia/careers/',
        engineeringBlogUrl: 'https://developer.nvidia.com/blog/'
      }
    ]);
    console.log('[Seed] Seeded tech company intelligence directory.');
  }

  // 4. Seed Verified Career Intelligence Opportunities (India Focus: Bengaluru, Hyderabad, Remote)
  const jobsCount = await JobOpportunity.countDocuments();
  if (jobsCount === 0) {
    await JobOpportunity.insertMany([
      {
        company: 'Google India',
        title: 'Software Engineer, AI Infrastructure',
        roleCategory: 'AI/ML',
        location: 'Bengaluru, Karnataka, India',
        workplaceType: 'Hybrid',
        experienceLevel: 'Entry-Level / Graduate',
        requiredSkills: ['C++', 'Python', 'Distributed Systems', 'Data Structures & Algorithms', 'TensorFlow/JAX'],
        eligibility: 'B.Tech/M.Tech in Computer Science or related STEM field with strong DSA foundation',
        applicationDeadline: 'Rolling Basis 2025/2026',
        officialApplicationLink: 'https://www.google.com/about/careers/applications/jobs/results/?location=Bengaluru%2C%20India',
        sourceVerified: true,
        isActive: true
      },
      {
        company: 'Microsoft India',
        title: 'Software Engineer - Azure Core / GenAI Services',
        roleCategory: 'Backend',
        location: 'Hyderabad, Telangana, India',
        workplaceType: 'Hybrid',
        experienceLevel: 'Entry-Level / Graduate',
        requiredSkills: ['C#', 'Java', 'Python', 'REST APIs', 'Cloud Computing (Azure)', 'Microservices Architecture'],
        eligibility: 'B.Tech in CSE / IT / ECE, graduating 2025/2026',
        applicationDeadline: 'Rolling Basis',
        officialApplicationLink: 'https://careers.microsoft.com/v2/global/en/home.html',
        sourceVerified: true,
        isActive: true
      },
      {
        company: 'NVIDIA India',
        title: 'System Software Engineer - Deep Learning & CUDA',
        roleCategory: 'Software Engineering',
        location: 'Bengaluru, Karnataka, India',
        workplaceType: 'On-site',
        experienceLevel: 'Entry-Level / Graduate',
        requiredSkills: ['C/C++', 'Linux Kernel / Drivers', 'CUDA Programming', 'Computer Architecture', 'Operating Systems'],
        eligibility: 'Bachelor or Master in CSE/ECE with deep understanding of memory management and concurrency',
        applicationDeadline: 'Active Opening',
        officialApplicationLink: 'https://nvidia.wd5.myworkdayjobs.com/NVIDIAExternalCareerSite',
        sourceVerified: true,
        isActive: true
      },
      {
        company: 'Amazon India',
        title: 'Software Development Engineer I (SDE-1)',
        roleCategory: 'Full-Stack',
        location: 'Bengaluru / Hyderabad, India',
        workplaceType: 'Hybrid',
        experienceLevel: 'Entry-Level / Graduate',
        requiredSkills: ['Java', 'Python', 'OOP', 'System Design Basics', 'SQL / NoSQL Databases', 'AWS Services'],
        eligibility: 'Graduating engineering students with strong coding fundamentals and CS concepts',
        applicationDeadline: 'Rolling Admissions',
        officialApplicationLink: 'https://www.amazon.jobs/en/job_categories/software-development',
        sourceVerified: true,
        isActive: true
      },
      {
        company: 'Postman',
        title: 'Associate Backend Engineer (API Platform)',
        roleCategory: 'Backend',
        location: 'Bengaluru, India (Hybrid)',
        workplaceType: 'Hybrid',
        experienceLevel: 'Entry-Level / Graduate',
        requiredSkills: ['Node.js', 'TypeScript', 'Express', 'Redis', 'PostgreSQL', 'Docker', 'API Design'],
        eligibility: 'CS undergraduate or recent graduate with passion for developer tooling and web protocols',
        applicationDeadline: 'Active Hiring',
        officialApplicationLink: 'https://www.postman.com/company/careers/',
        sourceVerified: true,
        isActive: true
      }
    ]);
    console.log('[Seed] Seeded verified India career intelligence listings.');
  }

  // 5. Seed 11-Pillar Technical Learning Hub Topics
  const topicsCount = await LearningTopic.countDocuments();
  if (topicsCount === 0) {
    await LearningTopic.insertMany([
      {
        slug: 'rag-retrieval-augmented-generation',
        title: 'Retrieval-Augmented Generation (RAG)',
        category: 'AI/GenAI',
        subcategory: 'Generative AI Architecture',
        definition: 'Retrieval-Augmented Generation (RAG) is an architectural pattern that combines an external retrieval mechanism with an LLM generator to ground responses in external dynamic data.',
        whyItExists: 'LLMs suffer from static knowledge cutoff dates, domain-specific ignorance, and hallucinations when recalling precise factual details.',
        problemItSolves: 'RAG eliminates the immense cost and latency of retraining/fine-tuning models while solving hallucination and providing verifiable source attribution.',
        howItWorksInternally: `RAG operates across two pipelines:
1. Ingestion Pipeline: Unstructured documents are parsed, chunked with overlapping windows (e.g. 512 tokens with 50-token stride), passed through an embedding model (e.g. text-embedding-3-small) to generate high-dimensional vectors (e.g. 1536-d), and indexed in a vector database using Approximate Nearest Neighbor (HNSW/IVFFlat).
2. Query Pipeline: A user query is embedded into the same vector space. A similarity search (Cosine similarity / dot product) retrieves Top-K chunks. These retrieved context chunks are packed into a prompt template alongside the user question and dispatched to the LLM.`,
        architectureDiagramMermaid: `graph LR
    User[User Query] --> Embed[Embedding Model]
    Embed --> VectorDB[(Vector DB: Pinecone/Milvus)]
    Doc[Source Docs] --> Chunk[Chunking & Embedding] --> VectorDB
    VectorDB --> TopK[Top-K Relevant Chunks]
    TopK --> PromptEngine[Prompt Augmentation]
    User --> PromptEngine
    PromptEngine --> LLM[LLM: Groq / Llama]
    LLM --> Response[Grounded Answer + Citations]`,
        practicalExamples: `\`\`\`typescript
import { Pinecone } from '@pinecone-database/pinecone';
import Groq from 'groq-sdk';

async function executeRAGQuery(userQuestion: string): Promise<string> {
  const queryEmbedding = await getEmbedding(userQuestion);
  const pinecone = new Pinecone();
  const index = pinecone.Index('techpulse-kb');
  
  const queryResponse = await index.query({
    vector: queryEmbedding,
    topK: 3,
    includeMetadata: true
  });

  const contextText = queryResponse.matches.map(m => m.metadata?.text).join('\\n---\\n');

  const groq = new Groq();
  const completion = await groq.chat.completions.create({
    model: 'openai/gpt-oss-120b',
    messages: [
      { role: 'system', content: \`You are an expert assistant. Answer strictly based on the context:\\n\${contextText}\` },
      { role: 'user', content: userQuestion }
    ]
  });

  return completion.choices[0].message.content || '';
}
\`\`\``,
        industryUseCases: [
          'Enterprise internal knowledge bases (Slack/Notion search)',
          'Financial compliance & SEC 10-K filing analysis',
          'Customer support automated resolution agents',
          'Legal contract review and clause citation'
        ],
        advantages: [
          'Zero retraining or GPU fine-tuning required',
          'Instant updates by adding/removing vector records',
          'Explicit citations and hallucination mitigation',
          'Fine-grained role-based document access control'
        ],
        limitations: [
          'Chunking strategy critically affects recall (context fragmentation)',
          'Vector similarity alone does not understand semantic negation without reranking',
          'Latency overhead of dual embedding and retrieval round-trips'
        ],
        relatedConcepts: ['Dense Retrieval', 'HNSW Indexing', 'Cross-Encoder Rerankers', 'Hybrid BM25 Search', 'Context Window Packing'],
        interviewQuestions: [
          {
            question: 'What is the difference between Fine-Tuning and RAG, and when should you choose each?',
            answer: 'Fine-tuning modifies model weights to alter style, syntax, and task-specific patterns (e.g. medical terminology, SQL generation). RAG provides external dynamic factual knowledge without modifying weights. Choose RAG for dynamic data, verifiable sources, and low cost; choose fine-tuning for specialized tone, grammar, or domain alignment.',
            difficulty: 'Intermediate'
          },
          {
            question: 'Explain the "Lost in the Middle" phenomenon in long-context RAG.',
            answer: 'LLMs exhibit positional bias where information placed at the very beginning or end of a large context prompt is recalled with much higher accuracy than information buried in the middle. RAG systems counter this using re-ranking models (like Cohere Rerank) to place the most critical chunks at the periphery.',
            difficulty: 'Advanced'
          }
        ],
        learningResources: [
          { title: 'Lewis et al. (2020) Original RAG Paper', url: 'https://arxiv.org/abs/2005.11401', type: 'Paper' },
          { title: 'Pinecone Learning Center: All About RAG', url: 'https://www.pinecone.io/learn/retrieval-augmented-generation/', type: 'Tutorial' }
        ],
        levels: {
          beginner: {
            summary: 'RAG is like an open-book exam for AI: instead of guessing from memory, the AI searches a book first and reads the exact answer.',
            depthExplanation: 'When you ask a standard AI a question, it relies solely on what it learned during training months ago. With RAG, the AI looks up the newest files in a database, extracts the relevant sentences, and uses them to write an accurate answer.',
            keyTakeaway: 'RAG gives AI fresh memory and stops hallucination without expensive retraining.'
          },
          intermediate: {
            summary: 'A two-stage architecture: semantic similarity search via vector embeddings followed by context-augmented prompt synthesis.',
            depthExplanation: 'Documents are transformed into dense vector representations. A query vector is matched against these using cosine similarity. The top-ranked text segments are dynamically injected into the system prompt to constrain the generative model.',
            keyTakeaway: 'The effectiveness of RAG depends heavily on chunk size, embedding quality, and prompt engineering.'
          },
          advanced: {
            summary: 'Production RAG requires Advanced RAG: query rewriting, hybrid sparse/dense search, reciprocal rank fusion, and cross-encoder reranking.',
            depthExplanation: 'Basic naive RAG suffers from low precision. Production architectures implement HyDE (Hypothetical Document Embeddings), Parent-Child chunking, semantic routing, and post-retrieval cross-encoder rerankers to maximize Recall@K and MRR (Mean Reciprocal Rank).',
            keyTakeaway: 'Advanced RAG mitigates vector search blindspots using hybrid retrieval and re-ranking pipelines.'
          }
        },
        orderIndex: 1
      },
      {
        slug: 'mcp-model-context-protocol',
        title: 'Model Context Protocol (MCP)',
        category: 'AI/GenAI',
        subcategory: 'AI Agent Protocols',
        definition: 'Model Context Protocol (MCP) is an open standard created by Anthropic that provides a unified, secure JSON-RPC interface for LLMs to access tools, resources, and data stores.',
        whyItExists: 'Every LLM tool integration historically used bespoke, brittle API wrappers. Developing integrations across dozens of tools resulted in an M x N combinatorial explosion.',
        problemItSolves: 'MCP standardizes how applications provide context to LLMs, turning custom one-off tool connections into universal, reusable client-server protocols (analogous to the Language Server Protocol / LSP for IDEs).',
        howItWorksInternally: `MCP uses a client-host-server architecture over JSON-RPC 2.0 (transported via stdio or Server-Sent Events/SSE):
1. Host: The AI application (e.g. Claude Desktop, TechPulse AI, Cursor).
2. MCP Client: Maintains 1:1 connections with servers inside the host.
3. MCP Server: Lightweight program exposing three primitives:
   - Resources: File-like data readable by the model (e.g., database schemas, git diffs).
   - Prompts: Pre-defined prompt workflows and templates.
   - Tools: Callable functions with JSON Schema parameters that perform actions (e.g., execute SQL, fetch API, run bash).`,
        architectureDiagramMermaid: `flowchart LR
    Host["Host Application (TechPulse / Claude)"]
    subgraph HostInternal ["Host Context"]
        LLM["AI Model (Groq)"]
        Client["MCP Client Engine"]
    end
    Server1["MCP Server: GitHub"]
    Server2["MCP Server: Postgres DB"]
    Server3["MCP Server: Local Filesystem"]

    Host --> Client
    Client <-->|stdio / SSE| Server1
    Client <-->|stdio / SSE| Server2
    Client <-->|stdio / SSE| Server3
    Client --> LLM`,
        practicalExamples: `\`\`\`typescript
import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { CallToolRequestSchema, ListToolsRequestSchema } from '@modelcontextprotocol/sdk/types.js';

const server = new Server({ name: 'techpulse-mcp', version: '1.0.0' }, { capabilities: { tools: {} } });

server.setRequestHandler(ListToolsRequestSchema, async () => ({
  tools: [
    {
      name: 'fetch_tech_metrics',
      description: 'Fetch real-time metrics for a framework or repo',
      inputSchema: {
        type: 'object',
        properties: { repoName: { type: 'string' } },
        required: ['repoName']
      }
    }
  ]
}));
\`\`\``,
        industryUseCases: [
          'IDE development assistants querying live Postgres databases',
          'Customer service bots invoking authenticated Stripe refunds',
          'Autonomous DevOps agents reading Kubernetes cluster state'
        ],
        advantages: [
          'Universal plug-and-play standard: write once, use in any MCP-compliant client',
          'Strict parameter validation using JSON Schema',
          'Clear security boundary: servers isolate credentials and run as isolated processes'
        ],
        limitations: [
          'Emerging specification (released late 2024)',
          'Requires local process management or secure remote SSE proxies'
        ],
        relatedConcepts: ['Language Server Protocol (LSP)', 'Function Calling', 'JSON-RPC 2.0', 'Tool Use', 'AI Agents'],
        interviewQuestions: [
          {
            question: 'What is Model Context Protocol and how does it compare to OpenAI Function Calling?',
            answer: 'OpenAI Function Calling specifies how a model formats tool arguments in JSON. MCP is a higher-level standardized protocol that specifies how tool servers advertise capabilities, discover tools, stream resources, and communicate bidirectionally with host applications across transports like stdio and SSE.',
            difficulty: 'Intermediate'
          }
        ],
        learningResources: [
          { title: 'Anthropic Official MCP Specification', url: 'https://modelcontextprotocol.io/', type: 'Documentation' }
        ],
        levels: {
          beginner: {
            summary: 'MCP is like a USB cable for AI: a universal plug that lets AI connect to any database, file, or software tool effortlessly.',
            depthExplanation: 'Before MCP, connecting AI to GitHub, Slack, and your database required building custom code for each. MCP provides a single universal standard so any tool can talk to any AI.',
            keyTakeaway: 'MCP turns custom AI integrations into universal plug-and-play connectors.'
          },
          intermediate: {
            summary: 'A client-server protocol over JSON-RPC 2.0 standardizing tools, resources, and prompt templates.',
            depthExplanation: 'MCP clients run inside host apps and negotiate capabilities with independent MCP servers via stdio or SSE streams, validating arguments using JSON Schema.',
            keyTakeaway: 'Decouples LLM application logic from third-party data integrations.'
          },
          advanced: {
            summary: 'Enables decentralized context graphs and multi-agent coordination with strict capability negotiation.',
            depthExplanation: 'Implements full lifecycle initialization, notifications, progress tracking, and dynamic resource subscriptions allowing agents to observe environment changes in real time.',
            keyTakeaway: 'The foundational architectural layer for autonomous agent tool interoperability.'
          }
        },
        orderIndex: 2
      },
      {
        slug: 'system-design-microservices-caching',
        title: 'System Design: Distributed Caching & Redis',
        category: 'System Design',
        subcategory: 'Scalability & Performance',
        definition: 'Distributed Caching is an architecture where high-frequency in-memory stores (e.g., Redis, Memcached) are deployed across nodes to provide sub-millisecond data retrieval and reduce primary database load.',
        whyItExists: 'Relational databases and disk I/O are the primary latency bottlenecks in web applications handling millions of requests per second.',
        problemItSolves: 'Prevents database connection pool exhaustion, eliminates repeated heavy queries, and drops read latencies from 50ms+ to <2ms.',
        howItWorksInternally: `Redis stores key-value pairs in memory using hash tables with O(1) average lookup.
Caching Patterns:
1. Cache-Aside (Lazy Loading): App checks cache. If cache miss, reads DB, writes to cache with TTL, and returns data.
2. Write-Through: App writes to cache; cache writes synchronously to DB.
3. Write-Behind (Write-Back): App writes to cache; cache batches writes asynchronously to DB.
Eviction Policies: LRU (Least Recently Used), LFU (Least Frequently Used), TTL-based expiration.`,
        architectureDiagramMermaid: `sequenceDiagram
    autonumber
    Client->>AppServer: GET /api/news/:id
    AppServer->>RedisCache: GET news:id
    alt Cache Hit
        RedisCache-->>AppServer: Return cached JSON (<1ms)
    else Cache Miss
        RedisCache-->>AppServer: Key not found (null)
        AppServer->>PrimaryDB: SELECT * FROM articles WHERE id = :id
        PrimaryDB-->>AppServer: Return Article Record
        AppServer->>RedisCache: SETEX news:id 3600 (Cached with 1hr TTL)
    end
    AppServer-->>Client: 200 OK (Article Data)`,
        practicalExamples: `\`\`\`typescript
import Redis from 'ioredis';

const redis = new Redis(process.env.REDIS_URL || 'redis://localhost:6379');

export async function getCachedArticle(articleId: string) {
  const cacheKey = \`article:\${articleId}\`;
  
  // 1. Check cache
  const cached = await redis.get(cacheKey);
  if (cached) {
    return JSON.parse(cached);
  }
  
  // 2. Cache miss: Fetch from MongoDB
  const article = await Article.findById(articleId).lean();
  if (!article) return null;
  
  // 3. Populate cache with 1-hour expiration
  await redis.setex(cacheKey, 3600, JSON.stringify(article));
  return article;
}
\`\`\``,
        industryUseCases: [
          'Session store for distributed authentication (JWT blacklist, user sessions)',
          'High-throughput leaderboards and counters (Redis Sorted Sets / ZSET)',
          'Rate limiting token buckets (sliding window log)'
        ],
        advantages: ['Sub-millisecond latency', 'Massive read scalability', 'Reduces database compute costs'],
        limitations: ['Cache invalidation complexity', 'Cache stampede (thundering herd)', 'Data inconsistency risk'],
        relatedConcepts: ['Cache Stampede', 'Cache Penetration', 'Bloom Filters', 'Consistent Hashing', 'LRU Eviction'],
        interviewQuestions: [
          {
            question: 'How do you handle Cache Stampede (Thundering Herd) when a hot key expires?',
            answer: 'Techniques include: 1) Mutex / Distributed Lock (only one worker queries the DB while others wait or return stale data), 2) Early Recomputation / Probabilistic Early Expiration (XFetch algorithm), 3) Background cron refresh before TTL expiration.',
            difficulty: 'Advanced'
          }
        ],
        learningResources: [
          { title: 'Redis Official Architecture Documentation', url: 'https://redis.io/docs/', type: 'Documentation' }
        ],
        levels: {
          beginner: {
            summary: 'Caching is keeping a quick-reference notebook on your desk so you do not have to walk to the library archive every time.',
            depthExplanation: 'Disk databases are slow. In-memory caches like Redis store frequently viewed data directly in RAM so users get answers instantly.',
            keyTakeaway: 'RAM is thousands of times faster than hard drives.'
          },
          intermediate: {
            summary: 'In-memory key-value data store used with Cache-Aside pattern and TTLs to prevent database overload.',
            depthExplanation: 'Applications inspect Redis first. On miss, they query PostgreSQL/MongoDB, cache the result with a Time-To-Live (TTL), and respond.',
            keyTakeaway: 'Always configure TTLs and eviction policies to prevent out-of-memory errors.'
          },
          advanced: {
            summary: 'Distributed caching involves consistent hashing, cache coherence, replication topologies, and sentinel clustering.',
            depthExplanation: 'Ensures high availability using Redis Sentinel or Redis Cluster with master-replica replication, Raft-like failover, and pipelining.',
            keyTakeaway: 'Cache invalidation and handling thundering herds are the hardest problems in distributed caching.'
          }
        },
        orderIndex: 3
      }
    ]);
    console.log('[Seed] Seeded 11-pillar technical learning hub curriculum.');
  }

  // 6. Seed Daily Discovery ("Discover Something New")
  const discoveryCount = await DailyDiscovery.countDocuments();
  if (discoveryCount === 0) {
    const today = new Date().toISOString().split('T')[0];
    await DailyDiscovery.create({
      slug: 'deepseek-mla-multi-head-latent-attention',
      title: 'Multi-Head Latent Attention (MLA) Architecture',
      category: 'AI / Model Architecture',
      targetDate: today,
      shortIntro: 'Multi-Head Latent Attention (MLA) is the breakthrough attention mechanism powering DeepSeek-V2, V3, and R1, enabling massive KV cache compression without sacrificing model quality.',
      problemItSolves: 'In standard Multi-Head Attention (MHA), the Key-Value (KV) cache grows linearly with context length and batch size, saturating GPU High Bandwidth Memory (HBM) and bottlenecking inference throughput.',
      howItWorks: 'MLA projects Key and Value vectors into a low-dimensional compressed latent space during storage in the KV cache, decompressing them on-the-fly during attention calculation. This achieves a 93.3% KV cache compression ratio compared to standard MHA.',
      architectureWorkflow: `\`\`\`mermaid
graph LR
    HiddenState[Input Hidden State h_t] --> DownProj[Down-Projection Matrix W_DKV]
    DownProj --> Latent[Compressed Latent Vector c_t_KV (512-dim)]
    Latent --> Cache[(Inference KV Cache - 93% Smaller)]
    Cache --> UpProj[Up-Projection W_UK & W_UV]
    UpProj --> Attention[Multi-Head Attention Computation]
\`\`\``,
      realWorldApplications: [
        'Cost-effective 128K context reasoning in DeepSeek-R1',
        'High-concurrency LLM inference hosting with 5x higher throughput per GPU node',
        'Edge device execution of large MoE models with constrained VRAM'
      ],
      practicalExample: `\`\`\`python
# Conceptual Low-Rank Latent Compression in MLA
import torch
import torch.nn as nn

class MultiHeadLatentAttention(nn.Module):
    def __init__(self, d_model=4096, d_latent=512, n_heads=16, d_head=128):
        super().__init__()
        # Down-projection compresses K and V into low-rank latent vector
        self.w_dkv = nn.Linear(d_model, d_latent, bias=False)
        # Up-projection restores full multi-head dimension during computation
        self.w_uk = nn.Linear(d_latent, n_heads * d_head, bias=False)
        self.w_uv = nn.Linear(d_latent, n_heads * d_head, bias=False)
        
    def forward(self, h):
        c_kv = self.w_dkv(h) # Stored in KV Cache (only 512-d instead of 2048-d!)
        k = self.w_uk(c_kv)
        v = self.w_uv(c_kv)
        return k, v
\`\`\``,
      toolsToExplore: [
        { name: 'DeepSeek-V3 Technical Report', url: 'https://arxiv.org/abs/2412.19437', description: 'Complete mathematical specification of MLA and DeepSeekMoE' },
        { name: 'vLLM DeepSeek Support', url: 'https://docs.vllm.ai/', description: 'Inference engine optimizing MLA kernels on CUDA' }
      ],
      quizQuestions: [
        {
          question: 'What is the primary bottleneck that Multi-Head Latent Attention (MLA) addresses in LLM inference?',
          options: [
            'Training dataset tokenization speed',
            'KV Cache memory footprint in GPU VRAM during long-context generation',
            'Floating-point quantization precision loss in weights',
            'Model checkpoint saving latency on disk'
          ],
          correctOptionIndex: 1,
          explanation: 'Standard MHA requires storing large key-value vectors for every token in GPU memory (KV cache). MLA compresses these into low-rank latent representations, cutting KV cache size by over 90%.'
        },
        {
          question: 'How does MLA handle Key and Value vectors during inference cache storage?',
          options: [
            'It discards all Key vectors and only keeps Values',
            'It stores only the compressed low-rank latent vector in the cache and up-projects dynamically',
            'It saves them to disk using SSD swap',
            'It truncates the context window to 2,048 tokens'
          ],
          correctOptionIndex: 1,
          explanation: 'MLA projects the KV vectors down to a compact latent vector (e.g. 512 dimensions) and stores only this vector in the KV cache, up-projecting on-the-fly during matrix multiplication.'
        },
        {
          question: 'Which cutting-edge model series popularized the use of Multi-Head Latent Attention in 2024–2025?',
          options: [
            'OpenAI GPT-2',
            'DeepSeek (DeepSeek-V2, V3, and R1)',
            'BERT Base',
            'Original Transformer (2017)'
          ],
          correctOptionIndex: 1,
          explanation: 'DeepSeek developed and pioneered MLA across DeepSeek-V2, V3, and R1, enabling state-of-the-art inference efficiency.'
        }
      ],
      interviewQuestions: [
        {
          question: 'How does Multi-Head Latent Attention (MLA) differ from Grouped-Query Attention (GQA)?',
          answer: 'GQA groups multiple Query heads to share a single Key/Value head, reducing the number of KV heads by a fixed ratio (e.g. 8:1 in Llama 3). MLA instead uses low-rank latent matrix decomposition (Down-projection + Up-projection), allowing all Query heads to maintain individual attention representations while storing a compressed latent representation, preserving higher model expressive capacity at comparable or better compression ratios.'
        }
      ]
    });
    console.log('[Seed] Seeded daily discovery lesson with 3-question interactive quiz.');
  }

  console.log('[Seed] System dataset verification and seeding complete.');
}
