// Diagram data for the featured projects. Every node, edge and step is taken from
// the project's own docs (linked in `sources`). Repo-declared gaps are kept in `caveat`.

export const NODE_WIDTH = 200;
export const NODE_HEIGHT = 64;

const ORDERFLOW = 'https://github.com/Arunan22110249/OrderFlow/blob/main/docs';
const AGENTOS = 'https://github.com/Arunan22110249/AgentOS/blob/main/docs';
const ATLAS = 'https://github.com/Arunan22110249/ATLAS/blob/main/docs';

export const ARCHITECTURE = [
  {
    project: 'OrderFlow',
    summary:
      'Modular monolith with domain boundaries. PostgreSQL is the source of truth, and a transactional outbox publishes events to Kafka.',
    sources: [
      { label: 'SYSTEM-DESIGN.md', url: `${ORDERFLOW}/SYSTEM-DESIGN.md` },
      { label: 'SEQUENCE-DIAGRAMS.md', url: `${ORDERFLOW}/SEQUENCE-DIAGRAMS.md` },
    ],
    caveat: 'Benchmarks are marked pending in the repo, so no performance numbers are shown here.',
    flow: {
      width: 900,
      height: 380,
      nodes: [
        { id: 'client', label: 'Client', sub: 'Browser (React)', x: 150, y: 190, kind: 'client' },
        { id: 'api', label: 'Order API', sub: 'Spring Boot · /api/v1', x: 450, y: 190, kind: 'service' },
        { id: 'redis', label: 'Redis', sub: 'cache-aside · rate limiting', x: 150, y: 70, kind: 'store' },
        { id: 'payment', label: 'Payment simulator', sub: 'deterministic outcomes', x: 750, y: 70, kind: 'service' },
        { id: 'pg', label: 'PostgreSQL', sub: 'orders · stock · outbox', x: 450, y: 310, kind: 'store' },
        { id: 'publisher', label: 'Outbox publisher', sub: 'polls pending rows', x: 750, y: 310, kind: 'service' },
        { id: 'kafka', label: 'Kafka', sub: 'order and payment events', x: 750, y: 190, kind: 'broker' },
      ],
      edges: [
        { from: 'client', to: 'api', label: 'HTTPS + JWT' },
        { from: 'api', to: 'redis', label: 'cache, rate limit' },
        { from: 'api', to: 'payment', label: 'authorize' },
        { from: 'api', to: 'pg', label: 'one tx: order + outbox row', anchor: 'start', labelDx: 10 },
        { from: 'pg', to: 'publisher', label: 'poll outbox' },
        { from: 'publisher', to: 'kafka', label: 'publish', anchor: 'start', labelDx: 10 },
      ],
    },
    sequences: [
      {
        title: 'Create order',
        note: 'The Idempotency-Key header is sent on the create call. Source: docs/SEQUENCE-DIAGRAMS.md.',
        participants: [
          { id: 'client', label: 'Client' },
          { id: 'api', label: 'Order API' },
          { id: 'inv', label: 'Inventory' },
          { id: 'pay', label: 'Payment' },
          { id: 'kafka', label: 'Kafka' },
          { id: 'notif', label: 'Notification' },
        ],
        messages: [
          { from: 'client', to: 'api', label: 'Create order (Idempotency-Key)' },
          { from: 'api', to: 'inv', label: 'Reserve stock' },
          { from: 'inv', to: 'api', label: 'Reserved', reply: true },
          { from: 'api', to: 'pay', label: 'Authorize payment' },
          { from: 'pay', to: 'api', label: 'Approved', reply: true },
          { from: 'api', to: 'kafka', label: 'Order confirmed event' },
          { from: 'kafka', to: 'notif', label: 'Notification request' },
          { from: 'notif', to: 'client', label: 'User notification', reply: true },
        ],
      },
      {
        title: 'Duplicate request',
        note: 'A repeated Idempotency-Key returns the stored response instead of creating a second order. Source: docs/SEQUENCE-DIAGRAMS.md.',
        participants: [
          { id: 'client', label: 'Client' },
          { id: 'api', label: 'Order API' },
          { id: 'pg', label: 'PostgreSQL' },
        ],
        messages: [
          { from: 'client', to: 'api', label: 'Duplicate create (same key)' },
          { from: 'api', to: 'pg', label: 'Check idempotency key' },
          { from: 'pg', to: 'api', label: 'Existing order found', reply: true },
          { from: 'api', to: 'client', label: 'Same response', reply: true },
        ],
      },
      {
        title: 'Stock conflict',
        note: 'A versioned update rejects a stale stock write, which prevents overselling under concurrency. Source: docs/SEQUENCE-DIAGRAMS.md.',
        participants: [
          { id: 'api', label: 'Order API' },
          { id: 'inv', label: 'Inventory' },
          { id: 'pg', label: 'PostgreSQL' },
        ],
        messages: [
          { from: 'api', to: 'inv', label: 'Attempt reservation' },
          { from: 'inv', to: 'pg', label: 'Update quantities' },
          { from: 'pg', to: 'inv', label: 'Optimistic lock conflict', reply: true },
          { from: 'inv', to: 'api', label: 'Reject with conflict', reply: true },
        ],
      },
    ],
  },
  {
    project: 'AgentOS',
    summary:
      'Durable DAG execution with checkpoint recovery. The API writes runs to PostgreSQL, Kafka carries commands and tasks, and the scheduler dispatches only nodes whose dependencies are complete.',
    sources: [{ label: 'ARCHITECTURE.md', url: `${AGENTOS}/ARCHITECTURE.md` }],
    caveat:
      'Kubernetes and Terraform are marked "structure ready, not deployed" in the repo. The scheduler runs on a fixed interval.',
    flow: {
      width: 900,
      height: 380,
      nodes: [
        { id: 'user', label: 'User / client', sub: 'REST · JWT', x: 150, y: 70, kind: 'client' },
        { id: 'api', label: 'FastAPI', sub: 'workflows · runs · approvals', x: 450, y: 70, kind: 'service' },
        { id: 'pg', label: 'PostgreSQL', sub: 'runs · state · checkpoints', x: 750, y: 70, kind: 'store' },
        { id: 'kafka', label: 'Kafka', sub: 'commands · tasks · results', x: 450, y: 190, kind: 'broker' },
        { id: 'scheduler', label: 'Scheduler', sub: 'dispatches ready nodes', x: 750, y: 190, kind: 'service' },
        { id: 'worker', label: 'Task workers', sub: 'execute · checkpoint · publish', x: 450, y: 310, kind: 'service' },
        { id: 'llm', label: 'LLM + tools', sub: 'agent loop · HTTP, calculator', x: 150, y: 310, kind: 'external' },
      ],
      edges: [
        { from: 'user', to: 'api', label: 'POST /runs' },
        { from: 'api', to: 'pg', label: 'persist run' },
        { from: 'api', to: 'kafka', label: 'workflow.commands', anchor: 'start', labelDx: 10 },
        { from: 'kafka', to: 'scheduler', label: 'commands, results', offset: -14 },
        { from: 'scheduler', to: 'kafka', label: 'node.tasks', offset: -14, labelDy: 22 },
        { from: 'scheduler', to: 'pg', label: 'read checkpoints', anchor: 'start', labelDx: 10 },
        { from: 'kafka', to: 'worker', label: 'node.tasks', offset: 16, anchor: 'end', labelDx: -10 },
        { from: 'worker', to: 'kafka', label: 'node.results', offset: 16, anchor: 'start', labelDx: 10 },
        { from: 'worker', to: 'llm', label: 'agent + tool calls' },
      ],
    },
    sequences: [
      {
        title: 'Run a node',
        note: 'The offset is committed only after the checkpoint and result event succeed, giving at-least-once delivery with idempotent handling. Source: docs/ARCHITECTURE.md.',
        participants: [
          { id: 'sched', label: 'Scheduler' },
          { id: 'pg', label: 'PostgreSQL' },
          { id: 'kafka', label: 'Kafka' },
          { id: 'worker', label: 'Worker' },
        ],
        messages: [
          { from: 'sched', to: 'pg', label: 'Load active runs and checkpoint' },
          { from: 'pg', to: 'sched', label: 'Completed node IDs', reply: true },
          { from: 'sched', to: 'kafka', label: 'Publish NodeTaskEvent' },
          { from: 'kafka', to: 'worker', label: 'Deliver task' },
          { from: 'worker', to: 'pg', label: 'Idempotency check (task_id, attempt)' },
          { from: 'worker', to: 'pg', label: 'Save node state and checkpoint' },
          { from: 'worker', to: 'kafka', label: 'Publish NodeResultEvent' },
          { from: 'worker', to: 'kafka', label: 'Commit offset (on success)' },
          { from: 'kafka', to: 'sched', label: 'Result updates ready nodes' },
        ],
      },
      {
        title: 'Crash recovery',
        note: 'Completed nodes are not re-executed. The docs describe a 30-second scheduler interval, which adds latency. Source: docs/ARCHITECTURE.md.',
        participants: [
          { id: 'worker', label: 'Worker' },
          { id: 'kafka', label: 'Kafka' },
          { id: 'sched', label: 'Scheduler' },
          { id: 'pg', label: 'PostgreSQL' },
        ],
        messages: [
          { from: 'worker', to: 'pg', label: 'Restart: load latest checkpoint' },
          { from: 'kafka', to: 'worker', label: 'Consumer rebalances' },
          { from: 'sched', to: 'pg', label: 'Read completed node IDs' },
          { from: 'pg', to: 'sched', label: 'Checkpoint state', reply: true },
          { from: 'sched', to: 'kafka', label: 'Dispatch ready nodes only' },
          { from: 'kafka', to: 'worker', label: 'Run remaining nodes' },
        ],
      },
    ],
  },
  {
    project: 'ATLAS',
    summary:
      'Multi-tenant RAG. Uploads go to object storage and a Kafka-driven worker pool. Queries run hybrid retrieval over Qdrant and BM25 before generation with citations.',
    sources: [{ label: 'ARCHITECTURE.md', url: `${ATLAS}/ARCHITECTURE.md` }],
    caveat:
      'The README marks PDF and DOCX parsing as a placeholder, and integration paths are unverified without the full Docker stack.',
    flow: {
      width: 900,
      height: 380,
      nodes: [
        { id: 'ui', label: 'Client / React UI', sub: 'JWT, tenant-scoped', x: 150, y: 70, kind: 'client' },
        { id: 'api', label: 'FastAPI', sub: 'auth · documents · RAG', x: 450, y: 70, kind: 'service' },
        { id: 'minio', label: 'MinIO / S3', sub: 'files by tenant prefix', x: 750, y: 70, kind: 'store' },
        { id: 'redis', label: 'Redis', sub: 'tenant-scoped cache', x: 150, y: 190, kind: 'store' },
        { id: 'kafka', label: 'Kafka', sub: 'ingestion events', x: 450, y: 190, kind: 'broker' },
        { id: 'pg', label: 'PostgreSQL', sub: 'metadata · jobs · status', x: 750, y: 190, kind: 'store' },
        { id: 'worker', label: 'Ingestion workers', sub: 'parse · chunk · embed', x: 450, y: 310, kind: 'service' },
        { id: 'qdrant', label: 'Qdrant', sub: 'vector index', x: 150, y: 310, kind: 'store' },
      ],
      edges: [
        { from: 'ui', to: 'api', label: 'HTTPS + JWT' },
        { from: 'api', to: 'minio', label: 'upload file' },
        { from: 'api', to: 'pg', label: 'create job (QUEUED)' },
        { from: 'api', to: 'kafka', label: 'enqueue', anchor: 'start', labelDx: 10 },
        { from: 'api', to: 'redis', label: 'cache lookup' },
        { from: 'kafka', to: 'worker', label: 'consume', anchor: 'start', labelDx: 10 },
        { from: 'worker', to: 'qdrant', label: 'upsert vectors' },
      ],
    },
    sequences: [
      {
        title: 'Document ingestion',
        note: 'Parse, chunk and embed run between fetch and upsert. Failures retry with backoff, then go to a dead-letter queue and FAILED status. PDF and DOCX parsing is a placeholder in the README. Source: docs/ARCHITECTURE.md.',
        participants: [
          { id: 'client', label: 'Client' },
          { id: 'api', label: 'API' },
          { id: 'minio', label: 'MinIO' },
          { id: 'pg', label: 'PostgreSQL' },
          { id: 'kafka', label: 'Kafka' },
          { id: 'worker', label: 'Worker' },
          { id: 'qdrant', label: 'Qdrant' },
        ],
        messages: [
          { from: 'client', to: 'api', label: 'POST /documents/upload' },
          { from: 'api', to: 'minio', label: 'Store file' },
          { from: 'api', to: 'pg', label: 'Create document + job' },
          { from: 'api', to: 'kafka', label: 'Ingestion message' },
          { from: 'kafka', to: 'worker', label: 'Consume' },
          { from: 'worker', to: 'minio', label: 'Fetch file' },
          { from: 'worker', to: 'qdrant', label: 'Upsert embeddings' },
          { from: 'worker', to: 'pg', label: 'Update status' },
          { from: 'worker', to: 'kafka', label: 'Commit offset' },
        ],
      },
      {
        title: 'Query (cache miss)',
        note: 'Retrieval combines dense (Qdrant) and BM25 results with reciprocal rank fusion. The cross-encoder reranker was skipped in the repo test environment. Source: docs/ARCHITECTURE.md.',
        participants: [
          { id: 'client', label: 'Client' },
          { id: 'api', label: 'API' },
          { id: 'redis', label: 'Redis' },
          { id: 'retrieval', label: 'Retrieval' },
          { id: 'llm', label: 'LLM' },
        ],
        messages: [
          { from: 'client', to: 'api', label: 'POST /api/v1/query' },
          { from: 'api', to: 'redis', label: 'Cache lookup (tenant key)' },
          { from: 'api', to: 'retrieval', label: 'Hybrid search' },
          { from: 'retrieval', to: 'api', label: 'Top-k chunks', reply: true },
          { from: 'api', to: 'llm', label: 'Generate with context' },
          { from: 'llm', to: 'api', label: 'Answer', reply: true },
          { from: 'api', to: 'redis', label: 'Store result (TTL)' },
          { from: 'api', to: 'client', label: 'Answer + citations', reply: true },
        ],
      },
    ],
  },
];
