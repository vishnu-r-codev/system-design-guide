window.DESIGN_PLAYBOOK = {
    steps: [
        {
            step: "Step 1 · 5 min",
            title: "Clarify Requirements & Constraints",
            questions: [
                "Who are the users and what are the top 2–3 core user actions (Functional)?",
                "What scale are we designing for (DAU, peak QPS, read-to-write ratio)?",
                "What matters more here: strict consistency (money/seats) or high availability/low latency (feeds/likes)?"
            ],
            output: "3–4 concrete functional features + explicit p99 latency, availability (99.99%), and consistency targets."
        },
        {
            step: "Step 2 · 5 min",
            title: "Back-of-the-Envelope Math",
            questions: [
                "Convert DAU × actions/day ÷ 86,400 into Average QPS, then multiply by 3x–5x for Peak QPS.",
                "Calculate 5-year replicated storage (Daily writes × payload × 365 × 5 × RF=3).",
                "Size hot cache RAM (20% Pareto rule) and concurrency via Little's Law (L = λ × W)."
            ],
            output: "Order-of-magnitude QPS, bandwidth (Gbps), cache RAM (GB), and DB shard count."
        },
        {
            step: "Step 3 · 7 min",
            title: "APIs & Data Model",
            questions: [
                "Define clean REST/gRPC/WebSocket endpoints with pagination cursors and Idempotency-Key headers on writes.",
                "Pick the right database family (SQL vs. Wide-Column vs. KV vs. Search vs. Object Store) based on access patterns.",
                "Choose a shard/partition key that spreads load evenly and supports primary queries."
            ],
            output: "Core API signatures, entity schemas/indexes, and lifecycle state machine."
        },
        {
            step: "Step 4 · 13 min",
            title: "High-Level Design (HLD)",
            questions: [
                "Draw the End-to-End Request Flow: Client -> CDN/Edge -> API Gateway -> Services -> Cache -> DB.",
                "Separate synchronous critical paths (user waits) from asynchronous background work (Kafka + Workers).",
                "Verify every functional requirement is satisfied cleanly end to end."
            ],
            output: "Labeled block diagram showing read path, write path, caching, and async queues."
        },
        {
            step: "Step 5 · 15 min",
            title: "Deep Dives, Bottlenecks & Failures",
            questions: [
                "What breaks at 10x traffic? (Hot shards, cache stampedes, DB lock contention, slow external APIs?)",
                "What happens when a server, AZ, or cache node crashes mid-request?",
                "How will you deploy safely (canary, zero-downtime migrations) and monitor p99 / error budgets?"
            ],
            output: "Concrete trade-offs and production mitigations (singleflight, TTL jitter, outbox, circuit breakers)."
        }
    ],
    roadmap: [
        {
            phase: "Phase 1 · Foundations",
            title: "Numbers, Storage & Modeling",
            desc: "Learn latency budgets, Little's Law, SQL vs. NoSQL selection, and caching defenses.",
            target: "hld-core.html",
            cta: "Start HLD Core →"
        },
        {
            phase: "Phase 2 · Scale & Code",
            title: "Messaging, Real-Time & LLD",
            desc: "Master queues vs. logs, WebSockets, TLS/JWT, locking/idempotency, and SOLID patterns.",
            target: "lld.html",
            cta: "Explore LLD & Ops →"
        },
        {
            phase: "Phase 3 · Hands-On Labs",
            title: "Capacity Math & Failure Sandbox",
            desc: "Size real workloads in the Estimator and inject 5 production outages in the Sandbox.",
            target: "sandbox.html",
            cta: "Open Failure Sandbox →"
        },
        {
            phase: "Phase 4 · Blueprints & Drills",
            title: "18 Case Studies & Self-Test Quizzes",
            desc: "Walk through 18 interactive HLD/LLD diagrams step-by-step, then test yourself in the Quizzes.",
            target: "cases-core.html",
            cta: "Inspect Case Studies →"
        }
    ]
};

window.CAPACITY_FORMULAS = [
    {
        name: "Throughput (QPS / RPS)",
        formula: "Avg QPS = (DAU × Actions_Per_Day) / 86,400  |  Peak QPS = Avg QPS × Peak_Factor (2.5x–5x)",
        note: "1 day = 86,400 seconds (~10^5 for quick mental math: 100M events/day ≈ 1,157 QPS)."
    },
    {
        name: "Little's Law (Concurrency & Pool Sizing)",
        formula: "L = λ × W  (Concurrent Requests = Arrival Rate QPS × Mean Latency in Seconds)",
        note: "At 10,000 QPS and 50 ms (0.05 s) latency, you have 500 in-flight requests. If DB stalls to 2 s, concurrency jumps to 20,000 and exhausts threads."
    },
    {
        name: "Tail Latency Amplification (Fan-out)",
        formula: "P(all N succeed < threshold) = (0.99)^N",
        note: "If one microservice fans out to 20 downstream shards each with p99 = 10 ms, the probability of avoiding a slow shard is 0.99^20 = 81.8% — so ~18% of requests hit tail latency."
    },
    {
        name: "Storage & Bandwidth Sizing",
        formula: "5-Yr Storage = Daily_Writes × Payload_Bytes × 365 × 5 × Replication_Factor (3)",
        note: "1 MB/s = 8 Mbps ≈ 2.5 TB/month. Always budget 20–30% overhead for B-Tree/LSM page fragmentation and secondary indexes."
    }
];

