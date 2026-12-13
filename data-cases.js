window.CASE_STUDIES = [
    {
        id: "case-url-shortener",
        title: "1. URL Shortener & Analytics Redirector (TinyURL)",
        domain: "Web Infrastructure & Caching",
        tags: ["Caching", "Sharding", "LLD", "Latency"],
        scaleBadge: "100M DAU · 11.5k Read QPS · 115 Write QPS",
        summary: "High-read, low-latency global URL shortening with collision-free Base62 keys, 301 vs. 302 redirect semantics, and async click analytics.",
        requirements: {
            functional: [
                "Shorten a long URL into a 7-character Base62 alias (optional custom alias & expiration TTL).",
                "Redirect short URL to original URL in < 15 ms p99.",
                "Track click counts, referrer, and country asynchronously without slowing redirects."
            ],
            nonFunctional: [
                "100:1 read-to-write ratio; 99.99% availability; strong uniqueness guarantee (no two URLs share a short code)."
            ]
        },
        capacityMath: [
            "Writes: 10M new URLs/day ÷ 86,400 ≈ 116 writes/sec (Peak ~350 QPS).",
            "Reads: 100:1 ratio -> 1B redirects/day ≈ 11,570 reads/sec (Peak ~35,000 QPS).",
            "Keyspace: 62^7 = 3.52 trillion unique codes (at 10M/day, lasts ~960 years).",
            "Storage (5 yrs): 10M × 365 × 5 = 18.25B records × 500 bytes ≈ 9.1 TB (27.3 TB with 3x replication).",
            "Cache RAM: Top 20% hot URLs/day = 2M × 500 bytes ≈ 1 GB — fits easily in a single Redis cluster."
        ],
        hldArchitecture: [
            "Write Path: Client -> API Gateway -> Shortener Service -> Counter Range Allocator (ZooKeeper/etcd) -> Base62 Encoder -> DynamoDB/Cassandra -> Return 201.",
            "Read Path: Client -> Edge CDN / L7 LB -> Redirect Service -> Redis Cache-Aside -> (Miss: DB + Bloom Filter check) -> 302 Found + async Kafka click event.",
            "301 vs. 302 Choice: Use HTTP 302 (Temporary) if accurate click analytics are needed so browsers hit the server; use 301 (Permanent) to offload repeat clicks to browser cache."
        ],
        lldDesign: {
            entities: [
                "UrlMapping { shortCode: string (PK), longUrl: string, userId: bigint, createdAt: timestamp, expiresAt: timestamp }",
                "RangeAllocator { currentId: AtomicLong, maxId: long, allocateNextBatch(): Range }"
            ],
            stateMachine: "ACTIVE -> EXPIRED (TTL reached) | DISABLED (abuse takedown) -> TOMBSTONED",
            concurrencyAndApi: "Each app server reserves a 1M-ID block via atomic CAS in etcd/ZooKeeper, encoding IDs locally in memory with zero DB lock contention. API: POST /v1/urls { longUrl, customAlias?, ttlSeconds? } -> 201 { shortUrl }."
        },
        tradeoffs: [
            "Pre-allocated Counter Ranges vs. MD5/SHA256 Hash Truncation: Counter ranges guarantee zero collisions and require no DB read-before-write, whereas truncated hashes need collision retries.",
            "302 vs. 301 Redirect: 302 preserves analytics visibility at the cost of higher server read QPS."
        ],
        failureModes: [
            {
                mode: "Cache Penetration via Random Bot Enumeration",
                mitigation: "Maintain a distributed Bloom Filter of all valid shortCodes and cache 404 misses for 60s."
            },
            {
                mode: "App Server Crash Loses Unused ID Block",
                mitigation: "Acceptable gap (at most 1M IDs out of 3.52 trillion); request a fresh range on restart."
            }
        ]
    },
    {
        id: "case-rate-limiter",
        title: "2. Distributed API Rate Limiter",
        domain: "Edge Gateway & Resilience",
        tags: ["Rate Limiting", "Caching", "Concurrency", "Latency"],
        scaleBadge: "1M RPS · < 1.5 ms Overhead · Redis Lua",
        summary: "Sub-millisecond multi-tenant rate limiting across hundreds of API gateway nodes without race conditions.",
        requirements: {
            functional: [
                "Enforce per-user, per-IP, and per-API-key quotas (e.g., 100 req/min with burst up to 20).",
                "Return HTTP 429 Too Many Requests with X-RateLimit-Remaining and Retry-After headers."
            ],
            nonFunctional: [
                "Added p99 latency < 2 ms; fail-open option if Redis is unreachable so legitimate traffic isn't blocked."
            ]
        },
        capacityMath: [
            "Traffic: 1,000,000 incoming API requests/sec across 200 gateway instances.",
            "Memory: 50M active keys × 64 bytes (key + tokens + timestamp) ≈ 3.2 GB RAM.",
            "Redis Cluster: 16 shards × ~62,500 atomic Lua evals/sec/shard (well within Redis's 100k+ ops/sec/core limit)."
        ],
        hldArchitecture: [
            "Client -> Envoy / API Gateway Middleware -> Consistent-Hashed Redis Cluster.",
            "Gateway runs an atomic Redis Lua script implementing Token Bucket or Sliding Window Counter in 1 network round-trip.",
            "Rule Config Service pushes quota rule updates via pub/sub to local in-memory caches on every gateway node."
        ],
        lldDesign: {
            entities: [
                "RateLimitRule { ruleId, domain, descriptorKey, maxTokens, refillRatePerSec }",
                "Decision { allowed: boolean, remaining: int, resetAfterMs: long }"
            ],
            stateMachine: "BUCKET_FULL -> CONSUMING -> THROTTLED (tokens < 1) -> REFILLING",
            concurrencyAndApi: "Atomic Redis Lua script reads (tokens, last_refill_ms), computes elapsed refill, decrements if >= 1, sets PEXPIRE, and returns [allowed, remaining] in one single-threaded Redis execution."
        },
        tradeoffs: [
            "Strict Central Redis Check vs. Local Token Batching: Central Redis Lua gives exact global limits with ~1 ms RTT; local batching (reserving 10 tokens in gateway RAM) cuts Redis QPS by 10x at the cost of slight quota overshoot."
        ],
        failureModes: [
            {
                mode: "Redis Shard Timeout / Network Blip",
                mitigation: "Configure 2 ms aggressive socket timeout and Fail-Open circuit breaker (fallback to local per-node limiter) so API availability stays 99.99%."
            },
            {
                mode: "Clock Skew Across Gateway Nodes",
                mitigation: "Use Redis server time (`redis.call('TIME')`) inside the Lua script rather than gateway wall clocks."
            }
        ]
    },
    {
        id: "case-news-feed",
        title: "3. Social News Feed / Home Timeline Service",
        domain: "Social Graph & Fan-Out",
        tags: ["Caching", "Messaging", "Sharding", "Consistency"],
        scaleBadge: "50M DAU · 5k Write QPS · 60k Read QPS",
        summary: "Hybrid Push/Pull fan-out architecture handling normal users in real time while preventing celebrity fan-out storms.",
        requirements: {
            functional: [
                "Publish posts (text/media links) and render a chronological or ranked home timeline of followed accounts.",
                "Support infinite cursor pagination and real-time new post indicators."
            ],
            nonFunctional: [
                "Timeline fetch p99 < 150 ms; post visible to followers within < 2 seconds."
            ]
        },
        capacityMath: [
            "Writes: 50M DAU × 2 posts/day = 100M posts/day ≈ 1,160 QPS (Peak ~4,000 QPS).",
            "Reads: 50M DAU × 10 feed loads/day = 500M reads/day ≈ 5,800 QPS (Peak ~25,000 QPS).",
            "Cache RAM: 50M users × 500 post_ids × 8 bytes = 200 GB across Redis cluster."
        ],
        hldArchitecture: [
            "Post Service writes post to Post DB (sharded by post_id) and emits PostCreated to Kafka.",
            "Fan-Out Workers inspect author's follower count: if < 50,000 followers (normal user), push post_id into each active follower's Redis Sorted Set (`ZADD feed:{uid} timestamp post_id`).",
            "If >= 50,000 followers (celebrity), skip fan-out-on-write; instead, Timeline Service merges the user's precomputed Redis feed with recent posts from followed celebrities at read time (Hybrid Fan-Out)."
        ],
        lldDesign: {
            entities: [
                "Post { postId (Snowflake ID), authorId, content, mediaUrls[], createdAt }",
                "TimelineEntry { postId, authorId, score }"
            ],
            stateMachine: "DRAFT -> PUBLISHED -> FANOUT_QUEUED -> MATERIALIZED | DELETED (tombstone filtered on read)",
            concurrencyAndApi: "Snowflake 64-bit IDs embed timestamp + workerId + sequence, giving time-ordered keys without coordination. API: GET /v1/feed?cursor={base64_ts_id}&limit=20."
        },
        tradeoffs: [
            "Pure Fan-Out-on-Write vs. Hybrid: Pure push takes 50+ seconds and saturates Redis when an account with 50M followers posts; Hybrid caps write amplification while keeping read latency under 150 ms."
        ],
        failureModes: [
            {
                mode: "Inactive User Cache Bloat",
                mitigation: "Only materialize Redis timelines for users active in the last 14 days; cold users rebuild their feed on login."
            },
            {
                mode: "Post Deletion After Fan-Out",
                mitigation: "Mark post deleted in Post Cache/DB; Post Hydration step filters out deleted IDs before returning JSON."
            }
        ]
    },
    {
        id: "case-realtime-chat",
        title: "4. Real-Time Chat & Presence System (WhatsApp / Slack)",
        domain: "Stateful Messaging & WebSockets",
        tags: ["Networking", "Storage", "Consistency", "Messaging"],
        scaleBadge: "100M DAU · 50M Concurrent Sockets · 120k Msg/s",
        summary: "Persistent bidirectional WebSockets, per-conversation monotonic sequencing, offline sync queues, and heartbeated presence.",
        requirements: {
            functional: [
                "1:1 and group messaging (up to 500 members) with sent/delivered/read receipts.",
                "Online/last-seen presence indicator and multi-device message sync."
            ],
            nonFunctional: [
                "End-to-end delivery p99 < 100 ms when recipient is online; zero message loss."
            ]
        },
        capacityMath: [
            "Concurrent Connections: 50M active WebSockets ÷ 100k sockets/gateway = 500 Chat Gateway nodes.",
            "Throughput: 10B messages/day ÷ 86,400 ≈ 115,700 msg/sec (Peak ~350k msg/sec).",
            "Storage: 10B msgs/day × 200 bytes = 2 TB/day = 730 TB/year (Cassandra/ScyllaDB LSM cluster)."
        ],
        hldArchitecture: [
            "Clients maintain TLS WebSockets to stateful Chat Gateways; a Redis Session Registry maps `userId -> { gatewayNodeId, deviceId }`.",
            "Sender sends message over WS -> Gateway -> Chat Service assigns per-channel monotonic sequence ID -> persists to ScyllaDB (partitioned by `channel_id`, clustered by `seq_id`).",
            "Chat Service looks up recipient's Gateway in Redis and pushes via internal gRPC stream; if offline, enqueues to Push Notification Service (APNs/FCM)."
        ],
        lldDesign: {
            entities: [
                "Message { channelId (PK), seqId (CK), clientMsgId (dedup), senderId, ciphertext, status }",
                "DeviceCursor { userId, deviceId, channelId, lastAckedSeqId }"
            ],
            stateMachine: "SENDING -> PERSISTED (1 check) -> DELIVERED_TO_DEVICE (2 checks) -> READ (blue checks)",
            concurrencyAndApi: "Client generates UUIDv7 `clientMsgId` for idempotent retry deduplication. On reconnect, client sends `SYNC { channelId, lastAckedSeqId }` to pull missed range `seqId > lastAckedSeqId`."
        },
        tradeoffs: [
            "Cassandra/ScyllaDB (LSM) vs. PostgreSQL: LSM handles 350k+ write appends/sec with high compression and fast clustering-key range scans per channel."
        ],
        failureModes: [
            {
                mode: "Chat Gateway Crash Drops 100k Sockets",
                mitigation: "Clients reconnect with exponential backoff + jitter (1–15s) to prevent thundering herd against Session Registry."
            },
            {
                mode: "Presence Heartbeat Storm",
                mitigation: "Batch presence updates every 15s and lazy-fetch presence only for visible contacts rather than broadcasting globally."
            }
        ]
    },
    {
        id: "case-notification-platform",
        title: "5. Multi-Channel Notification Platform (Push, SMS, Email)",
        domain: "Event-Driven Delivery & Reliability",
        tags: ["Messaging", "Rate Limiting", "Reliability", "LLD"],
        scaleBadge: "500M Notifications/Day · Priority Queues · DLQ",
        summary: "Priority-isolated, idempotent, user-preference-aware delivery across APNs, FCM, Twilio, and SES with vendor failover.",
        requirements: {
            functional: [
                "Deliver transactional (OTP, fraud alert) and promotional notifications via Push, SMS, and Email.",
                "Enforce user opt-out preferences, quiet hours, and per-user frequency caps."
            ],
            nonFunctional: [
                "Transactional OTP p99 < 3 seconds; at-least-once delivery with strict deduplication."
            ]
        },
        capacityMath: [
            "Volume: 500M notifications/day ≈ 5,800/sec average; burst campaigns hit 50,000/sec.",
            "Deduplication Cache: 500M × 32 bytes (notification_id) ≈ 16 GB Redis with 24h TTL."
        ],
        hldArchitecture: [
            "Producers call Notification API -> validates schema -> checks User Preference & Frequency Cap Cache -> publishes to priority-separated Kafka topics (`notif.critical`, `notif.transactional`, `notif.marketing`).",
            "Channel Workers (Push, SMS, Email) consume from isolated topics so a 10M marketing blast never delays a 2FA OTP.",
            "Vendor Router wraps third-party providers (Twilio/MessageBird, SES/SendGrid) with Circuit Breakers and per-vendor token-bucket rate limiters."
        ],
        lldDesign: {
            entities: [
                "NotificationRequest { idempotencyKey, userId, priority, channel, templateId, vars }",
                "DeliveryAttempt { notificationId, provider, attemptNo, status, providerMsgId }"
            ],
            stateMachine: "ACCEPTED -> FILTERED_OUT (opt-out/cap) | QUEUED -> SENDING -> DELIVERED | RETRYING -> DLQ",
            concurrencyAndApi: "Strategy pattern abstracts `ChannelProvider.send(payload)` with weighted failover (e.g., 80% Twilio, 20% Vonage; shift 100% on circuit open)."
        },
        tradeoffs: [
            "Separate Priority Topics vs. Single Queue: Separate topics add minor operational overhead but guarantee strict SLA isolation for critical alerts."
        ],
        failureModes: [
            {
                mode: "SMS Provider Outage or Throttling (HTTP 429)",
                mitigation: "Circuit breaker trips after 20% error rate, auto-routing traffic to backup SMS provider and re-queuing failed items with exponential backoff."
            },
            {
                mode: "Duplicate Kafka Consumer Delivery",
                mitigation: "Atomic `SET notif:{idempotencyKey} 1 NX EX 86400` in Redis before invoking external vendor API."
            }
        ]
    },
    {
        id: "case-ride-hailing",
        title: "6. Ride-Hailing & Real-Time Geo-Dispatch Engine (Uber / Lyft)",
        domain: "Geospatial Indexing & State Machines",
        tags: ["Sharding", "Concurrency", "Latency", "LLD"],
        scaleBadge: "10M Drivers · 2.5M GPS Updates/s · H3 Hex Grid",
        summary: "High-frequency geospatial driver ingestion, k-nearest driver search using H3 hexagonal cells, and atomic trip dispatch locking.",
        requirements: {
            functional: [
                "Ingest driver GPS coordinates every 4 seconds.",
                "Match rider with nearest available driver within seconds and stream live ETA."
            ],
            nonFunctional: [
                "Dispatch match latency < 1.5 s; never double-book the same driver to two riders."
            ]
        },
        capacityMath: [
            "Location Writes: 10M active drivers ÷ 4 sec = 2,500,000 GPS updates/sec.",
            "Memory: 10M drivers × 128 bytes (driverId, lat, lon, h3Index, status, updatedAt) ≈ 1.28 GB — fits in sharded in-memory geo-index!"
        ],
        hldArchitecture: [
            "Driver App -> UDP/gRPC Location Gateway -> Kafka (`driver.location`) -> Geospatial Index Service sharded by City / H3 Resolution-6 Hex ID.",
            "Match Service converts rider's `(lat, lon)` to H3 Resolution-8 hexagon + k-ring neighbors (~1–3 km radius), fetches candidate drivers, and ranks by road-network ETA (OSRM/Valhalla).",
            "Dispatch Service sends sequential or ring-batched offers to top drivers, acquiring an atomic distributed lease on the driver during the 15s accept window."
        ],
        lldDesign: {
            entities: [
                "DriverState { driverId, h3Cell, status: AVAILABLE|OFFERED|ON_TRIP, lockVersion }",
                "Trip { tripId, riderId, driverId, pickup, dropoff, state, fareQuote }"
            ],
            stateMachine: "REQUESTED -> DISPATCHING -> DRIVER_ASSIGNED -> ARRIVED -> IN_PROGRESS -> COMPLETED | CANCELED",
            concurrencyAndApi: "Optimistic CAS update on `DriverState` (`WHERE driverId = ? AND status = 'AVAILABLE'`) ensures at most one dispatch offer locks a driver at any instant."
        },
        tradeoffs: [
            "H3 Hexagonal Grid vs. Geohash: Geohashes distort near poles and have unequal neighbor distances; H3 hexagons have uniform equidistant neighbors, simplifying k-ring radius expansion."
        ],
        failureModes: [
            {
                mode: "Driver Goes Offline Mid-Offer",
                mitigation: "15-second Redis lease TTL auto-expires `OFFERED` state back to `AVAILABLE` (or `OFFLINE` if heartbeat stops) and advances to next candidate."
            },
            {
                mode: "Stadium Event Surge (100k Riders in 1 Hex)",
                mitigation: "Dynamic sub-sharding of hot city cells and surge-pricing backpressure to balance supply and demand."
            }
        ]
    },
    {
        id: "case-ticket-booking",
        title: "7. Flash-Sale Ticket Booking & Seat Inventory Engine",
        domain: "High-Contention Transactions",
        tags: ["Concurrency", "Caching", "Consistency", "LLD"],
        scaleBadge: "500k Waiting Users · 50k Seats · Zero Double-Booking",
        summary: "Virtual waiting rooms, timed Redis seat holds, and ACID database confirmation under extreme burst contention.",
        requirements: {
            functional: [
                "Browse stadium seat map with real-time availability.",
                "Hold selected seats for 10 minutes while user completes payment; release automatically on timeout."
            ],
            nonFunctional: [
                "Strict serializability on seat assignment (zero double-sells); sustain 100k+ requests/sec at on-sale second."
            ]
        },
        capacityMath: [
            "Burst Traffic: 500k users refreshing at T=0 -> Virtual Waiting Room admits 5,000 users/sec into booking flow.",
            "Inventory Size: 50,000 seats × 100 bytes ≈ 5 MB — small enough for ultra-fast single-event partition!"
        ],
        hldArchitecture: [
            "Edge CDN + Virtual Waiting Room (Token-issued FIFO queue in Redis) absorbs initial 500k spike.",
            "Seat Map Reads served from CDN/Redis cached snapshot refreshed every 500 ms.",
            "Seat Hold executes an atomic Redis Lua `SET seat:{eventId}:{seatId} {userId} NX EX 600` for instant 10-min hold, followed by durable Postgres `UPDATE seats SET status='HELD', hold_expires_at=... WHERE id=? AND status='AVAILABLE'`."
        ],
        lldDesign: {
            entities: [
                "Seat { eventId, seatId, section, row, number, status: AVAILABLE|HELD|BOOKED, version }",
                "BookingOrder { orderId, idempotencyKey, userId, seatIds[], totalCents, status }"
            ],
            stateMachine: "AVAILABLE -> HELD (10m timer) -> PAYMENT_PENDING -> BOOKED | RELEASED",
            concurrencyAndApi: "Payment webhook confirms booking inside a single ACID transaction verifying `status = 'HELD' AND hold_user_id = :uid AND hold_expires_at > NOW()`. Background sweeper reclaims expired holds."
        },
        tradeoffs: [
            "Pessimistic Row Locking vs. Redis Hold + DB CAS: Redis NX hold rejects 99% of losing clicks in < 1 ms without exhausting Postgres connection pools."
        ],
        failureModes: [
            {
                mode: "Payment Succeeds 1 Second After Hold Expires",
                mitigation: "If seat is still `AVAILABLE`, reclaim and complete booking; if already sold to another user, trigger automatic idempotent refund."
            },
            {
                mode: "Bots Scraping All Seats via Automated Holds",
                mitigation: "Limit max 4 active holds per verified user/account and require proof-of-work/CAPTCHA token from Waiting Room."
            }
        ]
    },
    {
        id: "case-job-scheduler",
        title: "8. Distributed Job Scheduler & Delayed Task Queue",
        domain: "Distributed Coordination & Storage",
        tags: ["Storage", "Messaging", "Reliability", "LLD"],
        scaleBadge: "100M Jobs/Day · Sub-Second Trigger Precision",
        summary: "Executing cron and one-off delayed jobs across thousands of workers with lease heartbeats and at-least-once reliability.",
        requirements: {
            functional: [
                "Schedule one-off delayed tasks (run_at timestamp) and recurring cron expressions.",
                "Support retries with exponential backoff, job cancellation, and execution history."
            ],
            nonFunctional: [
                "Trigger jitter < 500 ms; horizontally scalable storage and worker pools."
            ]
        },
        capacityMath: [
            "Volume: 100M scheduled jobs/day ≈ 1,160 executions/sec (Peak 10k/sec at top-of-minute cron ticks).",
            "Storage: 100M jobs × 512 bytes ≈ 51 GB/day."
        ],
        hldArchitecture: [
            "Job API persists jobs into time-bucketed partitions `(shard_id, execution_minute_bucket)` in Cassandra/Postgres.",
            "Poller Coordinators (assigned shards via etcd/ZooKeeper) query the current minute bucket every 200 ms for `run_at <= NOW()` and push ready jobs to Kafka (`jobs.ready`).",
            "Stateless Workers pull jobs, send periodic lease heartbeats, execute tasks, and commit completion."
        ],
        lldDesign: {
            entities: [
                "ScheduledJob { jobId, shardId, bucketMinute, runAt, cronExpr?, payload, state, attempt, maxRetries }",
                "ExecutionLease { jobId, workerId, leaseExpiresAt }"
            ],
            stateMachine: "SCHEDULED -> QUEUED -> LEASED (running) -> SUCCEEDED | RETRY_BACKOFF -> DEAD_LETTER",
            concurrencyAndApi: "Top-of-minute cron smoothing hashes `jobId % 60` seconds as an optional jitter offset so millions of hourly jobs don't fire at `:00.000` simultaneously."
        },
        tradeoffs: [
            "Redis ZSET Delay Queue vs. Partitioned DB + Kafka: Redis ZSET (`ZRANGEBYSCORE`) is blazing fast for < 50M jobs in RAM, while time-bucketed DB + Kafka scales to billions of durable jobs."
        ],
        failureModes: [
            {
                mode: "Worker Crashes Mid-Execution",
                mitigation: "Visibility timeout / lease expires after 30s without heartbeat; job returns to `QUEUED` and increments `attempt`."
            },
            {
                mode: "Top-of-Hour Cron Spike",
                mitigation: "Pre-fetch jobs 5 seconds ahead into Kafka partitions and autoscale workers based on Kafka consumer lag."
            }
        ]
    },
    {
        id: "case-web-crawler",
        title: "9. Distributed Web Crawler & Search Indexing Pipeline",
        domain: "Big Data Pipelines & Graph Traversal",
        tags: ["Networking", "Storage", "Caching", "LLD"],
        scaleBadge: "10B Pages/Month · ~3,850 Pages/s · Politeness Locks",
        summary: "Polite, deduplicated large-scale web crawling feeding an inverted search index.",
        requirements: {
            functional: [
                "Crawl billions of web pages continuously, respecting `robots.txt` and per-host crawl-delay politeness.",
                "Detect duplicate content, extract outbound links, and update an inverted search index."
            ],
            nonFunctional: [
                "Never hammer a single domain with concurrent requests; handle crawler traps (infinite calendars)."
            ]
        },
        capacityMath: [
            "Throughput: 10B pages ÷ (30 × 86,400) ≈ 3,858 pages/sec.",
            "Bandwidth: 3,858 pages/s × 250 KB avg HTML ≈ 965 MB/sec (~7.7 Gbps).",
            "Storage: 10B pages × 100 KB compressed ≈ 1 PB raw corpus + ~200 TB inverted index."
        ],
        hldArchitecture: [
            "URL Frontier splits into Front Queues (priority by PageRank/freshness) and Back Queues (1 queue per hostname, mapped to a single crawler thread for strict politeness).",
            "Fetcher Workers resolve DNS via local caching resolvers, check cached `robots.txt`, fetch HTML, and store raw content in Object Storage (S3).",
            "Parser & Deduplicator compute SimHash (near-duplicate detection) and Bloom Filter URL-seen checks before feeding newly discovered URLs back to the Frontier and sending parsed tokens to the Inverted Indexer."
        ],
        lldDesign: {
            entities: [
                "FrontierHostQueue { host, nextAllowedFetchTs, priority, urlHeap }",
                "DocumentMeta { urlHash, simHash, lastCrawledAt, contentPointer, outboundLinks[] }"
            ],
            stateMachine: "DISCOVERED -> FRONTIER_QUEUED -> FETCHING -> PARSED -> INDEXED | BLOCKED_BY_ROBOTS",
            concurrencyAndApi: "Consistent hashing by `hostname` routes all URLs of `example.com` to the same Frontier partition, enforcing per-host rate limits without distributed locks."
        },
        tradeoffs: [
            "SimHash vs. Exact SHA-256 Deduplication: Exact hashes miss pages differing only by an ad timestamp; 64-bit SimHash catches near-duplicates within Hamming distance <= 3."
        ],
        failureModes: [
            {
                mode: "Infinite URL Crawler Traps (`/calendar/2099/12/31`)",
                mitigation: "Enforce max URL path depth, query-parameter cardinality caps, and per-domain page budgets."
            },
            {
                mode: "DNS Resolution Bottleneck",
                mitigation: "Deploy dedicated local unbound/CoreDNS caching clusters on every fetcher node (standard `getaddrinfo` blocks threads)."
            }
        ]
    },
    {
        id: "case-distributed-kv-store",
        title: "10. Distributed Key-Value Store (Dynamo / Cassandra Architecture)",
        domain: "Distributed Storage Internals",
        tags: ["Sharding", "Replication", "Consistency", "Storage"],
        scaleBadge: "1M Ops/s · Tunable Quorum · Gossip + LSM",
        summary: "Masterless ring partitioning, tunable R+W>N quorums, hinted handoff, Merkle-tree anti-entropy, and LSM storage.",
        requirements: {
            functional: [
                "`get(key)`, `put(key, value, context)`, and `delete(key)` with sub-10 ms latency.",
                "Support adding/removing storage nodes online with automatic data rebalancing."
            ],
            nonFunctional: [
                "No single point of failure; configurable consistency per request (ONE, QUORUM, ALL)."
            ]
        },
        capacityMath: [
            "Cluster: 50 nodes × 20,000 ops/sec = 1,000,000 ops/sec; 50 nodes × 4 TB NVMe = 200 TB raw (~66 TB usable at RF=3)."
        ],
        hldArchitecture: [
            "Any node acts as Coordinator: hashes `key` on a Consistent Hash Ring (256 vnodes/node) to find the top N=3 preference-list replicas.",
            "Gossip Protocol spreads cluster membership and node health every second without a central master.",
            "Write Path: Coordinator sends writes to N replicas; waits for W acks. If a replica is temporarily down, another node stores a Hinted Handoff and replays it when the target recovers.",
            "Background Anti-Entropy compares Merkle Trees of key ranges between replicas to repair silent divergence."
        ],
        lldDesign: {
            entities: [
                "VersionedValue { key, bytes, hybridLogicalClock, tombstone: boolean }",
                "MerkleTree { rangeStart, rangeEnd, rootHash, childHashes[] }"
            ],
            stateMachine: "MEMTABLE_WRITE -> WAL_FSYNC -> SSTABLE_FLUSH -> LEVELED_COMPACTION",
            concurrencyAndApi: "Deletes write a Tombstone marker with a timestamp rather than removing immediately, preventing deleted keys from resurrecting during read-repair before compaction."
        },
        tradeoffs: [
            "Last-Write-Wins (HLC) vs. Vector Clocks: HLC timestamps are compact and simple but can drop concurrent updates; Vector Clocks preserve concurrent siblings for client resolution."
        ],
        failureModes: [
            {
                mode: "Sloppy Quorum Split-Brain",
                mitigation: "Use Strict Quorum (`R + W > N` on the primary preference list) when strong consistency is required; reserve Sloppy Quorum for high-availability writes."
            },
            {
                mode: "Tombstone Accumulation Slowing Range Scans",
                mitigation: "Tune `gc_grace_seconds` and run periodic major/leveled compactions to purge expired tombstones."
            }
        ]
    },
    {
        id: "case-video-streaming",
        title: "11. Video Streaming & Adaptive Bitrate Pipeline (YouTube / Netflix)",
        domain: "Media Processing & Edge Delivery",
        tags: ["Caching", "Networking", "Messaging", "Storage"],
        scaleBadge: "1B Views/Day · DAG Transcoding · HLS/DASH ABR",
        summary: "Chunked parallel video transcoding into multi-bitrate HLS/DASH segments delivered via tiered ISP edge CDNs.",
        requirements: {
            functional: [
                "Upload large video files (up to 50 GB) reliably with resumable chunks.",
                "Stream smoothly across 3G mobile to 4K TV with automatic quality switching."
            ],
            nonFunctional: [
                "Video startup time < 1.5 s; rebuffering ratio < 0.2%."
            ]
        },
        capacityMath: [
            "Playback Bandwidth: 500k concurrent streams × 5 Mbps avg = 2.5 Tbps egress (95%+ served from edge CDN PoPs).",
            "Storage: 500k uploads/day × 500 MB (all ABR renditions) = 250 TB/day."
        ],
        hldArchitecture: [
            "Upload Service issues pre-signed multipart S3 URLs; client uploads 5 MB chunks directly to Object Storage.",
            "DAG Transcoding Pipeline splits video at GOP (Group of Pictures) keyframes into 2–4 second segments and encodes 360p/720p/1080p/4K in H.264/AV1 in parallel across spot workers.",
            "Packager generates HLS (`.m3u8`) and DASH (`.mpd`) manifests pointing to `.ts`/`.fmp4` segments cached at ISP-embedded CDN nodes (Open Connect style)."
        ],
        lldDesign: {
            entities: [
                "VideoAsset { videoId, status, durationSec, manifestUrl, drmKeyId }",
                "TranscodeTask { videoId, segmentIndex, profile: '1080p_av1', outputUri }"
            ],
            stateMachine: "UPLOADING -> SPLITTING_GOPS -> TRANSCODING_DAG -> PACKAGING -> PUBLISHED",
            concurrencyAndApi: "Client Adaptive Bitrate (ABR) player measures download throughput + buffer fill every 2s and requests the next segment from the optimal bitrate track."
        },
        tradeoffs: [
            "Pre-transcoding All Profiles vs. Just-in-Time Transcoding: Pre-transcode popular videos across all resolutions; lazily transcode niche/long-tail resolutions on first request."
        ],
        failureModes: [
            {
                mode: "Single Transcode Worker Spot Termination",
                mitigation: "Because video is split into independent 4-second GOP chunks, only that 4s segment task retries on another worker."
            },
            {
                mode: "Origin Bandwidth Spike on Viral Release",
                mitigation: "Request collapsing (origin shield) ensures only 1 edge-miss request per segment hits S3 while thousands of concurrent viewers coalesce."
            }
        ]
    },
    {
        id: "case-payment-ledger",
        title: "12. Payment Processing & Double-Entry Ledger Engine (Stripe)",
        domain: "FinTech & Strong Consistency",
        tags: ["Consistency", "Concurrency", "Messaging", "LLD"],
        scaleBadge: "10k TPS · Double-Entry ACID · Zero Money Lost/Duplicated",
        summary: "Immutable double-entry accounting, idempotent payment intents, external PSP orchestration, and automated reconciliation.",
        requirements: {
            functional: [
                "Authorize, capture, and refund card/bank payments with strict idempotency.",
                "Record every cent as balanced debit and credit ledger entries (`SUM(debits) == SUM(credits)`)."
            ],
            nonFunctional: [
                "Strict ACID serializability; complete audit trail; automated daily reconciliation against bank settlement files."
            ]
        },
        capacityMath: [
            "Throughput: 10,000 payment TPS peak; each payment writes ~4 ledger rows = 40,000 ledger inserts/sec (sharded CockroachDB / Citus Postgres)."
        ],
        hldArchitecture: [
            "Payment API requires `Idempotency-Key` header -> checks `idempotency_keys` table inside DB transaction.",
            "Payment Orchestrator persists `PaymentIntent` (`REQUIRES_CAPTURE`) -> calls external PSP (Visa/Adyen) outside the DB lock -> updates state and writes Transactional Outbox event.",
            "Immutable Double-Entry Ledger Service appends balanced `LedgerEntry` rows (`account_id, direction: DEBIT|CREDIT, amount_cents`) and updates materialized account balances via optimistic version checks."
        ],
        lldDesign: {
            entities: [
                "PaymentIntent { intentId, idempotencyKey, amountCents, currency, state, pspRef }",
                "LedgerEntry { entryId, txId, accountId, direction, amountCents, createdAt }"
            ],
            stateMachine: "CREATED -> AUTHORIZING -> AUTHORIZED -> CAPTURING -> CAPTURED -> REFUNDED | FAILED",
            concurrencyAndApi: "Never `UPDATE` or `DELETE` ledger rows; corrections append a new reversing `txId` referencing the original transaction."
        },
        tradeoffs: [
            "Synchronous PSP Call Inside DB Transaction vs. Two-Step State Machine: Never hold a DB row lock while waiting 800 ms for an external bank HTTP call; transition to `AUTHORIZING` first, commit, call PSP, then commit result."
        ],
        failureModes: [
            {
                mode: "Network Timeout After PSP Charges Card",
                mitigation: "Async Reconciliation Worker queries PSP status by `intentId` and safely transitions `AUTHORIZING -> CAPTURED` idempotently."
            },
            {
                mode: "Hot Merchant Account Row Contention",
                mitigation: "Shard high-volume merchant settlement accounts into N sub-accounts (salted buckets) and sum across buckets for payout."
            }
        ]
    },
    {
        id: "case-collaborative-docs",
        title: "13. Real-Time Collaborative Document & Whiteboard Sync (Google Docs / Figma)",
        domain: "CRDTs, OT & Real-Time Collaboration",
        tags: ["Consistency", "Networking", "LLD", "Storage"],
        scaleBadge: "1,000 Editors/Doc · < 50 ms Keystroke Sync · Offline Merge",
        summary: "Conflict-free concurrent text and canvas editing using CRDTs/OT, WebSocket room servers, and periodic snapshot compaction.",
        requirements: {
            functional: [
                "Multiple users edit the same document or canvas simultaneously with live cursor presence.",
                "Support offline edits that merge cleanly upon reconnection without overwriting peer work."
            ],
            nonFunctional: [
                "Peer edit propagation p99 < 80 ms; deterministic convergence across all replicas."
            ]
        },
        capacityMath: [
            "Op Rate: 1,000 active editors in 1 doc × 3 keystrokes/sec = 3,000 ops/sec/doc (~150 KB/sec broadcast).",
            "Storage: Append-only operation log compacted into full document snapshots every 500 ops or 60 seconds."
        ],
        hldArchitecture: [
            "Consistent hashing routes all WebSockets for `docId` to the same stateful Collaboration Room Server (with warm standby).",
            "Clients encode edits as CRDT operations (Yjs / Automerge) or Operational Transformation (OT) deltas with Lamport/vector timestamps.",
            "Room Server broadcasts ops to connected peers in memory, appends ops to Redis Stream / Kafka, and a Snapshot Worker periodically compacts ops into S3 + Postgres."
        ],
        lldDesign: {
            entities: [
                "CrdtOperation { docId, clientId, clock, originLeftId, originRightId, value }",
                "DocSnapshot { docId, snapshotSeq, binaryState, updatedAt }"
            ],
            stateMachine: "SYNCED -> LOCAL_PENDING -> ACKED_BY_SERVER -> COMPACTED_INTO_SNAPSHOT",
            concurrencyAndApi: "CRDT character IDs `(clientId, monotonicClock)` guarantee commutative, associative, idempotent merges regardless of message arrival order."
        },
        tradeoffs: [
            "CRDTs vs. Central Server OT: OT requires a single central authority to transform indices sequentially; CRDTs allow peer-to-peer and offline edits to merge mathematically without a central sequencer, at the cost of extra metadata per character."
        ],
        failureModes: [
            {
                mode: "Collaboration Room Server Node Crash",
                mitigation: "Clients reconnect to new room owner, which loads the latest S3 snapshot plus trailing ops from Kafka/Redis Stream."
            },
            {
                mode: "CRDT Tombstone Memory Growth on Heavy Deletion",
                mitigation: "Garbage-collect deleted character tombstones once all active session cursors advance past the causal horizon."
            }
        ]
    },
    {
        id: "case-observability-pipeline",
        title: "14. Distributed Metrics, Logs & Tracing Pipeline (Datadog / OpenTelemetry)",
        domain: "High-Throughput Time-Series & Telemetry",
        tags: ["Storage", "Messaging", "Sharding", "Latency"],
        scaleBadge: "10M Metrics/s · 500k Spans/s · Gorilla Compression",
        summary: "Ingesting millions of metrics, logs, and distributed traces per second using columnar/TSDB compression and tail-based trace sampling.",
        requirements: {
            functional: [
                "Collect host/service metrics, structured logs, and OpenTelemetry traces across 50,000+ containers.",
                "Query dashboards and trigger PagerDuty alerts within < 10 seconds of metric emission."
            ],
            nonFunctional: [
                "Survive traffic spikes during outages (when error logs jump 20x) without crashing application hosts."
            ]
        },
        capacityMath: [
            "Metrics Ingest: 10M data points/sec × 16 bytes (uncompressed) = 160 MB/s -> Gorilla XOR/delta-of-delta compression shrinks to ~1.5 bytes/point (15 MB/s!).",
            "Logs Ingest: 500 MB/s raw -> Zstd compression (5:1) = 100 MB/s (~8.6 TB/day)."
        ],
        hldArchitecture: [
            "OpenTelemetry Sidecar/DaemonSet Agents batch and compress telemetry locally with bounded ring buffers (drops debug logs before affecting app CPU/RAM).",
            "Ingest Gateways write raw streams to Kafka, decoupling ingestion from storage.",
            "Time-Series DB (VictoriaMetrics/M3DB) indexes tags via inverted index and stores Gorilla-compressed chunks; Logs go to ClickHouse/OpenSearch; Tail-Based Samplers keep 100% of error/slow traces and 1% of healthy traces."
        ],
        lldDesign: {
            entities: [
                "TimeSeriesPoint { metricName, tagsMap, timestampMs, float64Value }",
                "TraceSpan { traceId (128-bit), spanId, parentSpanId, serviceName, durationUs, status }"
            ],
            stateMachine: "EMITTED -> AGENT_BUFFERED -> KAFKA_INGESTED -> DOWNSAMPLED_1M_1H -> COLD_OBJECT_STORE",
            concurrencyAndApi: "Consistent hashing by `traceId` routes all spans of a single distributed request to the same Tail-Sampling Collector so it can inspect the entire trace before deciding to keep or drop."
        },
        tradeoffs: [
            "Head-Based vs. Tail-Based Trace Sampling: Head sampling decides at the root service (cheap, but misses 99% of downstream errors); Tail sampling buffers spans for 10s so 100% of p99/5xx traces are captured."
        ],
        failureModes: [
            {
                mode: "High-Cardinality Tag Explosion (e.g., `user_id` or `request_uuid` as metric label)",
                mitigation: "Enforce per-tenant active series caps at the ingest gateway and reject unbounded labels."
            },
            {
                mode: "Error Log Storm During Production Outage",
                mitigation: "Agent ring-buffer backpressure + dynamic sampling rules prioritize `ERROR` metrics/alerts over verbose `INFO` log lines."
            }
        ]
    },
    {
        id: "case-parking-lot-lld",
        title: "15. Multi-Level Smart Parking Lot & EV Charging LLD System",
        domain: "Object-Oriented Modeling & Concurrency",
        tags: ["LLD", "Design Patterns", "Concurrency", "APIs"],
        scaleBadge: "OOD Architecture · Strategy + State + Optimistic Locking",
        summary: "Complete object-oriented Low-Level Design with class hierarchies, spot allocation strategies, dynamic pricing, concurrency control, and REST contracts.",
        requirements: {
            functional: [
                "Support multiple entry/exit gates, floors, and spot types (Compact, Large, Handicapped, EV_Charger).",
                "Assign nearest available compatible spot on entry, compute tiered + EV kWh fees on exit, and update live floor display boards."
            ],
            nonFunctional: [
                "Zero double-assignment when two cars enter different gates simultaneously; extensible pricing rules."
            ]
        },
        capacityMath: [
            "Scale: 5 floors × 400 spots = 2,000 spots; peak gate throughput ~30 entries/min; state fits in single transactional DB + in-memory min-heaps per `(floor, spotType)`."
        ],
        hldArchitecture: [
            "Gate Terminals (Entry Kiosk / LPR Camera / Exit Payment Terminal) -> Parking Controller Service -> PostgreSQL (`spots`, `tickets`, `payments`) + Redis Pub/Sub updating digital floor counters."
        ],
        lldDesign: {
            entities: [
                "ParkingSpot { spotId, floor, type: COMPACT|LARGE|EV, status: FREE|OCCUPIED|RESERVED, version }",
                "Ticket { ticketId, licensePlate, spotId, entryTime, exitTime, status: ACTIVE|PAID }",
                "Interfaces: SpotAllocationStrategy (NearestGateStrategy), PricingStrategy (HourlyWithEvEnergyDecorator)"
            ],
            stateMachine: "Spot: FREE -> OCCUPIED -> FREE | Ticket: ISSUED -> CALCULATING_FEE -> PAID -> EXITED",
            concurrencyAndApi: "Allocation pops candidate spot from priority queue and executes `UPDATE spots SET status='OCCUPIED', version=version+1 WHERE spot_id=? AND status='FREE' AND version=?`. If 0 rows updated, retry next spot in heap."
        },
        tradeoffs: [
            "In-Memory PriorityQueue + DB Optimistic CAS vs. `SELECT ... FOR UPDATE SKIP LOCKED`: `SKIP LOCKED` in Postgres lets concurrent entry gates grab distinct free spots in a single atomic SQL query without application-level heap drift."
        ],
        failureModes: [
            {
                mode: "Exit Gate Network Offline During Payment",
                mitigation: "Support offline signed QR grace-period passes and store-and-forward payment reconciliation at the terminal."
            },
            {
                mode: "Sensor Drift (Car Leaves Without Scanning Ticket)",
                mitigation: "Overhead ultrasonic/camera occupancy sensors reconcile physical state with ticket state and alert attendants on mismatch."
            }
        ]
    },
    {
        id: "case-fraud-streaming",
        title: "16. Real-Time Fraud Detection & Stateful Stream Engine (Flink + Feature Store)",
        domain: "Stateful Stream Processing & ML Scoring",
        tags: ["Messaging", "Latency", "Storage", "Reliability"],
        scaleBadge: "500k Events/s · <20 ms Fraud Score · Flink + EOS",
        summary: "Sub-20 ms real-time payment risk scoring combining Apache Flink sliding-window velocity features, Redis Feature Store, and bulkhead-isolated ML inference.",
        requirements: {
            functional: [
                "Score every card swipe or transfer synchronously in <20 ms before authorizing payment.",
                "Compute real-time sliding-window velocity features (e.g., tx count in last 60s, distinct cards on device in 10m) and log outcomes for offline model training."
            ],
            nonFunctional: [
                "99.99% availability (never stall valid payments if ML model hangs); zero double-counted aggregates on worker restarts (EOS)."
            ]
        },
        capacityMath: [
            "Throughput: 500,000 events/sec peak × 512 bytes = 256 MB/s Kafka ingest.",
            "Feature Store RAM: 100M active cards/devices × 256 bytes ≈ 25.6 GB Redis cluster.",
            "State Checkpoints: Flink RocksDB state (~80 GB) incrementally snapshotted to S3 every 30s."
        ],
        hldArchitecture: [
            "Synchronous Scoring Path: Payment Gateway -> Risk Scorer (Bulkhead + 15 ms timeout) -> fetches pre-computed real-time features from Redis Feature Store -> runs ONNX ML model locally in memory -> ALLOW | CHALLENGE (3DS) | BLOCK.",
            "Async Streaming Path: Payment Gateway emits transaction events to Kafka (`tx.events`) -> Apache Flink consumes partitioned by `card_id` / `device_id` using Event-Time Sliding Windows + Watermarks -> updates Redis Feature Store and S3 Iceberg Lakehouse.",
            "Approximate Sketches: HyperLogLog in Flink tracks `distinct_cards_per_device` in ~1.5 KB per device instead of keeping unbounded hash sets."
        ],
        lldDesign: {
            entities: [
                "RiskFeatureVector { entityId, txCount1m, spendSum1h, distinctCardsHll, geoVelocityKmh, updatedAt }",
                "RiskDecision { txId, score: float, action: ALLOW|STEP_UP_3DS|BLOCK, modelVersion, latencyMs }"
            ],
            stateMachine: "EVENT_RECEIVED -> FEATURES_HYDRATED -> SCORED -> ALLOWED | STEP_UP_3DS | BLOCKED",
            concurrencyAndApi: "Risk Scorer uses a strict 15 ms Bulkhead + Circuit Breaker: if Redis or ML times out, falls back to fast local rule engine (`amount > $5,000 -> 3DS`) rather than blocking checkout."
        },
        tradeoffs: [
            "Pre-Computed Async Flink Features + Local ONNX vs. Synchronous Graph DB Queries: Querying 1-hour history from a DB at checkout takes 80–200 ms; Flink pre-aggregates windows continuously so checkout reads 1 Redis key in 0.5 ms."
        ],
        failureModes: [
            {
                mode: "Late-Arriving Offline Mobile Events Skewing Windows",
                mitigation: "Use Event-Time Watermarks with a 60s allowed-lateness buffer in Flink, routing ultra-late events to the Iceberg Lakehouse for model retraining."
            },
            {
                mode: "ML Inference Container CPU Spike",
                mitigation: "Bulkhead thread isolation + circuit breaker degrades gracefully to deterministic heuristic rules within 15 ms."
            }
        ]
    },
    {
        id: "case-live-bidding-engine",
        title: "17. Ultra-Low-Latency Live Bidding & Matching Engine (Disruptor + CQRS)",
        domain: "Heavy Real-Time & Deterministic State",
        tags: ["Concurrency", "Latency", "Messaging", "LLD"],
        scaleBadge: "200k Bids/s · <5 ms Match · Single-Writer + Event Sourcing",
        summary: "Lock-free single-writer matching using an LMAX Disruptor ring buffer, Event Sourcing for deterministic replay, and CQRS WebSocket read projections.",
        requirements: {
            functional: [
                "Accept 200,000 concurrent bids/orders per second across live auctions/markets with strict price-time priority.",
                "Broadcast live top-bid updates to 2M watching spectators within <50 ms."
            ],
            nonFunctional: [
                "Matching core p99 < 5 ms; zero mutex lock contention; complete deterministic audit & crash replay."
            ]
        },
        capacityMath: [
            "Write Core: 200k bids/s partitioned across 16 Single-Writer Matching Shards (~12.5k bids/s/shard, easily handled in L1/L2 CPU cache).",
            "Spectator Fan-Out: 2M WebSocket viewers ÷ 100k sockets/node = 20 Edge Push Gateways receiving throttled 100 ms ticker snapshots."
        ],
        hldArchitecture: [
            "Command (Write) Path: Client -> L7 Gateway -> Consistent-Hashed Router (by `auction_id`) -> Matching Engine Shard.",
            "Inside Matching Shard: Single-Writer thread reads a lock-free Ring Buffer (LMAX Disruptor), validates & matches bids purely in RAM (~10 µs), and appends domain events (`BidAccepted`, `Outbid`) to an immutable Event Log (Aeron/Kafka).",
            "CQRS Query (Read) Path: Separate Read Projection Workers consume the Event Log to update Redis/Postgres snapshots and push coalesced updates every 100 ms to Spectator WebSocket Gateways."
        ],
        lldDesign: {
            entities: [
                "BidCommand { commandId (idempotency), auctionId, bidderId, amountCents, timestampNs }",
                "AuctionEvent { eventSeq, auctionId, type: BID_PLACED|OUTBID|SETTLED, payload }"
            ],
            stateMachine: "RECEIVED -> RING_BUFFERED -> MATCHED_IN_RAM -> EVENT_PERSISTED -> PROJECTED_TO_VIEWERS",
            concurrencyAndApi: "Zero locks inside the matching loop: pinning `auctionId` to 1 dedicated thread/actor eliminates mutex contention and guarantees deterministic sequence replay from the Event Store."
        },
        tradeoffs: [
            "Single-Writer Ring Buffer + Event Sourcing vs. Multi-Threaded SQL Transactions: SQL row locks collapse past ~5k bids/sec on one hot auction; single-writer RAM matching sustains 500k+ ops/sec per core."
        ],
        failureModes: [
            {
                mode: "Primary Matching Shard Hardware Failure",
                mitigation: "Warm standby replica consumes the exact same Event Log in real time (active-passive hot shadow) and takes over in <500 ms with identical in-memory order book."
            },
            {
                mode: "Spectator WebSocket Thundering Herd on Auction Close",
                mitigation: "Throttle spectator ticker broadcasts to 100 ms coalesced deltas and drain gateway sockets with jittered reconnects."
            }
        ]
    },
    {
        id: "case-multi-region-cells",
        title: "18. Global Multi-Region Active-Active SaaS Platform (Cells + Shuffle Sharding)",
        domain: "Enterprise Multi-Region & Blast-Radius Isolation",
        tags: ["Distributed Systems", "Reliability", "Sharding", "Replication"],
        scaleBadge: "3 Continents · RPO < 5s · RTO < 30s · Cell Isolation",
        summary: "Globally distributed Active-Active architecture using Home-Region Pinning, Cell-Based fault boundaries, Shuffle Sharding, and KMS Envelope Encryption.",
        requirements: {
            functional: [
                "Serve North America, Europe (GDPR), and APAC tenants from local regions with <50 ms API latency.",
                "Isolate noisy enterprise tenants and bad deployments so single faults affect <2% of customers."
            ],
            nonFunctional: [
                "99.995% global availability; RPO < 5 seconds and RTO < 30 seconds during an entire cloud region outage."
            ]
        },
        capacityMath: [
            "Cell Sizing: 50 independent Cells × 10,000 tenants/cell = 500,000 orgs; each cell has capped DB/Redis/Kafka capacity.",
            "Shuffle Sharding: Assigning 4 of 20 shared edge/worker nodes per org creates C(20,4) = 4,845 unique slices (<0.1% overlap)."
        ],
        hldArchitecture: [
            "Edge Routing: Anycast BGP + GeoDNS routes users to nearest Edge Envoy PoP -> Global Cell Directory (cached locally) looks up `tenant_id -> { homeRegion, cellId }`.",
            "Inside Each Cell (Self-Contained Stack): Dedicated L7 LB, Stateless Services, Weighted Fair-Queued Kafka, Redis, and Tenant-Isolated DB encrypted with per-tenant KMS DEKs (Envelope Encryption).",
            "Cross-Region DR & Failover: Non-EU cells stream encrypted WAL/CDC asynchronously to a peer standby cell (RPO ~1–5s). Automated Chaos drills verify Anycast drains a dead region in <30s."
        ],
        lldDesign: {
            entities: [
                "TenantDirectory { tenantId, homeRegion: US|EU|APAC, cellId, kmsKeyArn, isolationTier }",
                "CellHealthLease { cellId, region, status: HEALTHY|DRAINING|FAILED_OVER, rpoLagMs }"
            ],
            stateMachine: "HOME_ACTIVE -> DEGRADED_MONITOR -> DRAINING_TRAFFIC -> FAILED_OVER_TO_PEER -> RESYNCED",
            concurrencyAndApi: "Home-Region Pinning ensures all writes for a tenant stay inside one region (avoiding 120 ms cross-ocean Raft locks) while metadata Control Plane replicates via globally cached read-only snapshots."
        },
        tradeoffs: [
            "Cell-Based + Home-Pinned Active-Active vs. Global Shared Cluster: Cells duplicate baseline infra per unit, but completely prevent a single bad schema deploy, DDoS, or noisy tenant from causing a global outage."
        ],
        failureModes: [
            {
                mode: "Entire Cloud Region Outage (e.g., US-East Down)",
                mitigation: "Global Health Controller flips affected cells' DNS/Anycast weights to peer US-West standby cells within 30s (RTO < 30s, RPO < 5s)."
            },
            {
                mode: "Noisy Enterprise Tenant Saturating Shared Cell Workers",
                mitigation: "Shuffle Sharding isolates worker slices while Weighted Fair Queuing throttles excess bulk jobs per `tenantId`."
            }
        ]
    }
];