window.HLD_MODULES = [
    {
        id: "hld-latency-littles-law",
        title: "Latency Numbers, Tail Latency (p95/p99) & Little's Law",
        tags: ["Latency", "Capacity", "Reliability"],
        metrics: ["L1 Cache: 1 ns", "RAM: 100 ns", "NVMe SSD: 25–100 µs", "Cross-AZ RTT: 0.5–2 ms", "Cross-Continent RTT: 80–150 ms"],
        summary: "Why averages lie in distributed systems, how fan-out amplifies p99 latency, and how Little's Law governs thread pools and queue backpressure.",
        howItWorks: [
            "Percentiles sort response times from fastest to slowest: p50 is the median; p99 means 99% of requests finish faster than that threshold, while the slowest 1% experience tail latency.",
            "Garbage collection pauses, noisy neighbors, NVMe compaction, and TCP retransmissions create long tails.",
            "Under fan-out architectures (one API call querying 10–50 shards in parallel), the overall response waits for the slowest shard, turning a 1% shard slowdown into a 10%–40% user-facing p99 spike.",
            "Little's Law (L = λ × W) connects arrival rate (λ) and latency (W) to required concurrency (L)."
        ],
        whyChosen: "Designing for p99/p99.9 and bounding concurrency with Little's Law prevents cascading thread exhaustion when downstream dependencies slow down.",
        whenItFails: "Using unbounded queues or retries without timeouts: latency (W) climbs, L explodes past worker pool limits, and healthy upstream callers time out and retry, multiplying λ.",
        keyTerms: ["Tail Latency (p99)", "Little's Law", "Hedged Requests", "Backpressure"],
        comparison: {
            headers: ["Storage / Network Medium", "Typical Latency", "Throughput / Capacity Note", "Architectural Implication"],
            rows: [
                ["RAM (Redis / Memcached)", "100 ns – 0.5 ms (with network)", "100k–1M ops/sec per node", "Ideal for hot keys, rate limiters, and session state"],
                ["NVMe SSD Random Read", "25 – 100 µs", "500k+ IOPS", "Fast point lookups; seek penalty is tiny vs. HDD"],
                ["Same-Region Cross-AZ", "0.5 – 2 ms", "10–100 Gbps", "Synchronous quorum replication is practical here"],
                ["Cross-Region WAN", "40 – 150 ms", "Higher cost & jitter", "Must replicate asynchronously or route users to nearest region"]
            ]
        }
    },
    {
        id: "hld-cap-pacelc-consistency",
        title: "CAP, PACELC & Practical Consistency Models",
        tags: ["Consistency", "Distributed Systems", "Replication"],
        metrics: ["Quorum: R + W > N", "Cross-AZ Sync Penalty: +1–3 ms", "Async Lag: 10–500 ms"],
        summary: "Beyond simplistic CAP slogans: how systems behave during network partitions (CP vs. AP) and during normal operation (Latency vs. Consistency).",
        howItWorks: [
            "CAP states that during a Network Partition (P), a distributed store must choose between Linearizable Consistency (C — reject writes/reads on the minority side) or Availability (A — accept potentially stale reads/writes).",
            "PACELC extends CAP: Else (E — when there is no partition), the system still trades off Latency (L) against Consistency (C).",
            "Quorum replication across N replicas requires W write acks and R read responses where R + W > N (typically N=3, W=2, R=2) so at least one replica overlaps.",
            "Session guarantees like Read-Your-Writes route a user's reads to the leader or track a monotonic commit token (LSN) for a few seconds after their write."
        ],
        whyChosen: "Allows architects to pick Strong Consistency for ledgers/inventory (CP/PC) and Eventual or Causal Consistency for feeds/likes (AP/EL).",
        whenItFails: "Assuming R + W > N guarantees strict linearizability without leader leases or read-repair — concurrent writes or clock drift can still expose stale reads.",
        keyTerms: ["CAP Theorem", "PACELC", "Linearizability", "Read-Your-Writes", "Quorum"],
        comparison: {
            headers: ["Consistency Model", "Guarantee", "Latency Impact", "Best Fit Use Cases"],
            rows: [
                ["Strong (Linearizable)", "Reads always see the latest committed write globally", "High (requires consensus/quorum)", "Bank balances, seat reservations, distributed locks"],
                ["Causal Consistency", "Causally related operations appear in order; concurrent ones may vary", "Moderate (vector clocks / HLC)", "Comment threads, collaborative edits, chat replies"],
                ["Read-Your-Writes", "A user always sees their own updates immediately", "Low (sticky routing or LSN check)", "User profile updates, posting a tweet/review"],
                ["Eventual Consistency", "Replicas converge once writes stop", "Lowest (local async reads)", "View counters, DNS, product catalog search"]
            ]
        }
    },
    {
        id: "hld-sharding-replication",
        title: "Sharding, Partitioning & Replication Topologies",
        tags: ["Sharding", "Replication", "Storage"],
        metrics: ["Max Single Node Write: ~10k–50k QPS", "Replication Lag Alert: > 1 s", "Virtual Nodes: 128–256/node"],
        summary: "Horizontal scaling when a single database node hits CPU, RAM, or disk IOPS limits, plus strategies to eliminate hot partitions.",
        howItWorks: [
            "Single-Leader Replication sends all writes to one primary node which streams a Write-Ahead Log (WAL) to read replicas.",
            "Hash Partitioning applies hash(shard_key) % N (or Consistent Hashing) to distribute rows evenly across shards, but sacrifices efficient range scans.",
            "Range Partitioning splits keys by sorted intervals (e.g., A–F, G–M), enabling fast range queries but risking hot spots on monotonically increasing keys like timestamps.",
            "Hot-Key Salting appends a random suffix (0..K-1) to celebrity keys (e.g., user_42#0 .. user_42#9) to spread writes across K shards, reading and merging all K at query time."
        ],
        whyChosen: "Breaks single-machine hardware ceilings for both storage volume (TB/PB) and write throughput.",
        whenItFails: "Choosing a low-cardinality shard key (like country or boolean) or timestamp key, causing 90% of traffic to hammer 1 shard while 19 shards sit idle.",
        keyTerms: ["Sharding", "Write-Ahead Log (WAL)", "Consistent Hashing", "Hot Shard", "Split-Brain"],
        comparison: {
            headers: ["Partition Strategy", "Distribution", "Range Queries", "Failure / Skew Risk"],
            rows: [
                ["Hash / Consistent Hash", "Uniform across nodes", "Poor (scatter-gather all shards)", "Celebrity key still hits 1 shard unless salted"],
                ["Range-Based", "Dynamic splits by key range", "Fast (single shard scan)", "Sequential IDs/timestamps create write hot spots"],
                ["Directory / Lookup Table", "Explicit key -> shard map", "Flexible per tenant", "Lookup service becomes a SPOF if uncached"]
            ]
        }
    },
    {
        id: "hld-caching-defenses",
        title: "Caching Patterns & Stampede / Penetration / Avalanche Defenses",
        tags: ["Caching", "Latency", "Reliability"],
        metrics: ["Target Hit Ratio: > 85–95%", "Redis Latency: < 1 ms", "Jitter: ±15–25% of TTL"],
        summary: "How Cache-Aside, Write-Through, and Write-Behind work, and how to stop cache failures from taking down your primary database.",
        howItWorks: [
            "Cache-Aside (Lazy Loading): App checks Redis; on miss, reads DB, writes to Redis with a TTL, and returns.",
            "Write-Through: App writes to cache and DB synchronously in one flow — zero stale reads, higher write latency.",
            "Write-Behind (Write-Back): App writes to cache and asynchronously flushes batched updates to DB — ultra-fast writes, risk of data loss on cache crash.",
            "Cache Stampede (Thundering Herd) Defense: Use singleflight/mutex locks so only 1 request recomputes an expired hot key while others wait or serve stale data (stale-while-revalidate).",
            "Cache Penetration Defense: Cache negative results (NULL sentinel with short 30s TTL) and place a Bloom Filter in front of the cache to reject non-existent IDs in O(1) memory."
        ],
        whyChosen: "Absorbs 80%–99% of read traffic at sub-millisecond latency for a fraction of relational DB CPU cost.",
        whenItFails: "Cache Avalanche: thousands of keys initialized at deploy time with identical TTLs expire simultaneously, dumping 100% of read QPS onto the DB. Fix by adding random jitter to every TTL.",
        keyTerms: ["Cache-Aside", "Cache Stampede", "Cache Penetration", "Cache Avalanche", "Bloom Filter"],
        comparison: {
            headers: ["Failure Mode", "Root Cause", "Database Impact", "Primary Mitigation"],
            rows: [
                ["Cache Stampede", "Single ultra-hot key expires under high concurrency", "1,000+ identical queries hit DB at once", "Singleflight lock + Probabilistic early expiration"],
                ["Cache Penetration", "Queries for keys that never exist in DB", "Every request misses cache and hits DB", "Bloom Filter + short-TTL NULL caching"],
                ["Cache Avalanche", "Mass key expiration or cache cluster reboot", "Total traffic spike collapses DB", "TTL random jitter + multi-tier local + distributed cache"]
            ]
        }
    },
    {
        id: "hld-edge-lb-consistent-hashing",
        title: "DNS, CDN, L4/L7 Load Balancers & Consistent Hashing",
        tags: ["Networking", "Load Balancing", "Caching"],
        metrics: ["L4 LB Throughput: Millions PPS", "L7 TLS Overhead: ~0.5–2 ms", "CDN Offload: 70–95% static/edge"],
        summary: "Routing global traffic from Anycast DNS through edge CDNs and Layer 4/Layer 7 load balancers to stateful or stateless backends.",
        howItWorks: [
            "Anycast DNS advertises the same IP from multiple global Points of Presence (PoPs); BGP routes users to the topologically nearest edge.",
            "CDNs terminate TLS close to the user, serve cached assets, and keep warm persistent TCP/QUIC connections back to origin servers.",
            "Layer 4 (Transport) Load Balancers route packets by IP + TCP/UDP port (using DSR or NAT) without inspecting HTTP payloads.",
            "Layer 7 (Application) Load Balancers terminate HTTP/2 or gRPC, inspect headers, cookies, and URL paths, and route to specific microservices.",
            "Consistent Hashing maps both servers and keys onto a 32-bit or 64-bit hash ring using virtual nodes; adding or removing a node remaps only 1/N of keys."
        ],
        whyChosen: "Decouples public endpoints from elastic autoscaling pools and minimizes cache invalidation during cluster resizing.",
        whenItFails: "Sticky sessions on L7 load balancers cause uneven load when long-lived WebSocket or gRPC HTTP/2 connections multiplex thousands of requests over one TCP socket.",
        keyTerms: ["Anycast", "CDN", "L4 vs L7 Load Balancer", "Consistent Hashing", "gRPC"],
        comparison: {
            headers: ["Layer / Mechanism", "Inspects", "Routing Algorithms", "Best Use Case"],
            rows: [
                ["L4 Load Balancer (NLB/IPVS)", "IP + TCP/UDP Port", "Round Robin, Least Connections, Hash", "Ultra-high packet rate, TLS passthrough, raw TCP"],
                ["L7 Load Balancer (Envoy/ALB)", "HTTP Headers, Path, JWT", "Least Request, Weighted, Path-based", "Microservice routing, canary rollouts, rate limiting"],
                ["Consistent Hashing Ring", "Request Key / Tenant ID", "Clockwise ring walk + Virtual Nodes", "Stateful caches, sharded session stores, sticky routing"]
            ]
        }
    },
    {
        id: "hld-rate-limiting-resilience",
        title: "Rate Limiting, Backpressure, Retries with Jitter & Circuit Breakers",
        tags: ["Reliability", "Rate Limiting", "Resilience"],
        metrics: ["Redis Lua Rate Limit: < 1 ms", "Circuit Trip Threshold: > 50% errors", "Jitter: Full / Decorrelated"],
        summary: "Protecting distributed services from abusive clients, traffic spikes, and retry storms.",
        howItWorks: [
            "Token Bucket refills tokens at rate r up to capacity b, allowing controlled short bursts while enforcing a steady average rate.",
            "Sliding Window Log / Counter tracks timestamps or weighted sub-windows to prevent boundary spikes where a user sends 2x quota across a minute boundary.",
            "Exponential Backoff with Full Jitter sleeps random(0, min(cap, base * 2^attempt)), desynchronizing retrying clients so they don't hammer a recovering server in synchronized waves.",
            "Circuit Breaker transitions between Closed (normal), Open (fail-fast immediately without calling downstream), and Half-Open (allow probe requests to test recovery)."
        ],
        whyChosen: "Preserves core availability under overload via graceful degradation and load shedding rather than total cluster collapse.",
        whenItFails: "Retrying at every layer of a 5-hop microservice call chain: 3 retries per hop = 3^5 = 243x traffic amplification during an outage.",
        keyTerms: ["Token Bucket", "Sliding Window", "Exponential Backoff with Jitter", "Circuit Breaker", "Load Shedding"],
        comparison: {
            headers: ["Rate Limit Algorithm", "Memory Footprint", "Burst Handling", "Accuracy"],
            rows: [
                ["Token Bucket", "O(1) (2 numbers/key)", "Allows bursts up to bucket size", "High; industry standard (AWS/Stripe)"],
                ["Leaky Bucket (Queue)", "O(queue size)", "Smooths output to constant rate", "High; shapes traffic strictly"],
                ["Fixed Window Counter", "O(1) (1 counter/window)", "2x burst possible at window edges", "Moderate; simplest to implement"],
                ["Sliding Window Counter", "O(1) (current + prev count)", "Smooths boundary spikes", "Very High; ~0.003% error"]
            ]
        }
    },
    {
        id: "hld-queues-streams-outbox-saga",
        title: "Queues vs. Event Logs, DLQs, Transactional Outbox & Sagas",
        tags: ["Messaging", "Consistency", "Event-Driven"],
        metrics: ["Kafka Throughput: 100k–1M msg/s/broker", "Outbox Poll/CDC: < 50 ms", "At-Least-Once + Idempotency"],
        summary: "Choosing between point-to-point task queues and partitioned append-only logs, and guaranteeing atomic DB + event publishing without 2PC.",
        howItWorks: [
            "Task Queues (SQS, RabbitMQ) push/pull discrete jobs to competing workers and delete messages upon acknowledgment.",
            "Distributed Event Logs (Kafka, Pulsar) append immutable records to partitioned topics; consumers track their own offsets, enabling replay and multiple independent consumer groups.",
            "Dead-Letter Queues (DLQ) isolate poison-pill messages that fail after N retries so they do not block healthy partition consumption.",
            "Transactional Outbox writes business data and an outbox event row in the SAME local ACID DB transaction; a CDC connector (Debezium) or poller publishes to Kafka.",
            "Saga Pattern coordinates multi-service workflows via local transactions + compensating actions (Choreography via events or Orchestration via a central state machine)."
        ],
        whyChosen: "Eliminates dual-write inconsistencies (DB commits, Kafka publish crashes) without slow distributed Two-Phase Commit (2PC) locks.",
        whenItFails: "Consumer lacks idempotency: network timeout causes Kafka/SQS redelivery, charging a customer twice or sending duplicate notifications.",
        keyTerms: ["Event Log vs Queue", "Dead-Letter Queue (DLQ)", "Transactional Outbox", "Change Data Capture (CDC)", "Saga Pattern"],
        comparison: {
            headers: ["Pattern / Broker", "Message Retention", "Ordering Guarantee", "Primary Use Case"],
            rows: [
                ["Task Queue (SQS / RabbitMQ)", "Deleted after ACK", "Best-effort (unless FIFO queue)", "Background workers, email sending, image resizing"],
                ["Event Log (Apache Kafka)", "Time/size based (days to ∞)", "Strict order within a Partition Key", "Event sourcing, audit logs, stream processing, CDC"],
                ["Orchestrated Saga", "Persisted in Orchestrator DB", "Explicit step-by-step state machine", "Complex payment + inventory + shipping workflows"]
            ]
        }
    },
    {
        id: "hld-database-selection",
        title: "Database Selection & Data Modeling (SQL vs. NoSQL, Search & Blob)",
        tags: ["Storage", "Databases", "Sharding"],
        metrics: ["Relational OLTP: ACID + Joins", "Wide-Column: 100k+ writes/s", "Object Store: 11 9s durability"],
        summary: "A practical decision framework for choosing PostgreSQL, MongoDB, Cassandra, Redis, Elasticsearch, or S3—and avoiding multi-database overkill.",
        howItWorks: [
            "Relational SQL (PostgreSQL, MySQL): Best default for structured data, foreign keys, complex queries, and strict ACID transactions (payments, orders, users).",
            "Key-Value & Document (DynamoDB, Redis, MongoDB): Ideal when access is primarily by primary key (`userId -> profile`) or flexible nested JSON documents without cross-table joins.",
            "Wide-Column LSM (Cassandra, ScyllaDB): Optimized for massive write throughput and time/channel-ordered range scans (`(channel_id, seq_id)`), sacrificing ad-hoc joins.",
            "Search Engine (Elasticsearch / OpenSearch) & Object Storage (S3): Inverted indexes handle full-text/fuzzy search; S3 stores large images/videos cheaply instead of bloating DB backups."
        ],
        whyChosen: "Matching your storage engine to your read/write access patterns prevents painful migrations and scaling walls later.",
        whenItFails: "Using SQL `LIKE '%keyword%'` for full-text search (full table scan), storing 50 MB videos as SQL `BLOB` columns, or picking Cassandra when you need multi-table ACID transactions.",
        keyTerms: ["B-Tree", "LSM-Tree", "Inverted Index", "Object Storage (S3 / Pre-Signed URLs)", "Two-Phase Commit (2PC)"],
        comparison: {
            headers: ["Database Family", "Data Shape & Access Pattern", "Strength", "Avoid When"],
            rows: [
                ["Relational (Postgres / MySQL)", "Tables + joins + ACID", "Strong consistency, ad-hoc SQL", "Extreme write scale (>100k/s) without sharding"],
                ["Key-Value / Wide-Column (Dynamo / Cassandra)", "Partition Key + Sort Key", "Linear horizontal write scaling, high availability", "Need arbitrary secondary joins or multi-row ACID"],
                ["Document (MongoDB)", "Nested JSON documents", "Fast schema evolution, self-contained aggregates", "Deep many-to-many relational joins"],
                ["Search Engine (Elasticsearch)", "Inverted text index + facets", "Full-text, typo tolerance, aggregations", "Using as primary source of truth (eventual sync)"],
                ["Object Store (S3 / GCS)", "Immutable binary blobs", "Cheap PB-scale storage + CDN origin", "Low-latency byte-range DB mutations"]
            ]
        }
    },
    {
        id: "hld-realtime-protocols",
        title: "Real-Time Communication: Polling, Long Polling, SSE, WebSockets & Webhooks",
        tags: ["Networking", "APIs", "Messaging"],
        metrics: ["WebSocket: Bidirectional < 50 ms", "SSE: Lightweight HTTP Push", "Webhook: Server-to-Server Push"],
        summary: "How servers push live updates to browsers, mobile apps, and partner backends without wasting bandwidth or exhausting sockets.",
        howItWorks: [
            "Short Polling: Client asks 'anything new?' every N seconds. Simple, but wastes 95% of requests returning empty 304/200 responses.",
            "Long Polling: Client opens HTTP request and server holds it open until new data arrives (or timeout), then client immediately reconnects.",
            "Server-Sent Events (SSE): One-way server-to-browser stream over standard HTTP (`text/event-stream`) with automatic reconnect—great for AI token streaming, live scores, and stock tickers.",
            "WebSockets (`wss://`): Persistent full-duplex TCP connection where both client and server push frames anytime (chat, multiplayer, Google Docs); requires stateful connection registries.",
            "Webhooks: Server-to-server HTTP POST callbacks (e.g., Stripe notifying your backend a payment succeeded), always secured with HMAC signatures and idempotency checks."
        ],
        whyChosen: "Lets engineers pick the simplest protocol that meets latency needs—SSE for one-way streams, WebSockets for two-way chat/collab.",
        whenItFails: "Using WebSockets for simple notifications when SSE or Push works, or forgetting exponential backoff + jitter when 10M WebSocket clients reconnect after a gateway restart.",
        keyTerms: ["WebSockets", "Long Polling", "Server-Sent Events (SSE)", "Webhooks", "L4 vs L7 Load Balancer"],
        comparison: {
            headers: ["Protocol", "Direction", "Transport / Overhead", "Best Fit Use Cases"],
            rows: [
                ["Short Polling", "Client -> Server", "Repeated HTTP headers", "Infrequent background status checks"],
                ["Long Polling", "Server -> Client (emulated)", "Held HTTP requests", "Legacy browser fallback, simple job status"],
                ["SSE (EventSource)", "Server -> Client (1-way)", "Standard HTTP/2, auto-reconnect", "LLM streaming, live feeds, dashboards"],
                ["WebSockets", "Full Duplex (2-way)", "Persistent stateful TCP socket", "Chat, collaborative editing, live gaming"],
                ["Webhooks", "Server -> Partner Server", "Async HTTP POST + HMAC + Retries", "Stripe payment events, GitHub CI triggers"]
            ]
        }
    },
    {
        id: "hld-auth-security-tls",
        title: "Authentication, Edge Security & Transport (TLS 1.3, JWT vs. Sessions, OAuth 2.0)",
        tags: ["Networking", "APIs", "Reliability"],
        metrics: ["TLS 1.3 Handshake: 1-RTT", "JWT Verify: ~50 µs local CPU", "Session Lookup: < 1 ms Redis"],
        summary: "How traffic is encrypted on the wire, how API gateways verify user identity without hitting the DB on every call, and how delegated login works.",
        howItWorks: [
            "TLS 1.3 (HTTPS): Encrypts traffic in transit using asymmetric key exchange (1-RTT) to agree on a fast symmetric session key; terminated at Edge CDN/API Gateway.",
            "Stateful Sessions: Server generates an opaque random `sessionId`, stores user roles in Redis, and sets an `HttpOnly; Secure; SameSite` cookie—instant revocation on logout.",
            "Stateless JWTs: Signed JSON tokens (`header.payload.signature`) verified locally by gateways using public keys with zero Redis call—paired with short 5–15m expiry + refresh tokens.",
            "OAuth 2.0 & OIDC: Lets a user sign in via Google/GitHub or grant an app scoped API access using short-lived Access Tokens without sharing their password."
        ],
        whyChosen: "Centralizing TLS termination and token verification at the API Gateway keeps internal microservices clean and secure.",
        whenItFails: "Issuing 30-day non-revocable JWTs (stolen tokens stay valid for a month!), storing JWTs in `localStorage` vulnerable to XSS, or skipping HMAC verification on incoming webhooks.",
        keyTerms: ["TLS / HTTPS", "JWT (JSON Web Token)", "OAuth 2.0", "Idempotency Key"],
        comparison: {
            headers: ["Auth Mechanism", "Server State", "Revocation Speed", "Best Use Case"],
            rows: [
                ["Stateful Session + Redis", "Stored in Redis", "Instant (delete key)", "Web apps needing instant logout / ban"],
                ["Short-Lived JWT + Refresh Token", "Stateless access token", "Within 5–15 min (or short deny-list)", "Microservices & mobile APIs at high QPS"],
                ["API Keys / HMAC Signatures", "Hashed key in cache/DB", "Instant key rotation", "B2B developer APIs & webhook verification"]
            ]
        }
    },
    {
        id: "hld-consensus-id-gen",
        title: "Distributed Consensus (Raft), Leader Election & Global ID Generation",
        tags: ["Distributed Systems", "Consistency", "Sharding"],
        metrics: ["Raft Quorum: ⌊N/2⌋ + 1 nodes", "Snowflake ID: 64-bit (~4M/s/node)", "Clock Skew Guard: HLC / NTP"],
        summary: "How clusters elect a single leader safely without split-brain, and how distributed nodes mint millions of unique sorted IDs per second without a central DB.",
        howItWorks: [
            "Raft Consensus: Nodes exist as Leader, Follower, or Candidate. A Leader wins election only with a majority vote (`> N/2` nodes) and replicates log entries to a majority before committing.",
            "Leader Leases & Coordination: Systems like etcd and ZooKeeper run Raft on 3–5 nodes to safely store shard maps, service discovery, and distributed lock fencing tokens.",
            "UUIDv4 vs. Snowflake / UUIDv7: Random UUIDv4 causes B-Tree page fragmentation because inserts scatter randomly. 64-bit Snowflake IDs pack `(41-bit timestamp | 10-bit workerId | 12-bit sequence)` so IDs are unique, tiny (8 bytes), and time-sorted.",
            "Range Allocation: Alternatively, servers reserve 1M-ID batches via atomic CAS in etcd and hand them out sequentially in RAM."
        ],
        whyChosen: "Prevents split-brain leader corruption and eliminates single-database `AUTO_INCREMENT` bottlenecks.",
        whenItFails: "Running Raft across 2 nodes (tie! needs odd count 3 or 5), or generating Snowflake IDs without handling backward NTP clock jumps (risking duplicate IDs).",
        keyTerms: ["Distributed Consensus (Raft / Paxos)", "Snowflake ID", "Fencing Token", "Split-Brain", "Linearizability"],
        comparison: {
            headers: ["ID / Coordination Approach", "Size & Ordering", "Coordination Needed", "Trade-off"],
            rows: [
                ["DB Auto-Increment", "64-bit monotonic", "Central primary DB", "Single bottleneck; leaks total count"],
                ["UUIDv4 (Random)", "128-bit unordered", "None (local)", "Slow B-Tree index fragmentation at scale"],
                ["Snowflake / UUIDv7", "64-bit / 128-bit time-sorted", "Unique workerId (once)", "Great B-Tree locality; watch NTP clock drift"],
                ["Raft Cluster (etcd/ZK)", "Linearizable metadata", "3 or 5 node majority", "Not for high-QPS data—use only for metadata/locks"]
            ]
        }
    },
    {
        id: "hld-search-media-geo",
        title: "Search Indexes, Blob Media Pipelines & Geospatial Grids (H3 / Geohash)",
        tags: ["Storage", "Caching", "Sharding"],
        metrics: ["Pre-signed S3: 0 app bytes proxied", "H3 Hex: 6 equidistant neighbors", "SimHash: 64-bit near-dedup"],
        summary: "Specialized data structures behind full-text search, direct-to-cloud media uploads, and real-time location matching.",
        howItWorks: [
            "Inverted Index: Maps every normalized word/token (`'design' -> [doc_4, doc_19, doc_82]`) with TF-IDF/BM25 scores so keyword search runs in milliseconds instead of scanning every document.",
            "Direct-to-Object-Store Uploads: App server generates a short-lived cryptographic S3 Pre-Signed URL; client uploads gigabytes directly to S3 in 5 MB chunks, keeping backend servers free.",
            "Near-Duplicate Detection (SimHash): Converts a document into a 64-bit fingerprint where similar pages differ by only <= 3 bits (Hamming distance), catching pages that differ only by ads or timestamps.",
            "Geospatial Indexing: Geohash interleaves lat/lon bits into string prefixes (`9q8yy`), while Uber's H3 tiles Earth into hexagons where all 6 neighbors sit at equal center-to-center distance."
        ],
        whyChosen: "Standard B-Trees cannot efficiently solve fuzzy text search, multi-gigabyte video uploads, or 2D nearest-neighbor radius queries.",
        whenItFails: "Proxying large video uploads through Node/Java API servers (exhausts RAM/bandwidth) or using square Geohashes near map edges/poles without checking neighbor cells.",
        keyTerms: ["Inverted Index", "Object Storage (S3 / Pre-Signed URLs)", "SimHash", "Geohash vs. H3"],
        comparison: {
            headers: ["Problem Domain", "Specialized Mechanism", "Core Benefit", "Common Mistake"],
            rows: [
                ["Full-Text Search", "Inverted Index + BM25", "Sub-20 ms keyword & facet queries", "Running SQL `LIKE '%term%'` on millions of rows"],
                ["Large File Upload", "S3 Pre-Signed Multipart URL", "Zero proxy load on API servers", "Uploading files through app server memory"],
                ["Radius / Map Search", "H3 Hexagons or Geohash + k-ring", "Fast in-memory nearby lookup", "Scanning `SQRT(dx^2+dy^2)` across all DB rows"]
            ]
        }
    },
    {
        id: "hld-multi-region-cells",
        title: "Multi-Region Active-Active, Cell-Based Architecture & Disaster Recovery (RPO/RTO)",
        tags: ["Distributed Systems", "Reliability", "Replication"],
        metrics: ["Cross-Region WAN: 40–150 ms", "RPO (Data Loss) / RTO (Downtime)", "Shuffle Shard: 1 in ~4,950 blast radius"],
        summary: "Scaling beyond a single region with Active-Active topologies, Cell-Based fault isolation, Shuffle Sharding, and measurable RPO/RTO recovery.",
        howItWorks: [
            "Active-Passive vs. Active-Active: Active-Passive keeps a warm standby region (RPO seconds, RTO minutes via DNS/Anycast failover). Active-Active serves live writes in US, EU, and APAC simultaneously using Home-Region user pinning or CRDT/multi-leader conflict resolution.",
            "Cell-Based Architecture: Partition your entire stack (LB, app pods, cache, DB shard) into independent 10k-tenant 'Cells' so a bad deploy or poison pill in Cell #4 affects <2% of customers.",
            "Shuffle Sharding: Assign each tenant a random subset of K nodes out of N (e.g., 4 of 20 workers). Two tenants rarely share all 4 workers, isolating noisy neighbors without dedicated hardware per tenant.",
            "RPO & RTO Engineering: RPO (max acceptable data loss window) dictates sync vs. async cross-region replication; RTO (max recovery time) is cut by automated Chaos drills and pre-provisioned standby capacity."
        ],
        whyChosen: "Single-region failures (cloud control-plane outages, DNS/BGP faults) happen; cells + multi-region keep global SLA at 99.995%.",
        whenItFails: "Doing synchronous cross-continent 2PC/Raft writes on every user click (adds 150 ms+ latency!) or failing over to a cold standby region whose caches start at 0% hit rate.",
        keyTerms: ["Multi-Region Active-Active", "RPO & RTO", "Cell-Based Architecture", "Shuffle Sharding", "Split-Brain"],
        comparison: {
            headers: ["Topology", "Write Latency", "RPO / RTO", "Best Fit Use Case"],
            rows: [
                ["Single-Region Multi-AZ", "1–3 ms", "RPO=0, RTO ~30s (AZ fail)", "Regional apps; fails if entire cloud region goes down"],
                ["Multi-Region Active-Passive", "Local ~5 ms", "RPO ~1–5s, RTO 1–5 min", "Compliance/financial apps needing single-writer simplicity"],
                ["Active-Active (Home-Pinned)", "Local ~5 ms", "RPO ~1s, RTO <30s", "Global SaaS, GDPR EU/US residency, Slack/Shopify cells"]
            ]
        }
    },
    {
        id: "hld-stream-processing-sketches",
        title: "Stateful Stream Processing, Windowing, Watermarks & Streaming Sketches",
        tags: ["Messaging", "Storage", "Latency"],
        metrics: ["Flink Checkpoint: Chandy-Lamport", "HyperLogLog: ~1.5 KB for 1B uniques", "Exactly-Once Sink (EOS)"],
        summary: "Computing real-time aggregations, fraud scores, and sliding-window metrics over millions of events per second with bounded memory.",
        howItWorks: [
            "Event Time vs. Processing Time: Always group analytics by when the event happened on the device (Event Time), not when Kafka delivered it—because mobile offline buffers arrive minutes late.",
            "Windowing & Watermarks: Split unbounded streams into Tumbling (fixed 1m), Sliding (last 5m every 10s), or Session (activity-gap) windows; Watermarks track progress (`t - allowedLateness`) to close windows and handle late arrivals.",
            "Exactly-Once Semantics (EOS): Engines like Apache Flink take asynchronous Chandy-Lamport state snapshots into S3/RocksDB paired with idempotent or transactional sinks so restarts never double-count.",
            "Streaming Approximate Sketches: When exact `COUNT(DISTINCT user_id)` across 1B events blows RAM, use HyperLogLog (~1.5 KB, <2% error), Count-Min Sketch (top-K heavy hitters), and T-Digest (accurate streaming p99)."
        ],
        whyChosen: "Turns passive event logs into sub-second fraud blocking, live leaderboards, and anomaly alerting without running heavy batch SQL jobs.",
        whenItFails: "Using unbounded windows without TTL/watermarks (state grows until OOM crash) or claiming 'Exactly-Once' while calling non-idempotent external HTTP webhooks.",
        keyTerms: ["Stream Processing (Windowing & Watermarks)", "Exactly-Once Semantics (EOS)", "HyperLogLog", "Count-Min Sketch", "T-Digest"],
        comparison: {
            headers: ["Streaming Primitive", "Exact vs. Approx", "Memory Footprint", "Primary Real-Time Use Case"],
            rows: [
                ["Flink Sliding Window + RocksDB", "Exact (within watermark)", "Bounded by window + TTL", "Fraud velocity ('5 tx in 60s'), live surge pricing"],
                ["HyperLogLog (HLL)", "Approx (~0.8–2% error)", "~1.5–12 KB fixed!", "Real-time unique visitors / DAU dashboards"],
                ["Count-Min Sketch", "Approx (overestimates slightly)", "Fixed 2D hash matrix", "Detecting DDoS IPs or trending viral hashtags"],
                ["T-Digest", "Approx (high tail accuracy)", "Few KB per metric", "Merging p99 latency histograms across 1,000 nodes"]
            ]
        }
    },
    {
        id: "hld-heavy-realtime-transport",
        title: "Heavy Real-Time Transport: HTTP/3 (QUIC), WebRTC, MQTT & C10M Sockets",
        tags: ["Networking", "Latency", "Reliability"],
        metrics: ["QUIC 0-RTT Reconnect", "C10M: epoll/kqueue + Zero-Copy", "AIMD Adaptive Concurrency"],
        summary: "Protocol and OS-level engineering for millions of concurrent connections, sub-50 ms media streams, lossy mobile networks, and graceful drains.",
        howItWorks: [
            "HTTP/3 (QUIC over UDP): Eliminates TCP Head-of-Line (HoL) blocking (one dropped packet no longer stalls all multiplexed streams) and supports Connection Migration when a phone switches from Wi-Fi to 5G.",
            "WebRTC (ICE / STUN / TURN / SFU): Establishes peer-to-peer or Selective Forwarding Unit (SFU) UDP media streams for <50 ms live audio, video calls, and screen sharing behind NAT firewalls.",
            "MQTT for Massive IoT: Ultra-lightweight 2-byte header pub/sub protocol over persistent TCP with QoS 0/1/2 levels and Last Will & Testament for millions of battery-constrained sensors.",
            "C10M & Graceful Connection Draining: Event loops (`epoll`/`kqueue`) hold 100k+ sockets per node; during deploys, gateways stop new handshakes and stagger `CLOSE_GOAWAY` with jitter over 2–5 minutes while AIMD Adaptive Concurrency dynamically shrinks in-flight limits when p99 climbs."
        ],
        whyChosen: "Standard HTTP/1.1 + TCP stalls under mobile packet loss and drops 100k users into a thundering-herd reconnect storm during rolling deploys.",
        whenItFails: "Restarting 500 WebSocket gateways simultaneously (50M sockets reconnect at t=0 and DDoS your auth/session Redis!) or running TCP for live voice calls where 1% packet loss freezes audio.",
        keyTerms: ["HTTP/3 (QUIC)", "WebRTC (ICE / TURN / SFU)", "MQTT", "Adaptive Concurrency (AIMD)", "WebSockets"],
        comparison: {
            headers: ["Transport / Mechanism", "Underlying Protocol", "Latency & Loss Behavior", "Best Real-Time Domain"],
            rows: [
                ["HTTP/3 (QUIC)", "UDP + TLS 1.3 built-in", "No cross-stream HoL block; 0-RTT resume", "Mobile APIs, CDN edge, flaky cellular networks"],
                ["WebRTC + SFU", "UDP (SRTP + ICE/TURN)", "<50 ms; drops stale frames instead of stalling", "Group video calls, live streaming, cloud gaming"],
                ["MQTT (QoS 0/1/2)", "TCP (2-byte header)", "Low battery/bandwidth overhead", "Connected cars, smart home IoT, telemetry"],
                ["WebSockets + Graceful Drain", "TCP + TLS", "Ordered reliable bidirectional text/binary", "Chat, collaborative docs, live stock tickers"]
            ]
        }
    },
    {
        id: "hld-enterprise-patterns",
        title: "Enterprise Patterns: CQRS, Event Sourcing, Bulkheads, Service Mesh & Strangler Fig",
        tags: ["Distributed Systems", "Messaging", "Reliability"],
        metrics: ["Bulkhead: Per-Dep Pool Cap", "Service Mesh: Auto mTLS + Shadowing", "L1 Local + L2 Redis < 50 µs"],
        summary: "Battle-tested enterprise patterns for decoupling read/write scale, isolating failures, modernizing legacy monoliths, and zero-trust service communication.",
        howItWorks: [
            "Event Sourcing + CQRS: Store every state change as an immutable event (`OrderPlaced`, `ItemShipped`) in an append-only log (Command side), and asynchronously build fast denormalized read views in Postgres/Elasticsearch/Redis (Query side).",
            "Bulkhead Pattern: Like watertight ship compartments—assign separate thread/connection pools and semaphores per downstream service so a slow Partner B never consumes threads needed by critical Checkout A.",
            "Service Mesh (Sidecar Envoy/Istio): Offloads mTLS zero-trust certificates, retries, circuit breaking, distributed trace headers (`traceparent`), and dark-launch traffic shadowing out of app code.",
            "Strangler Fig & Anti-Corruption Layer (ACL): Incrementally route endpoints from a legacy monolith to new microservices via an edge proxy, using an ACL translator so messy legacy schemas don't leak into new domain models.",
            "Two-Tier Caching (L1 + L2): Hold tiny ultra-hot keys in local app RAM (L1 ~50 ns) backed by shared Redis (L2 ~0.5 ms), invalidated via Redis Pub/Sub."
        ],
        whyChosen: "Enables large engineering orgs to evolve complex, regulated legacy systems safely while preventing single-dependency cascading failures.",
        whenItFails: "Applying Event Sourcing + CQRS to simple CRUD forms (massive complexity for zero gain) or sharing one global HTTP connection pool across all downstream dependencies (no bulkhead!).",
        keyTerms: ["CQRS", "Event Sourcing", "Bulkhead Pattern", "Service Mesh & mTLS", "Strangler Fig & ACL", "Two-Tier Caching (L1 + L2)"],
        comparison: {
            headers: ["Enterprise Pattern", "Core Problem Solved", "Added Complexity", "When to Use"],
            rows: [
                ["CQRS + Event Sourcing", "Asymmetric read/write scale + full audit log", "Eventual consistency + schema evolution", "Ledgers, trading, bookings, audit-heavy domains"],
                ["Bulkhead Isolation", "One slow dependency starving entire server", "Pool sizing & tuning per dep", "Every microservice calling 2+ external APIs"],
                ["Strangler Fig + ACL", "Risky 'Big Bang' monolith rewrite failure", "Dual-routing proxy + sync bridge", "Migrating legacy enterprise systems incrementally"],
                ["Service Mesh (Sidecar)", "Inconsistent mTLS, retries & telemetry across languages", "+1–2 ms proxy hop + sidecar RAM", "Polyglot clusters with 20+ microservices"]
            ]
        }
    }
];

window.LLD_MODULES = [
    {
        id: "lld-solid-patterns",
        title: "SOLID Principles & High-Leverage Design Patterns in Production",
        tags: ["LLD", "Design Patterns", "Clean Code"],
        metrics: ["Cyclomatic Complexity < 10", "Zero-downtime algorithm swap", "100% unit-testable policies"],
        summary: "Applying SOLID, Strategy, State, Factory, Observer, and Decorator to prevent rigid if/else monoliths in service code.",
        howItWorks: [
            "Single Responsibility & Dependency Inversion: Core domain classes depend on interfaces (e.g., PaymentGateway, RateLimitStore), never concrete HTTP/SQL clients.",
            "Strategy Pattern encapsulates interchangeable algorithms (e.g., SurgePricingStrategy, TokenBucketStrategy) injected at runtime.",
            "State Pattern models entity lifecycles (Order: CREATED -> PAID -> SHIPPED -> DELIVERED) as explicit state objects that validate legal transitions.",
            "Decorator Pattern wraps core clients with cross-cutting behaviors (RetryDecorator -> CircuitBreakerDecorator -> MetricsDecorator -> HttpClient)."
        ],
        whyChosen: "Lets teams add new payment providers, pricing rules, or eviction policies without modifying battle-tested core orchestration code.",
        whenItFails: "Over-engineering trivial CRUD with 6 layers of abstract factories where a single pure function suffices.",
        keyTerms: ["SOLID", "Strategy Pattern", "State Pattern", "Decorator Pattern", "Dependency Inversion"],
        comparison: {
            headers: ["Pattern", "Problem Solved", "Real-World System Example", "Trade-off"],
            rows: [
                ["Strategy", "Swap algorithms without branching", "Eviction policies (LRU, LFU, ARC) in cache engine", "Caller/factory must select right strategy"],
                ["State", "Enforce legal lifecycle transitions", "Ride state (REQUESTED -> MATCHED -> IN_PROGRESS)", "More classes than a simple enum switch"],
                ["Decorator", "Compose retries, caching, telemetry", "gRPC/HTTP client middleware stack", "Deep stack traces during debugging"],
                ["Observer / Pub-Sub", "Decouple state changes from side effects", "OrderPaid event triggering receipt, analytics, loyalty", "Harder to trace synchronous control flow"]
            ]
        }
    },
    {
        id: "lld-concurrency-locking-idempotency",
        title: "Optimistic vs. Pessimistic Locking, Distributed Locks & Idempotency Keys",
        tags: ["Concurrency", "LLD", "Consistency"],
        metrics: ["Optimistic Retry: < 3 attempts", "Fencing Token: Monotonic 64-bit int", "Idempotency TTL: 24–72 hours"],
        summary: "Preventing race conditions, lost updates, double charges, and split-brain lease expirations under high concurrency.",
        howItWorks: [
            "Optimistic Concurrency Control (OCC) adds a version integer column: UPDATE accounts SET balance = 90, version = version + 1 WHERE id = 1 AND version = 4. If 0 rows match, retry.",
            "Pessimistic Locking executes SELECT ... FOR UPDATE, holding a row lock until COMMIT — best when contention is high and retries are expensive.",
            "Distributed Locks (Redis SET NX PX + Lua release) must pair with a monotonically increasing Fencing Token checked by the storage layer so a GC-paused client with an expired lease cannot overwrite newer writes.",
            "Idempotency Keys store (client_key -> response_payload, status) inside the same transaction as the state mutation so retried POST requests return the cached outcome safely."
        ],
        whyChosen: "Guarantees exact-once business effects over unreliable networks where clients inevitably retry timeouts.",
        whenItFails: "Using Redis SETNX without fencing tokens: Client A acquires lock, pauses 15s for GC, lease expires, Client B acquires lock and writes, Client A wakes up and corrupts Client B's write.",
        keyTerms: ["Optimistic Locking", "Pessimistic Locking", "Fencing Token", "Idempotency Key", "Compare-And-Swap (CAS)"],
        comparison: {
            headers: ["Concurrency Control", "Mechanism", "Best Contention Level", "Failure / Bottleneck"],
            rows: [
                ["Optimistic Locking (CAS)", "WHERE version = expected_version", "Low to Moderate contention", "High retry thrashing under flash-sale hot rows"],
                ["Pessimistic Locking", "SELECT ... FOR UPDATE row lock", "High contention on single row", "Lock wait timeouts & deadlock risk"],
                ["Idempotency Key Table", "Unique constraint on request_id", "All write APIs (Payments/Orders)", "Requires storage cleanup TTL & in-flight state"]
            ]
        }
    },
    {
        id: "lld-storage-engines-btree-lsm",
        title: "Storage Internals: B-Trees vs. LSM-Trees, WAL & Indexing Trade-offs",
        tags: ["Storage", "Databases", "LLD"],
        metrics: ["B-Tree Page: 4–16 KB", "LSM Write Amp: 10–30x", "Bloom Filter: ~10 bits/key for 1% FP"],
        summary: "How relational databases and modern NoSQL/distributed stores organize bytes on NVMe SSDs and why write-heavy workloads favor LSM-trees.",
        howItWorks: [
            "B-Trees (PostgreSQL, InnoDB) store sorted keys in fixed 4–16 KB pages updated in-place on disk, backed by a sequential Write-Ahead Log (WAL) for crash recovery.",
            "LSM-Trees (RocksDB, Cassandra, ScyllaDB) buffer writes in an in-memory sorted skip-list/red-black tree (MemTable) + WAL, flushing immutable sorted files (SSTables) sequentially to disk.",
            "Background Compaction merges SSTables, discards tombstones/overwritten keys, and maintains Bloom Filters per SSTable so point reads skip files that don't contain the key.",
            "Covering Indexes include all queried columns inside the secondary index leaf pages, eliminating a second random lookup into the primary heap/clustered table."
        ],
        whyChosen: "Converts random disk writes into sequential appends (LSM) for high-ingest telemetry/logs, or delivers predictable sub-millisecond point/range reads (B-Tree) for OLTP.",
        whenItFails: "LSM compaction storms saturate SSD disk I/O bandwidth and CPU, causing severe p99 read latency spikes if write rate outpaces compaction.",
        keyTerms: ["B-Tree", "LSM-Tree", "MemTable", "SSTable", "Compaction", "Covering Index"],
        comparison: {
            headers: ["Dimension", "B-Tree (Postgres / MySQL)", "LSM-Tree (RocksDB / Cassandra)"],
            rows: [
                ["Write Path", "In-place page mutation (random I/O) + WAL", "Append to WAL + MemTable (sequential SSTable flush)"],
                ["Read Path", "O(log_B N) tree traversal (3–4 hops)", "Check MemTable + multiple SSTables (mitigated by Bloom Filters)"],
                ["Space & Write Amp", "Page fragmentation (~20–30% empty space)", "Higher write amplification during background compaction"],
                ["Ideal Workload", "Read-heavy OLTP, transactional updates", "Write-heavy ingest, time-series, messaging logs"]
            ]
        }
    },
    {
        id: "lld-api-contracts-state-machines",
        title: "API Contracts, Cursor Pagination & Deterministic State Machines",
        tags: ["LLD", "APIs", "Reliability"],
        metrics: ["Cursor Pagination: O(log N)", "Offset Pagination: O(N) scan", "gRPC Protobuf: 3–10x smaller than JSON"],
        summary: "Designing backward-compatible APIs, stable pagination over mutating datasets, and bug-free state transitions.",
        howItWorks: [
            "Cursor (Keyset) Pagination passes an opaque base64 token encoding (created_at, id) so the DB executes WHERE (created_at, id) < (:ts, :id) LIMIT 20 using an index seek instead of scanning and discarding OFFSET 500,000 rows.",
            "API Versioning & Schema Evolution use additive optional fields in Protobuf/JSON and never reuse field numbers or change types.",
            "Explicit State Machines store allowed transitions in a transition table {(FROM_STATE, EVENT) -> TO_STATE} and persist an immutable state_history audit log."
        ],
        whyChosen: "Prevents duplicate/skipped items when new rows are inserted during infinite scroll and eliminates illegal state bugs (e.g., refunding a canceled order).",
        whenItFails: "Using SQL OFFSET pagination on deep feeds: OFFSET 1,000,000 forces the database to read and sort 1,000,020 rows per page request, exhausting CPU.",
        keyTerms: ["Cursor Pagination", "Protobuf", "State Machine", "Backward Compatibility"],
        comparison: {
            headers: ["Pagination Style", "Query Complexity", "Behavior on New Inserts", "When to Use"],
            rows: [
                ["Cursor / Keyset", "O(log N) index seek", "Stable; zero duplicates or skips", "Infinite feeds, chat history, event logs"],
                ["Offset / Limit", "O(offset + limit) scan", "Shifts items; causes duplicates/skips", "Small admin tables (< 10k rows) needing page numbers"]
            ]
        }
    },
    {
        id: "lld-observability-rollouts",
        title: "Observability (SLIs/SLOs), Telemetry & Safe Production Rollouts",
        tags: ["Reliability", "LLD", "Latency"],
        metrics: ["99.9% SLO = 43.8m/mo budget", "Canary: 1% -> 5% -> 25% -> 100%", "Zero-Downtime Expand/Contract"],
        summary: "Closing the end-to-end engineering loop: defining error budgets, instrumenting RED/USE telemetry, and deploying code + schema changes safely.",
        howItWorks: [
            "SLI / SLO / Error Budget: An SLI measures health (e.g., % of requests < 200 ms without 5xx); the SLO is the target (99.9%); the remaining 0.1% is your Error Budget for risky releases.",
            "Three Pillars of Telemetry: Metrics (cheap numeric counters/histograms for alerting), Structured Logs (searchable debug context), and Distributed Traces (follow one `traceId` across microservices).",
            "Canary & Blue-Green Deployments: Route 1%–5% of live traffic to the new build behind feature flags; auto-rollback immediately if p99 latency or 5xx rate regresses.",
            "Zero-Downtime DB Migrations (Expand & Contract): Never rename or drop a live column in one deploy—add the new column, dual-write, backfill, switch readers, then drop the old column later."
        ],
        whyChosen: "Production incidents most often happen during deploys and schema changes, not steady-state traffic.",
        whenItFails: "Running `ALTER TABLE ... DROP COLUMN` while old app pods are still executing queries against that column, or alerting on CPU% instead of user-facing p99 latency and error rate.",
        keyTerms: ["SLI / SLO / Error Budget", "Canary & Blue-Green Deployment", "Zero-Downtime Migration", "Backward Compatibility"],
        comparison: {
            headers: ["Rollout Strategy", "Blast Radius", "Rollback Speed", "Best Use Case"],
            rows: [
                ["Canary Release", "1% -> 5% -> 25% of users", "Seconds (shift router weight)", "High-QPS microservices & APIs"],
                ["Blue-Green Deploy", "Instant switch between 2 stacks", "Seconds (flip LB target)", "Stateless web apps needing clean cutover"],
                ["Feature Flags", "Specific users / % cohorts", "Milliseconds (no redeploy)", "Decoupling code deploy from feature launch"]
            ]
        }
    },
    {
        id: "lld-low-latency-multitenancy-finops",
        title: "Ultra-Low-Latency Actors / Disruptor, Multi-Tenancy, Security & FinOps",
        tags: ["Concurrency", "LLD", "Reliability"],
        metrics: ["LMAX Disruptor: ~100 ns/hop", "Envelope Encryption: KMS + DEK", "Cross-AZ Egress: ~$0.01–0.02/GB"],
        summary: "Eliminating lock contention in sub-millisecond matching engines, isolating noisy enterprise tenants, encrypting PII cleanly, and controlling cloud costs.",
        howItWorks: [
            "Single-Writer / LMAX Disruptor & Actor Model: Instead of 32 threads fighting over mutex locks on shared memory, pin each entity/partition (e.g., `orderBook:AAPL` or `auction:99`) to ONE dedicated thread/actor processing a lock-free ring buffer sequentially—achieving millions of ops/sec in sub-millisecond latency.",
            "Multi-Tenancy & Weighted Fair Queuing: Choose Shared DB (`tenant_id` column + Row-Level Security), Schema-per-Tenant, or Siloed DB for VIPs; pair with per-tenant queue partitions so one enterprise bulk import never starves smaller tenants.",
            "Envelope Encryption (KMS + DEK): Never send gigabytes to KMS—encrypt data locally with a fast Data Encryption Key (DEK), then encrypt that DEK with a KMS Master Key (KEK), enabling key rotation and GDPR crypto-shredding.",
            "FinOps Engineering: Avoid cross-AZ chatter on chatty microservices (pin AZ-local reads where possible), compress Kafka/OTel payloads (Zstd), and tier cold analytics from NVMe to S3 Parquet/Iceberg."
        ],
        whyChosen: "Separates junior designs that fail on lock contention, cross-tenant outages, or surprise AWS bills from production enterprise architectures.",
        whenItFails: "Using coarse mutex locks in a live bidding/order-book engine (CPU cache-line bouncing kills throughput) or letting one enterprise tenant saturate shared Kafka/DB pools.",
        keyTerms: ["Single-Writer / LMAX Disruptor", "Actor Model", "Multi-Tenancy Isolation", "Envelope Encryption (KMS + DEK)", "Two-Tier Caching (L1 + L2)"],
        comparison: {
            headers: ["Tenancy / Concurrency Model", "Isolation & Latency", "Cost Efficiency", "Ideal Enterprise Fit"],
            rows: [
                ["Single-Writer Ring Buffer / Actor", "Zero lock contention (~µs–ms)", "High (CPU cache friendly)", "Matching engines, live auctions, game state"],
                ["Shared DB + Fair Queuing", "Logical (`tenant_id` + RLS)", "Lowest cost per tenant", "High-volume B2B SaaS SMB tiers"],
                ["Cell / Siloed DB per VIP", "Physical blast-radius isolation", "Higher base cost", "Regulated healthcare/FinTech enterprise tiers"]
            ]
        }
    }
];

window.SYSTEM_DESIGN_QUIZ = [
    {
        id: "q-littles-law",
        topic: "Capacity Math",
        question: "Your service handles 2,000 QPS with an average latency of 50 ms. Suddenly a slow DB query pushes average latency to 500 ms. By Little's Law (L = λ × W), what happens to concurrent in-flight requests?",
        options: [
            "Concurrency drops from 100 to 10 requests",
            "Concurrency jumps 10x from 100 to 1,000 requests—risking thread-pool exhaustion",
            "Concurrency stays flat at 100 because QPS didn't change",
            "Only p50 changes; worker threads are unaffected"
        ],
        answerIndex: 1,
        explanation: "By Little's Law (L = λ × W): at 50 ms (0.05 s), L = 2,000 × 0.05 = 100 in-flight requests. At 500 ms (0.5 s), L = 2,000 × 0.5 = 1,000 concurrent requests even though QPS stayed at 2,000!"
    },
    {
        id: "q-db-choice",
        topic: "Database Selection",
        question: "You are building a chat app receiving 350,000 message appends per second, where users mostly scroll recent messages within a single `channel_id`. Which primary storage engine fits best?",
        options: [
            "Single-node PostgreSQL with SQL LIKE search",
            "LSM-Tree wide-column store (Cassandra / ScyllaDB) partitioned by `channel_id`, clustered by `seq_id`",
            "Amazon S3 object per message",
            "A 3-node etcd Raft cluster for storing all chat messages"
        ],
        answerIndex: 1,
        explanation: "LSM-Trees convert random writes into fast sequential appends, and partitioning by `channel_id` with clustering key `seq_id` keeps all messages of one chat room sorted together for fast range scans."
    },
    {
        id: "q-cache-stampede",
        topic: "Caching",
        question: "A celebrity profile cached in Redis at 40,000 QPS expires at 12:00:00, and thousands of concurrent requests hit PostgreSQL at once with the identical query. What is this failure called, and what stops it?",
        options: [
            "Cache Penetration — fix with `OFFSET` pagination",
            "Cache Stampede — fix with singleflight request coalescing or stale-while-revalidate",
            "Split-Brain — fix with Two-Phase Commit",
            "Hot Shard — fix by switching HTTP 302 to 301"
        ],
        answerIndex: 1,
        explanation: "A single expired hot key causing thousands of identical concurrent DB queries is a Cache Stampede. `singleflight` collapses all 40,000 waiting threads into 1 DB query."
    },
    {
        id: "q-quorum",
        topic: "Consistency & Quorums",
        question: "In a leaderless database with N = 5 replicas, if writes require W = 3 acknowledgments, what is the minimum read quorum R needed to guarantee every read overlaps with the latest write?",
        options: [
            "R = 1",
            "R = 2",
            "R = 3 (since R + W > N -> 3 + 3 > 5)",
            "R = 5"
        ],
        answerIndex: 2,
        explanation: "Quorum overlap requires R + W > N. With N = 5 and W = 3, R must satisfy R + 3 > 5, so R = 3 (overlap of at least 1 up-to-date replica)."
    },
    {
        id: "q-consistent-hashing",
        topic: "Partitioning",
        question: "Why do distributed caches like Redis Cluster use Consistent Hashing with virtual nodes instead of `hash(key) % num_servers`?",
        options: [
            "Consistent Hashing avoids encrypting data over TLS",
            "When adding 1 server to a 10-server cluster, `% N` remaps ~90% of keys, while Consistent Hashing remaps only ~1/11 (~9%)",
            "Modulo hashing cannot distribute integer keys",
            "Consistent Hashing eliminates the need for TTLs"
        ],
        answerIndex: 1,
        explanation: "Changing N in `hash(key) % N` shifts almost every key's bucket, triggering massive cache misses. Consistent Hashing on a ring with virtual nodes moves only ~1/N keys."
    },
    {
        id: "q-outbox",
        topic: "Messaging & Reliability",
        question: "Your Order Service saves an order in PostgreSQL and then calls `kafka.publish(OrderCreated)`. Occasionally the server crashes after DB commit before Kafka publish succeeds. How do you fix this cleanly?",
        options: [
            "Write both the order and an `outbox_events` row in the SAME local Postgres transaction, then stream the outbox via CDC/poller",
            "Use HTTP Short Polling from Kafka",
            "Switch from Cursor Pagination to Offset Pagination",
            "Increase Redis TTL jitter to ±50%"
        ],
        answerIndex: 0,
        explanation: "The Transactional Outbox pattern eliminates dual-write bugs by committing business state and the outbound event atomically inside one local ACID transaction."
    },
    {
        id: "q-realtime",
        topic: "Real-Time Protocols",
        question: "You are building a live AI chatbot UI that streams generated tokens from server to browser (one-way) and wants automatic browser reconnect over standard HTTP without managing stateful WebSocket registries. Which protocol fits best?",
        options: [
            "Server-Sent Events (SSE)",
            "Short Polling every 50 ms",
            "UDP broadcast",
            "Two-Phase Commit (2PC)"
        ],
        answerIndex: 0,
        explanation: "SSE (`text/event-stream`) streams one-way server-to-client updates over standard HTTP/2 with built-in automatic reconnect, making it ideal for AI token streaming and live feeds."
    },
    {
        id: "q-auth",
        topic: "Auth & Security",
        question: "Why is issuing a 30-day stateless JWT without short expiration or a token check risky for high-security apps?",
        options: [
            "JWTs cannot carry user IDs",
            "If the JWT is stolen or the user logs out / gets banned, a purely stateless server will keep trusting it until the 30-day expiry",
            "JWT signatures require a database join on every request",
            "JWTs only work over WebSockets"
        ],
        answerIndex: 1,
        explanation: "Because stateless JWTs are verified locally without checking a session store, they cannot be revoked early unless you keep short 5–15 min lifetimes paired with revocable refresh tokens (or stateful Redis sessions)."
    },
    {
        id: "q-fencing",
        topic: "Concurrency & Locks",
        question: "Client A holds a Redis distributed lock, pauses for 20 seconds during Garbage Collection while its lock expires, Client B acquires the lock and updates storage, then Client A wakes up and overwrites Client B's data. What prevents this?",
        options: [
            "Monotonically increasing Fencing Tokens validated by the storage layer",
            "Converting SQL to GraphQL",
            "Increasing HTTP 301 browser caching",
            "Using `OFFSET 10000` pagination"
        ],
        answerIndex: 0,
        explanation: "When Client A's stale write arrives with Fencing Token 33 after storage already committed Token 34, storage rejects Token 33 and prevents silent corruption."
    },
    {
        id: "q-idempotency",
        topic: "Concurrency & APIs",
        question: "A mobile user taps 'Pay $50', the server charges their card, then the user's Wi-Fi drops before receiving HTTP 200 so the app retries the exact POST request. What ensures they are not charged $100?",
        options: [
            "Client sends a unique `Idempotency-Key` header; server checks stored key in an ACID transaction and returns the original 200 response",
            "Server uses `SELECT ... OFFSET 1`",
            "Server switches from B-Tree to Bloom Filter",
            "Client disables TLS"
        ],
        answerIndex: 0,
        explanation: "Idempotency keys let the server detect duplicate retries of the same logical operation and return the cached outcome without re-running the charge."
    },
    {
        id: "q-pagination",
        topic: "APIs & Data Modeling",
        question: "Why do high-scale social feeds use Cursor Pagination (`WHERE (ts, id) < (:ts, :id) LIMIT 20`) instead of `OFFSET 500000 LIMIT 20`?",
        options: [
            "Cursor pagination runs in O(log N) via an index seek and never skips or duplicates posts when new posts arrive",
            "SQL databases cannot execute `LIMIT 20` without cursors",
            "Offset pagination uses WebSockets",
            "Cursor pagination eliminates the need for indexes"
        ],
        answerIndex: 0,
        explanation: "`OFFSET 500000` forces the DB to scan and discard 500,000 rows every page load, and new inserts shift row positions. Cursor pagination seeks directly in O(log N)."
    },
    {
        id: "q-rollouts",
        topic: "Deployments & Migrations",
        question: "You need to rename column `full_name` to `display_name` on a live 500M-row Postgres table with zero downtime while old and new app servers run side-by-side. What is the safest approach?",
        options: [
            "Run `ALTER TABLE users RENAME COLUMN full_name TO display_name` directly during peak traffic",
            "Expand & Contract: add `display_name`, dual-write both columns, backfill old rows, deploy readers using `display_name`, then drop `full_name` later",
            "Shut down the database for 2 hours",
            "Move the table into a Bloom Filter"
        ],
        answerIndex: 1,
        explanation: "Expand & Contract guarantees backward compatibility during rolling deploys so old pods reading `full_name` and new pods reading `display_name` both succeed without errors."
    },
    {
        id: "q-multi-region",
        topic: "Multi-Region & DR",
        question: "Your global SaaS runs Active-Active in US-East and EU-West. Why should you avoid running synchronous Raft/2PC writes across the Atlantic on every user request?",
        options: [
            "Cross-ocean fiber RTT is 70–120 ms+, making every user write sluggish and risking outages if transatlantic links jitter",
            "TLS encryption does not work across regions",
            "Consistent Hashing only works inside one Availability Zone",
            "Active-Active databases cannot store UUIDs"
        ],
        answerIndex: 0,
        explanation: "Speed-of-light WAN latency (70–150 ms) makes synchronous cross-continent commits slow and fragile. Global Active-Active apps pin users to a Home Region (or use CRDTs/async replication) for fast local writes."
    },
    {
        id: "q-shuffle-sharding",
        topic: "Blast-Radius Isolation",
        question: "A multi-tenant SaaS runs 20 worker nodes and one noisy tenant sends a 'poison pill' workload that crashes its assigned workers. How does Shuffle Sharding (assigning 4 random nodes per tenant) protect other tenants?",
        options: [
            "It increases vertical CPU per node by 4x",
            "With C(20, 4) = 4,845 combinations, almost no other tenant shares the exact same 4 workers, bounding the blast radius",
            "It disables retries across the cluster",
            "It replaces Kafka with HTTP Short Polling"
        ],
        answerIndex: 1,
        explanation: "Shuffle Sharding isolates tenants combinatorially across shared pools: even if all 4 of Tenant A's workers go down, ~99% of other tenants still have healthy workers in their slice."
    },
    {
        id: "q-flink-watermarks",
        topic: "Stream Processing",
        question: "A mobile telemetry pipeline aggregates 1-minute user activity windows in Apache Flink, but phones in tunnels send events 3 minutes late. Why do you configure Event-Time Windows + Watermarks instead of Processing Time?",
        options: [
            "Processing Time drops all events larger than 64 bytes",
            "Event Time + Watermarks group events by when they actually occurred on the phone and allow a controlled lateness window before closing aggregates",
            "Watermarks automatically encrypt PII with KMS",
            "Processing Time requires Two-Phase Commit"
        ],
        answerIndex: 1,
        explanation: "Processing Time assigns late mobile events to the wrong minute bucket (creating fake spikes when a train exits a tunnel). Event Time + Watermarks accurately place events into their true historical window."
    },
    {
        id: "q-cqrs-event-sourcing",
        topic: "Enterprise Patterns",
        question: "A regulated trading & ledger platform needs an immutable audit trail of every state transition AND fast full-text + analytical dashboards without slowing down writes. Which architecture pattern fits?",
        options: [
            "Event Sourcing (append-only command log) + CQRS (async read projections in Postgres/Elasticsearch)",
            "Running `SELECT * LIKE '%...'` directly on the write-ahead log",
            "Using Short Polling every 10 ms",
            "Storing everything in a single global mutex"
        ],
        answerIndex: 0,
        explanation: "Event Sourcing preserves every domain event immutably for audit & deterministic replay, while CQRS feeds specialized read models independently without slowing write throughput."
    },
    {
        id: "q-bulkhead",
        topic: "Resilience Patterns",
        question: "Your Checkout Service calls both Inventory DB (fast, 3 ms) and an external Tax API (slow today, timing out at 10s). Suddenly Checkout's Inventory endpoints also start failing with 'no threads available'. Which missing pattern caused this?",
        options: [
            "Bloom Filter",
            "Bulkhead Pattern — Inventory and Tax API shared one global thread/connection pool instead of isolated pools",
            "SimHash deduplication",
            "Consistent Hashing"
        ],
        answerIndex: 1,
        explanation: "Without a Bulkhead (separate thread/semaphore pools per dependency), slow Tax API calls consumed 100% of Checkout's shared worker threads and starved healthy Inventory traffic."
    },
    {
        id: "q-disruptor-webrtc",
        topic: "Heavy Real-Time",
        question: "You are designing a live auction matching engine processing 200,000 bids/sec on hot items with <2 ms p99 latency. Why do systems like LMAX Disruptor outperform multi-threaded mutex locking here?",
        options: [
            "A Single-Writer pinned thread processes a lock-free ring buffer sequentially in L1/L2 CPU cache with zero mutex contention or context switching",
            "Mutex locks only work in Python",
            "Ring buffers automatically convert TCP into GraphQL",
            "It stores every bid in S3 before memory"
        ],
        answerIndex: 0,
        explanation: "Mutexes across 32 threads cause massive OS context-switching and CPU cache-line bouncing on hot keys. A Single-Writer ring buffer processes events lock-free in nanoseconds."
    }
];