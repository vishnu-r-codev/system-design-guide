(function () {
    "use strict";

    // Declarative HLD + LLD Architecture Diagrams for all 15 Case Studies.
    // Self-contained vector icons (<symbol> + <use>), plain-English labels,
    // "Why it's here" component details, and interactive step-by-step walkthroughs.

    const DIAG_WIDTH = 1040;

    // 24x24 Lucide-style stroke icon paths (inherit stroke via currentColor)
    const ICON_PATHS = {
        user: '<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
        globe: '<circle cx="12" cy="12" r="10"/><path d="M2 12h20"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>',
        phone: '<rect x="6" y="2" width="12" height="20" rx="2"/><line x1="12" y1="18" x2="12.01" y2="18"/>',
        car: '<path d="M14 16H9m10 0h3v-3.15a1 1 0 0 0-.84-.99L16 11l-2.7-3.6a1 1 0 0 0-.8-.4H5.24a2 2 0 0 0-1.8 1.1l-.8 1.63A6 6 0 0 0 2 12.42V16h2"/><circle cx="6.5" cy="16.5" r="2.5"/><circle cx="16.5" cy="16.5" r="2.5"/>',
        shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>',
        bolt: '<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>',
        database: '<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/><path d="M3 12c0 1.66 4 3 9 3s9-1.34 9-3"/>',
        stream: '<path d="M4 6h16"/><path d="M4 12h16"/><path d="M4 18h12"/><polyline points="17 15 20 18 17 21"/>',
        server: '<rect x="2" y="3" width="20" height="8" rx="2"/><rect x="2" y="13" width="20" height="8" rx="2"/><line x1="6" y1="7" x2="6.01" y2="7"/><line x1="6" y1="17" x2="6.01" y2="17"/>',
        cog: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>',
        lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
        clock: '<circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15 14"/>',
        bell: '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/>',
        chat: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
        card: '<rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/>',
        video: '<rect x="2" y="4" width="20" height="16" rx="2"/><polygon points="10 9 16 12 10 15 10 9"/>',
        doc: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="8" y1="13" x2="16" y2="13"/><line x1="8" y1="17" x2="13" y2="17"/>',
        search: '<circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>',
        chart: '<line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/>',
        cloud: '<path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9z"/>',
        table: '<rect x="3" y="4" width="18" height="16" rx="2"/><line x1="3" y1="10" x2="21" y2="10"/><line x1="9" y1="10" x2="9" y2="20"/>'
    };

    const CASE_DIAGRAMS = {
        "case-url-shortener": {
            height: 416,
            caption: "Reads outnumber writes 100:1, so we isolate them: Writes reserve collision-free ID blocks in memory, while Reads hit Redis cache first and log clicks asynchronously.",
            mentalModel: "Key Insight: Never query the database just to check if a random short code collides. Reserve unique number ranges in memory and convert each number to Base62 (a-z, A-Z, 0-9) for guaranteed 0% collisions.",
            zones: [
                { x: 16, y: 16, w: 1008, h: 124, label: "Write Path · Create Short URL (116 avg / 350 peak req/s)" },
                { x: 16, y: 156, w: 1008, h: 244, label: "Read & Analytics Path · <15 ms Redirect (11.5k avg / 35k peak req/s)" }
            ],
            nodes: [
                { id: "w_client", x: 30, y: 50, w: 150, h: 64, kind: "client", icon: "user", title: "User / API Client", sub: "POST /v1/urls", detail: "Sends a long URL (and optional custom alias or expiry). Why separate from reads? Creating links happens 100x less often than clicking them." },
                { id: "gateway", x: 274, y: 50, w: 154, h: 64, kind: "edge", icon: "shield", title: "API Gateway", sub: "Auth + Rate Limit", detail: "Checks API key/login and limits abusive creation bursts before traffic reaches backend servers." },
                { id: "shortener", x: 522, y: 50, w: 168, h: 64, kind: "service", icon: "server", title: "Shortener Service", sub: "ID -> 7-Char Base62", detail: "Converts an integer ID from its local block into a 7-char Base62 code (e.g., '3k9aB2x'). Why? Zero hash collisions and no DB check needed." },
                { id: "etcd", x: 796, y: 50, w: 204, h: 64, kind: "queue", icon: "lock", title: "ID Range Coordinator", sub: "etcd / ZooKeeper", detail: "Hands out blocks of 1,000,000 IDs at a time to each server. Why? Servers mint IDs in RAM with zero database locks per request." },
                { id: "r_client", x: 30, y: 196, w: 150, h: 64, kind: "client", icon: "globe", title: "Browser / Mobile", sub: "Clicks Short Link", detail: "Visits GET /{shortCode} and receives an HTTP 302 redirect to the original destination." },
                { id: "cdn", x: 274, y: 196, w: 154, h: 64, kind: "edge", icon: "globe", title: "Edge CDN / LB", sub: "TLS + Load Balance", detail: "Terminates HTTPS near the user and spreads 35,000 peak req/s evenly across Redirect servers." },
                { id: "redirect", x: 522, y: 196, w: 168, h: 64, kind: "service", icon: "server", title: "Redirect Service", sub: "Bloom + Cache -> 302", detail: "Uses an in-memory Bloom Filter to reject fake/random codes instantly, checks Redis, and returns HTTP 302 (so browsers don't skip analytics)." },
                { id: "redis", x: 522, y: 316, w: 168, h: 64, kind: "cache", icon: "bolt", title: "Redis Cache", sub: "Hot 20% Links (~1 GB)", detail: "Stores the hottest 20% of URLs in RAM (<1 ms lookup). Why? Offloads 90%+ of read traffic so the database stays fast." },
                { id: "db", x: 796, y: 194, w: 204, h: 68, kind: "db", icon: "database", title: "NoSQL Database", sub: "DynamoDB / Cassandra", detail: "Stores all 18B+ shortCode -> longUrl mappings safely across replicated disks (27 TB over 5 yrs)." },
                { id: "kafka", x: 796, y: 316, w: 204, h: 64, kind: "queue", icon: "chart", title: "Kafka Click Stream", sub: "Async Analytics Log", detail: "Records click counts, country, and referrer in the background. Why async? The user gets redirected immediately without waiting for analytics DB writes." }
            ],
            edges: [
                { from: "w_client", to: "gateway", label: "1. Send URL", style: "hot" },
                { from: "gateway", to: "shortener", label: "2. Route", style: "hot" },
                { from: "shortener", to: "etcd", label: "Get 1M IDs", style: "sync" },
                { from: "shortener", to: "db", label: "3. Save code", style: "hot", fromSide: "bottom", toSide: "left", via: [[606, 134], [744, 134]], labelT: 0.44 },
                { from: "r_client", to: "cdn", label: "1. Click link", style: "hot" },
                { from: "cdn", to: "redirect", label: "2. Forward", style: "hot" },
                { from: "redirect", to: "redis", label: "3. Check RAM", style: "sync", fromSide: "bottom", toSide: "top" },
                { from: "redirect", to: "db", label: "If miss", style: "warn", fromSide: "right", toSide: "left", labelDy: -11 },
                { from: "redirect", to: "kafka", label: "4. Log click", style: "async", fromSide: "right", toSide: "left", via: [[734, 240], [734, 348]], labelT: 0.68 }
            ],
            walkthrough: [
                { from: "w_client", to: "gateway", title: "Write Step 1: User Submits Long URL", explain: "A user calls POST /v1/urls. The API Gateway validates auth and prevents spam bursts." },
                { from: "shortener", to: "etcd", title: "Write Step 2: Reserve IDs in Bulk", explain: "Instead of asking the DB for the next ID on every request, Shortener grabs 1,000,000 IDs at once from etcd and converts them to Base62 in memory." },
                { from: "shortener", to: "db", title: "Write Step 3: Persist Mapping", explain: "Shortener saves the new {shortCode -> longUrl} record to DynamoDB/Cassandra and returns the 7-character link." },
                { from: "r_client", to: "cdn", title: "Read Step 1: User Clicks Short Link", explain: "A browser requests GET /abc1234. The Edge CDN terminates TLS and load-balances to a stateless Redirect pod." },
                { from: "redirect", to: "redis", title: "Read Step 2: Check Bloom Filter & Redis Cache", explain: "A Bloom Filter blocks invalid codes before hitting Redis. On a hot key (~90% of clicks), Redis returns the long URL in <1 ms (falling back to DB only on cache miss)." },
                { from: "redirect", to: "kafka", title: "Read Step 3: Return 302 & Log Click Asynchronously", explain: "Redirect immediately sends HTTP 302 Found to the browser and fires a click event to Kafka in the background so analytics never slow down redirects." }
            ]
        },

        "case-rate-limiter": {
            height: 400,
            caption: "Every API call passes through Envoy Gateway, which runs a single-trip Redis Lua token-bucket check (<1.5 ms) and fails open if Redis stalls.",
            mentalModel: "Key Insight: Never check 'if count < limit' in your app and then increment in a second network call—concurrent requests will race past the limit. Run a single atomic Lua script inside Redis.",
            zones: [
                { x: 16, y: 16, w: 1008, h: 224, label: "Data Plane · Check Every Request (1M req/s · <1.5 ms Budget)" },
                { x: 16, y: 256, w: 1008, h: 128, label: "Control Plane (Rules) & Shared Counter Store" }
            ],
            nodes: [
                { id: "client", x: 30, y: 90, w: 150, h: 64, kind: "client", icon: "user", title: "API Clients", sub: "User / IP / API Key", detail: "Sends API traffic. Receives HTTP 429 (Too Many Requests) + Retry-After header when over quota." },
                { id: "envoy", x: 274, y: 90, w: 184, h: 64, kind: "edge", icon: "shield", title: "Envoy API Gateway", sub: "Rate-Limit Middleware", detail: "Runs at the front door of all services. Caches quota rules locally and enforces a strict 2 ms timeout on Redis." },
                { id: "allowed", x: 566, y: 46, w: 186, h: 62, kind: "service", icon: "server", title: "Upstream Services", sub: "Allowed (HTTP 200)", detail: "Backend microservices stay protected from traffic spikes and receive X-RateLimit-Remaining headers." },
                { id: "rejected", x: 566, y: 148, w: 186, h: 62, kind: "external", icon: "shield", title: "429 Blocked at Edge", sub: "Retry-After Header", detail: "Abusive or bursty traffic is rejected immediately at the gateway before wasting backend CPU or database connections." },
                { id: "rules_svc", x: 30, y: 292, w: 166, h: 64, kind: "service", icon: "cog", title: "Rule Config Service", sub: "Quota Definitions", detail: "Stores rules like '100 req/min, burst 20'. Why separate? Product teams can adjust limits without redeploying gateways." },
                { id: "pubsub", x: 274, y: 292, w: 184, h: 64, kind: "queue", icon: "stream", title: "Config Pub/Sub", sub: "Push Rule Updates", detail: "Broadcasts updated quota rules to all 200 gateway servers immediately." },
                { id: "redis", x: 566, y: 292, w: 196, h: 64, kind: "cache", icon: "bolt", title: "Redis Cluster (16 Shards)", sub: "Atomic Lua Token Bucket", detail: "Single-threaded Lua script refills tokens using Redis clock and deducts 1 token in a single race-free network round-trip." },
                { id: "fallback", x: 842, y: 292, w: 162, h: 64, kind: "worker", icon: "lock", title: "Local Fail-Open Limiter", sub: "2 ms Timeout Fallback", detail: "If Redis is unreachable for >2 ms, Envoy switches to a local in-memory limiter so good users aren't locked out." }
            ],
            edges: [
                { from: "client", to: "envoy", label: "1. Request", style: "hot" },
                { from: "envoy", to: "allowed", label: "3a. Allow", style: "hot", fromSide: "right", toSide: "left", via: [[510, 110], [510, 77]], labelT: 0.45 },
                { from: "envoy", to: "rejected", label: "3b. 429", style: "warn", fromSide: "right", toSide: "left", via: [[510, 134], [510, 179]], labelT: 0.52 },
                { from: "envoy", to: "redis", label: "2. Atomic Lua", style: "sync", fromSide: "bottom", toSide: "left", via: [[380, 224], [510, 224]], labelT: 0.52 },
                { from: "rules_svc", to: "pubsub", label: "Update", style: "async" },
                { from: "pubsub", to: "envoy", label: "Sync rules", style: "async", fromSide: "top", toSide: "bottom", labelT: 0.55 },
                { from: "redis", to: "fallback", label: "If >2ms", style: "warn" }
            ],
            walkthrough: [
                { from: "client", to: "envoy", title: "Step 1: Request Hits API Gateway", explain: "A client request arrives at one of 200 Envoy Gateway nodes. Envoy identifies the caller key (user ID, IP, or API key)." },
                { from: "envoy", to: "redis", title: "Step 2: Single-Trip Atomic Redis Lua Check", explain: "Envoy calls a Lua script in Redis that reads the token bucket, refills tokens based on Redis server time, and subtracts 1 token—all atomically with zero race conditions." },
                { from: "envoy", to: "allowed", title: "Step 3a: Tokens Available -> Forward", explain: "If tokens >= 1, the request proceeds to Upstream Services with remaining-quota headers." },
                { from: "envoy", to: "rejected", title: "Step 3b: Empty Bucket -> Block (HTTP 429)", explain: "If tokens < 1, Envoy drops the request at the edge with HTTP 429 and Retry-After, protecting backend databases." },
                { from: "redis", to: "fallback", title: "Step 4: Fail-Open Protection", explain: "If a Redis shard slows down (>2 ms), Envoy trips a circuit breaker and falls back to local per-node limiting so the API stays 99.99% available." }
            ]
        },

        "case-news-feed": {
            height: 424,
            caption: "Hybrid Fan-Out: Normal authors (<50k followers) push post IDs to follower feeds on write; celebrity posts merge at read time to avoid write storms.",
            mentalModel: "Key Insight: Pushing a post to 50M followers on write ('fan-out-on-write') melts Redis; querying 1,000 friends on read ('fan-out-on-read') is too slow. Hybrid Fan-Out uses push for normal users and pull for celebrities.",
            zones: [
                { x: 16, y: 16, w: 1008, h: 146, label: "Write Path (W1–W4) · Publish & Hybrid Fan-Out (4k peak writes/s)" },
                { x: 16, y: 178, w: 1008, h: 230, label: "Read Path (R1–R3) · Merge Precomputed Feed + VIP Posts (<150 ms)" }
            ],
            nodes: [
                { id: "author", x: 30, y: 56, w: 148, h: 64, kind: "client", icon: "user", title: "Author Client", sub: "Publish Post", detail: "Creates a post and gets an instant 'Published' response without waiting for followers' feeds to update." },
                { id: "post_svc", x: 264, y: 56, w: 162, h: 64, kind: "service", icon: "server", title: "Post Service", sub: "Assigns Time-Sorted ID", detail: "Generates a 64-bit Snowflake ID (embeds timestamp so posts sort by time automatically), saves to Post DB, and emits an event." },
                { id: "post_db", x: 264, y: 204, w: 162, h: 66, kind: "db", icon: "database", title: "Post DB (Sharded)", sub: "Stores Full Post Text", detail: "Authoritative store partitioned by post_id holding post text, media links, and deleted flags." },
                { id: "kafka", x: 520, y: 56, w: 158, h: 64, kind: "queue", icon: "stream", title: "Kafka Queue", sub: "PostCreated Events", detail: "Decouples publishing from background fan-out so traffic spikes don't slow down posting." },
                { id: "fanout", x: 780, y: 56, w: 204, h: 64, kind: "worker", icon: "cog", title: "Fan-Out Workers", sub: "Normal <50k vs VIP >=50k", detail: "Checks follower count: pushes post ID to Redis for normal authors; routes celebrity posts to VIP cache to prevent 50M-write storms." },
                { id: "feed_redis", x: 520, y: 204, w: 164, h: 64, kind: "cache", icon: "bolt", title: "Redis Feed Lists", sub: "Top 500 IDs / Active User", detail: "Stores sorted post_ids per active user (last 14 days). Only stores 8-byte IDs, not full post text, keeping RAM at ~200 GB." },
                { id: "celeb_cache", x: 780, y: 204, w: 204, h: 64, kind: "cache", icon: "bolt", title: "Celebrity Post Cache", sub: "Recent VIP Posts", detail: "Holds recent posts from accounts with >=50k followers so readers pull them on demand." },
                { id: "reader", x: 30, y: 322, w: 148, h: 64, kind: "client", icon: "phone", title: "Reader Client", sub: "Opens Home Feed", detail: "Requests GET /v1/feed?cursor=... for infinite scrolling." },
                { id: "timeline", x: 264, y: 322, w: 174, h: 64, kind: "service", icon: "server", title: "Timeline Service", sub: "Merge + Fetch Details", detail: "Merges the user's Redis feed list with followed celebrities' recent posts, then fetches full post text from Post DB." },
                { id: "social_graph", x: 520, y: 322, w: 164, h: 64, kind: "db", icon: "database", title: "Social Graph DB", sub: "Who Follows Whom", detail: "Stores follower/following lists and flags which followed accounts are VIPs." }
            ],
            edges: [
                { from: "author", to: "post_svc", label: "W1. Post", style: "hot" },
                { from: "post_svc", to: "post_db", label: "W2. Save", style: "sync", fromSide: "bottom", toSide: "top" },
                { from: "post_svc", to: "kafka", label: "W3. Event", style: "async" },
                { from: "kafka", to: "fanout", label: "W4. Worker", style: "async" },
                { from: "fanout", to: "feed_redis", label: "Push (<50k)", style: "async", fromSide: "bottom", toSide: "top", via: [[868, 148], [602, 148]], labelT: 0.45 },
                { from: "fanout", to: "celeb_cache", label: "VIP (>=50k)", style: "warn", fromSide: "bottom", toSide: "top" },
                { from: "reader", to: "timeline", label: "R1. Load", style: "hot" },
                { from: "timeline", to: "post_db", label: "R3. Hydrate", style: "sync", fromSide: "top", toSide: "bottom" },
                { from: "timeline", to: "feed_redis", label: "R2. Get IDs", style: "sync", fromSide: "top", toSide: "bottom", via: [[366, 296], [602, 296]], labelT: 0.55 },
                { from: "timeline", to: "celeb_cache", label: "Merge VIPs", style: "sync", fromSide: "bottom", toSide: "bottom", via: [[351, 398], [882, 398]], labelT: 0.65 },
                { from: "timeline", to: "social_graph", label: "Check VIPs", style: "sync" }
            ],
            walkthrough: [
                { from: "author", to: "post_svc", title: "Write Step 1: Author Publishes Post", explain: "Author sends a new post to Post Service, which creates a time-ordered 64-bit Snowflake ID." },
                { from: "post_svc", to: "post_db", title: "Write Step 2: Save Durably & Queue Fan-Out", explain: "Post Service writes the post to Post DB and drops a PostCreated event into Kafka so the author doesn't wait." },
                { from: "fanout", to: "feed_redis", title: "Write Step 3a: Normal User -> Push IDs to Followers", explain: "If the author has <50k followers, Fan-Out Workers push the 8-byte post_id into each active follower's Redis feed list." },
                { from: "fanout", to: "celeb_cache", title: "Write Step 3b: Celebrity -> Skip Fan-Out Storm", explain: "If the author has >=50k followers, workers skip pushing to millions of feeds and only update the Celebrity Post Cache." },
                { from: "timeline", to: "feed_redis", title: "Read Step 1: Reader Loads Precomputed + VIP Feeds", explain: "When a reader opens their feed, Timeline Service grabs their precomputed Redis list and merges recent posts from VIPs they follow." },
                { from: "timeline", to: "post_db", title: "Read Step 2: Hydrate Full Posts (<150 ms)", explain: "Timeline Service fetches the actual post text and media URLs from Post DB (filtering out deleted posts) and returns the page." }
            ]
        },

        "case-realtime-chat": {
            height: 416,
            caption: "Clients hold open WebSockets to stateful Gateways; Redis tracks which Gateway owns each user while ScyllaDB stores ordered chat history.",
            mentalModel: "Key Insight: Unlike regular HTTP APIs, chat servers must push messages to recipients in real time. A lightweight Redis 'phonebook' (Session Registry) tracks which WebSocket Gateway each online user is connected to.",
            zones: [
                { x: 16, y: 16, w: 1008, h: 166, label: "Persistent WebSocket Edge & Live Routing (50M Active Sockets)" },
                { x: 16, y: 198, w: 1008, h: 202, label: "Message Sequencing, Durable Disk Storage & Offline Push" }
            ],
            nodes: [
                { id: "sender", x: 30, y: 66, w: 150, h: 64, kind: "client", icon: "phone", title: "Sender Device", sub: "Unique clientMsgId", detail: "Sends message over a persistent WebSocket. Includes a UUIDv7 clientMsgId so retries never create duplicate messages." },
                { id: "gw_a", x: 266, y: 66, w: 168, h: 64, kind: "edge", icon: "server", title: "Chat Gateway A", sub: "~100k Open Sockets", detail: "Holds live TCP/WebSocket connections for ~100k users and forwards messages to Chat Service." },
                { id: "session", x: 524, y: 66, w: 184, h: 64, kind: "cache", icon: "bolt", title: "Redis Session Map", sub: "userId -> Gateway Host", detail: "Acts like a live directory telling Chat Service which Gateway node (e.g., Gateway B) holds the recipient's socket." },
                { id: "gw_b", x: 816, y: 66, w: 182, h: 64, kind: "edge", icon: "server", title: "Chat Gateway B / Peer", sub: "Live WS Delivery", detail: "Pushes the incoming message down the recipient's open WebSocket in <100 ms." },
                { id: "chat_svc", x: 266, y: 244, w: 168, h: 66, kind: "service", icon: "chat", title: "Chat Service", sub: "Dedup + Order SeqID", detail: "Deduplicates retries, assigns an incrementing seqId per chat channel (so messages never arrive out of order), and routes delivery." },
                { id: "scylla", x: 524, y: 243, w: 184, h: 68, kind: "db", icon: "database", title: "ScyllaDB / Cassandra", sub: "By channel, sorted seqId", detail: "Write-optimized LSM database storing 350k+ msgs/s. Partitioned by channel so scrolling chat history is a fast sequential read." },
                { id: "push_q", x: 816, y: 218, w: 182, h: 62, kind: "queue", icon: "bell", title: "Offline Push Queue", sub: "Apple APNs / Google FCM", detail: "If the recipient isn't in Redis (app closed), sends a mobile push notification and stores message for SYNC on reconnect." },
                { id: "presence", x: 816, y: 312, w: 182, h: 62, kind: "cache", icon: "clock", title: "Presence Store", sub: "15s Batched Online Status", detail: "Tracks 'Online / Last Seen' via batched 15s heartbeats and only loads status for visible contacts." }
            ],
            edges: [
                { from: "sender", to: "gw_a", label: "1. WS send", style: "hot" },
                { from: "gw_a", to: "chat_svc", label: "2. Forward", style: "hot", fromSide: "bottom", toSide: "top" },
                { from: "chat_svc", to: "scylla", label: "3. Save msg", style: "hot" },
                { from: "chat_svc", to: "session", label: "4. Find peer", style: "sync", fromSide: "top", toSide: "bottom", via: [[350, 170], [616, 170]], labelT: 0.45 },
                { from: "chat_svc", to: "gw_b", label: "5a. Live push", style: "hot", fromSide: "top", toSide: "bottom", via: [[366, 154], [907, 154]], labelT: 0.65 },
                { from: "session", to: "gw_b", label: "Target host", style: "sync" },
                { from: "chat_svc", to: "push_q", label: "5b. If offline", style: "async", fromSide: "bottom", toSide: "left", via: [[350, 326], [764, 326], [764, 249]], labelT: 0.5 },
                { from: "gw_a", to: "presence", label: "Heartbeat", style: "async", fromSide: "bottom", toSide: "left", via: [[224, 150], [224, 343]], labelT: 0.55 }
            ],
            walkthrough: [
                { from: "sender", to: "gw_a", title: "Step 1: Sender Sends Message Over WebSocket", explain: "Sender pushes a message with a unique clientMsgId over their open WebSocket to Chat Gateway A." },
                { from: "gw_a", to: "chat_svc", title: "Step 2: Chat Service Deduplicates & Sequences", explain: "Chat Service checks clientMsgId to ignore network retries and assigns the next monotonic seqId for this conversation." },
                { from: "chat_svc", to: "scylla", title: "Step 3: Persist Before Delivering", explain: "The message is saved to ScyllaDB (partitioned by channelId, sorted by seqId) so zero messages are lost even if a device crashes." },
                { from: "chat_svc", to: "session", title: "Step 4: Look Up Recipient's Gateway", explain: "Chat Service asks the Redis Session Map whether the recipient is currently online and which Gateway node owns their socket." },
                { from: "chat_svc", to: "gw_b", title: "Step 5a: Online -> Push via Gateway B (<100 ms)", explain: "If online, Chat Service streams the message directly to Gateway B, which pushes it down the recipient's WebSocket." },
                { from: "chat_svc", to: "push_q", title: "Step 5b: Offline -> Mobile Push Notification", explain: "If offline, Chat Service queues an APNs/FCM push alert. When the recipient reopens the app, they pull missed seqIds from ScyllaDB." }
            ]
        },

        "case-notification-platform": {
            height: 416,
            caption: "Separate priority Kafka topics ensure 10M marketing emails never delay a 2FA code; Redis dedup locks prevent duplicate alerts.",
            mentalModel: "Key Insight: Never put critical OTPs and bulk promotional blasts in the same queue. Isolating them into separate Kafka topics guarantees strict latency SLAs for urgent alerts.",
            zones: [
                { x: 16, y: 16, w: 1008, h: 150, label: "API Ingress, User Preferences & Priority Queues (500M / day)" },
                { x: 16, y: 182, w: 1008, h: 218, label: "Deduplicated Channel Workers, Vendor Failover & Retry Queue" }
            ],
            nodes: [
                { id: "producers", x: 28, y: 58, w: 146, h: 64, kind: "client", icon: "server", title: "Internal Services", sub: "OTP / Fraud / Promo", detail: "Auth, Billing, or Marketing services request a Push, SMS, or Email notification with an idempotencyKey." },
                { id: "notif_api", x: 248, y: 58, w: 164, h: 64, kind: "service", icon: "bell", title: "Notification API", sub: "Check Opt-Out & Caps", detail: "Validates templates and checks user preferences (quiet hours, unsubscribes, max promos/day) before queuing." },
                { id: "pref_cache", x: 248, y: 208, w: 164, h: 64, kind: "cache", icon: "lock", title: "Redis Prefs & Dedup", sub: "24h 'Send-Once' Lock", detail: "Stores user opt-outs and acts as a 24h 'already sent?' lock (SET NX) so retried messages aren't sent twice." },
                { id: "k_crit", x: 502, y: 30, w: 174, h: 56, kind: "queue", icon: "bolt", title: "notif.critical", sub: "OTPs (<3s Delivery SLA)", detail: "Express lane for 2FA codes and fraud alerts—never blocked by marketing traffic." },
                { id: "k_mkt", x: 502, y: 100, w: 174, h: 56, kind: "queue", icon: "stream", title: "notif.marketing", sub: "Bulk Promos (50k/s)", detail: "Separate bulk lane scaled independently during promo campaigns." },
                { id: "workers", x: 502, y: 208, w: 174, h: 64, kind: "worker", icon: "cog", title: "Channel Workers", sub: "Push / SMS / Email", detail: "Builds message body, checks Redis dedup lock, and hands off to Vendor Router." },
                { id: "router", x: 786, y: 208, w: 208, h: 64, kind: "service", icon: "shield", title: "Vendor Router", sub: "Rate Limit + Auto-Failover", detail: "Splits traffic (e.g. 80% Twilio / 20% Vonage) and uses Circuit Breakers to switch 100% if one vendor goes down." },
                { id: "vendors", x: 786, y: 316, w: 208, h: 64, kind: "external", icon: "cloud", title: "3rd-Party Gateways", sub: "APNs/FCM · Twilio · SES", detail: "External providers that actually deliver Push, SMS, and Email to user devices." },
                { id: "dlq", x: 502, y: 316, w: 174, h: 64, kind: "queue", icon: "stream", title: "Retry & Dead-Letter", sub: "Failed Msg Recovery", detail: "Retries transient errors with exponential backoff; moves permanent failures to Dead-Letter Queue (DLQ) for inspection." }
            ],
            edges: [
                { from: "producers", to: "notif_api", label: "1. Request", style: "hot" },
                { from: "notif_api", to: "pref_cache", label: "2. Prefs", style: "sync", fromSide: "bottom", toSide: "top" },
                { from: "notif_api", to: "k_crit", label: "3a. Urgent", style: "hot", fromSide: "right", toSide: "left", via: [[456, 78], [456, 58]], labelT: 0.45 },
                { from: "notif_api", to: "k_mkt", label: "3b. Bulk", style: "async", fromSide: "right", toSide: "left", via: [[456, 102], [456, 128]], labelT: 0.45 },
                { from: "k_crit", to: "workers", label: "4. Express", style: "hot", fromSide: "right", toSide: "right", via: [[720, 58], [720, 226]] },
                { from: "k_mkt", to: "workers", label: "Consume", style: "async", fromSide: "bottom", toSide: "top" },
                { from: "workers", to: "pref_cache", label: "Dedup lock", style: "sync", fromSide: "left", toSide: "right" },
                { from: "workers", to: "router", label: "5. Dispatch", style: "hot" },
                { from: "router", to: "vendors", label: "6. Deliver", style: "hot", fromSide: "bottom", toSide: "top" },
                { from: "workers", to: "dlq", label: "If failed", style: "warn", fromSide: "bottom", toSide: "top" }
            ],
            walkthrough: [
                { from: "producers", to: "notif_api", title: "Step 1: Service Requests a Notification", explain: "An internal service (like Login or Payments) calls Notification API with a userId, template, and idempotencyKey." },
                { from: "notif_api", to: "pref_cache", title: "Step 2: Filter Opt-Outs & Frequency Caps", explain: "Notification API checks Redis to verify the user hasn't unsubscribed, hit quiet hours, or exceeded their daily promo limit." },
                { from: "notif_api", to: "k_crit", title: "Step 3: Route to Priority-Isolated Kafka Topics", explain: "Urgent OTPs go to notif.critical while promos go to notif.marketing—so a 10M promo blast never delays a 2FA login code." },
                { from: "workers", to: "pref_cache", title: "Step 4: Acquire 24h Deduplication Lock", explain: "Before calling an external SMS/Email API, workers set a 24-hour key in Redis (SET NX) so Kafka retries never spam the user twice." },
                { from: "router", to: "vendors", title: "Step 5: Route with Circuit-Breaker Failover", explain: "Vendor Router enforces per-provider rate limits and automatically fails over to a backup vendor (e.g., Twilio -> Vonage) if errors spike >20%." }
            ]
        },

        "case-ride-hailing": {
            height: 422,
            caption: "Loop A ingests 2.5M driver GPS updates/s into an in-memory Hex-Grid index; Loop B matches riders by road ETA and locks a driver for 15s.",
            mentalModel: "Key Insight: Two riders must NEVER be matched to the same driver simultaneously. Use an atomic 15-second lease/Compare-And-Swap (AVAILABLE -> OFFERED) when sending a trip offer.",
            zones: [
                { x: 16, y: 16, w: 1008, h: 146, label: "Loop A · Live Driver GPS Ingestion (10M Drivers · 2.5M pings/sec)" },
                { x: 16, y: 178, w: 1008, h: 228, label: "Loop B · Rider Match, Road ETA Ranking & Atomic Dispatch (<1.5 s)" }
            ],
            nodes: [
                { id: "driver", x: 30, y: 56, w: 148, h: 64, kind: "client", icon: "car", title: "Driver App", sub: "GPS Ping Every 4s", detail: "Sends current (lat, lon) and availability every 4 seconds; receives 15-second ride offer popups." },
                { id: "loc_gw", x: 264, y: 56, w: 164, h: 64, kind: "edge", icon: "globe", title: "Location Gateway", sub: "2.5M Pings/s Ingress", detail: "Lightweight UDP/gRPC servers built to ingest millions of tiny GPS packets per second." },
                { id: "loc_kafka", x: 520, y: 56, w: 166, h: 64, kind: "queue", icon: "stream", title: "Kafka Stream", sub: "driver.location", detail: "Buffers GPS stream partitioned by city/hex cell so updates for a region stay ordered." },
                { id: "geo_idx", x: 786, y: 56, w: 210, h: 64, kind: "cache", icon: "globe", title: "Hex-Grid Map Index (H3)", sub: "In-Memory (~1.28 GB)", detail: "Stores all 10M drivers in RAM indexed by H3 hexagon cells (uniform equidistant neighbors—easier than square grids)." },
                { id: "rider", x: 30, y: 218, w: 148, h: 64, kind: "client", icon: "phone", title: "Rider App", sub: "Requests Ride", detail: "Sends pickup & destination coordinates and shows live driver ETA." },
                { id: "match", x: 264, y: 218, w: 164, h: 64, kind: "service", icon: "search", title: "Match Service", sub: "Find Nearby Hexes (k-ring)", detail: "Converts rider location to an H3 hexagon + neighboring ring (~1–3 km) to find nearby AVAILABLE drivers." },
                { id: "eta", x: 264, y: 312, w: 164, h: 58, kind: "service", icon: "clock", title: "Road ETA Engine", sub: "OSRM / Valhalla", detail: "Ranks candidates by real driving time (bridges, one-way streets) rather than straight-line distance." },
                { id: "dispatch", x: 520, y: 218, w: 174, h: 64, kind: "service", icon: "lock", title: "Dispatch Service", sub: "15s Driver Lock (CAS)", detail: "Atomically claims 1 driver for 15 seconds while awaiting acceptance so no other rider can book them." },
                { id: "trip_db", x: 786, y: 216, w: 210, h: 68, kind: "db", icon: "database", title: "Trip & Driver State DB", sub: "Safe Atomic Updates", detail: "Stores durable Trip lifecycle (REQUESTED -> COMPLETED) and driver lockVersion." }
            ],
            edges: [
                { from: "driver", to: "loc_gw", label: "A1. GPS", style: "hot" },
                { from: "loc_gw", to: "loc_kafka", label: "A2. Stream", style: "async" },
                { from: "loc_kafka", to: "geo_idx", label: "A3. Update", style: "async" },
                { from: "rider", to: "match", label: "B1. Request", style: "hot" },
                { from: "match", to: "geo_idx", label: "B2. Nearby hex", style: "sync", fromSide: "top", toSide: "bottom", via: [[346, 162], [891, 162]], labelT: 0.5 },
                { from: "match", to: "eta", label: "B3. Road ETA", style: "sync", fromSide: "bottom", toSide: "top" },
                { from: "match", to: "dispatch", label: "B4. Best pick", style: "hot" },
                { from: "dispatch", to: "trip_db", label: "Lock driver", style: "hot" },
                { from: "dispatch", to: "driver", label: "B5. 15s Offer", style: "warn", fromSide: "bottom", toSide: "bottom", via: [[607, 390], [220, 390], [220, 148], [104, 148]], labelT: 0.32 }
            ],
            walkthrough: [
                { from: "driver", to: "loc_gw", title: "Loop A: Drivers Stream GPS Every 4 Seconds", explain: "10M active drivers send 2.5M GPS pings/sec through Location Gateways into Kafka." },
                { from: "loc_kafka", to: "geo_idx", title: "Loop A: Update In-Memory Hex-Grid Map", explain: "10M drivers x 128 bytes is only ~1.28 GB, so the entire live driver map fits in sharded RAM indexed by H3 hexagons." },
                { from: "rider", to: "match", title: "Loop B Step 1: Rider Requests a Pickup", explain: "Match Service maps the rider's coordinates to an H3 hexagon and queries neighboring hex rings (~1–3 km) in the Geo Index." },
                { from: "match", to: "eta", title: "Loop B Step 2: Rank Candidates by Real Driving Time", explain: "Straight-line distance can pick a driver across a river! The Road ETA Engine ranks candidates by actual street travel time." },
                { from: "dispatch", to: "trip_db", title: "Loop B Step 3: Lock Driver Atomically & Send 15s Offer", explain: "Dispatch sets DriverState from AVAILABLE -> OFFERED (15s TTL). If the driver ignores or declines, the lock expires and moves to the next candidate." }
            ]
        },

        "case-ticket-booking": {
            height: 406,
            caption: "A Virtual Waiting Room protects checkout from 500k fans; Redis rejects duplicate clicks in <1 ms while Postgres guarantees zero double-sells.",
            mentalModel: "Key Insight: A database row lock collapses under 500k concurrent clicks. Use a Waiting Room to pace entry, Redis SET NX to reject 99% of losing clicks in <1 ms, and Postgres ACID transactions for final confirmation.",
            zones: [
                { x: 16, y: 16, w: 1008, h: 138, label: "Traffic Shaping & Read Caching (500k Fans Refreshing at T=0)" },
                { x: 16, y: 170, w: 1008, h: 220, label: "10-Minute Seat Hold & Double-Booking-Proof Checkout" }
            ],
            nodes: [
                { id: "crowd", x: 30, y: 54, w: 148, h: 64, kind: "client", icon: "user", title: "500k Fan Crowd", sub: "Flash-Sale Spike", detail: "Half a million users refreshing simultaneously at on-sale time; capped at max 4 seat holds per verified account." },
                { id: "waitroom", x: 268, y: 54, w: 178, h: 64, kind: "edge", icon: "clock", title: "Virtual Waiting Room", sub: "FIFO Queue (5k/s Admit)", detail: "Holds 500k users in a fair Redis FIFO queue and drips 5,000 users/sec into checkout so backend DBs never melt." },
                { id: "map_cache", x: 538, y: 54, w: 184, h: 64, kind: "cache", icon: "bolt", title: "Seat Map Cache", sub: "500 ms Snapshot (5 MB)", detail: "Serves stadium seat availability from CDN/Redis refreshed every 500 ms so map browsing never touches Postgres." },
                { id: "booking", x: 268, y: 212, w: 178, h: 64, kind: "service", icon: "server", title: "Booking Service", sub: "Hold & Checkout API", detail: "Coordinates the fast Redis seat hold, durable Postgres update, and external payment step." },
                { id: "redis_hold", x: 538, y: 212, w: 184, h: 64, kind: "cache", icon: "lock", title: "Redis Seat Lock", sub: "10m Hold If Free (NX)", detail: "Atomic 'SET seatId userId NX EX 600' lets only the 1st clicker hold a seat and rejects everyone else in <1 ms." },
                { id: "pg", x: 538, y: 306, w: 184, h: 66, kind: "db", icon: "database", title: "PostgreSQL Inventory", sub: "ACID Source of Truth", detail: "Verifies seat is still HELD by this user and not expired before marking BOOKED inside a single ACID transaction." },
                { id: "psp", x: 810, y: 212, w: 188, h: 64, kind: "external", icon: "card", title: "Payment Provider", sub: "Stripe / Adyen Webhook", detail: "Charges card; if payment succeeds 1s after hold expired and seat sold, triggers automatic refund." },
                { id: "sweeper", x: 810, y: 307, w: 188, h: 64, kind: "worker", icon: "cog", title: "Expired Hold Sweeper", sub: "Reclaim >10m Seats", detail: "Background job that returns abandoned HELD seats back to AVAILABLE once the 10-minute timer expires." }
            ],
            edges: [
                { from: "crowd", to: "waitroom", label: "1. Queue", style: "hot" },
                { from: "waitroom", to: "map_cache", label: "2. Browse", style: "sync" },
                { from: "waitroom", to: "booking", label: "3. Admit 5k/s", style: "hot", fromSide: "bottom", toSide: "top" },
                { from: "booking", to: "redis_hold", label: "4. 10m lock", style: "hot" },
                { from: "booking", to: "pg", label: "5. Save HELD", style: "sync", fromSide: "bottom", toSide: "left", via: [[357, 339]], labelT: 0.65 },
                { from: "booking", to: "psp", label: "6. Pay", style: "sync", fromSide: "top", toSide: "top", via: [[372, 188], [904, 188]], labelT: 0.5 },
                { from: "psp", to: "pg", label: "7. Book ACID", style: "hot", fromSide: "left", toSide: "right", via: [[766, 244], [766, 326]], labelT: 0.35 },
                { from: "sweeper", to: "pg", label: "Timeout", style: "warn", fromSide: "left", toSide: "right" }
            ],
            walkthrough: [
                { from: "crowd", to: "waitroom", title: "Step 1: Throttle Burst via Virtual Waiting Room", explain: "500k fans hit the site at once. The Waiting Room queues them fairly in Redis and admits only 5,000 users/sec." },
                { from: "waitroom", to: "map_cache", title: "Step 2: Browse Cached Seat Map", explain: "Users view available seats from a 500 ms Redis snapshot (~5 MB for 50k seats), keeping Postgres completely free for checkouts." },
                { from: "booking", to: "redis_hold", title: "Step 3: Instant 10-Minute Hold in Redis", explain: "When two users click Seat A12 simultaneously, Redis SET NX grants a 600s hold to the first user and rejects the second in <1 ms." },
                { from: "booking", to: "pg", title: "Step 4: Record Hold Durably in PostgreSQL", explain: "Booking Service writes status='HELD' and hold_expires_at in Postgres so the hold survives even if Redis restarts." },
                { from: "psp", to: "pg", title: "Step 5: Confirm Payment Inside ACID Transaction", explain: "Once the Payment Provider webhook confirms payment, Postgres verifies hold_user_id and updates HELD -> BOOKED with zero double-booking." }
            ]
        },

        "case-job-scheduler": {
            height: 400,
            caption: "Jobs are stored in time-minute buckets; etcd assigns shards to Poller Coordinators that push ready tasks to Kafka workers with 30s lease heartbeats.",
            mentalModel: "Key Insight: Never run `SELECT * FROM jobs WHERE run_at <= NOW()` across 1 billion rows every second. Partition jobs into 1-minute time buckets so pollers only scan the tiny current minute.",
            zones: [
                { x: 16, y: 16, w: 1008, h: 138, label: "Job Submission & Time-Bucketed Storage (100M Jobs/Day)" },
                { x: 16, y: 170, w: 1008, h: 214, label: "Shard Coordination, Kafka Buffering & Crash-Safe Worker Leases" }
            ],
            nodes: [
                { id: "caller", x: 30, y: 54, w: 150, h: 64, kind: "client", icon: "user", title: "Job Producers", sub: "Cron / Delayed Tasks", detail: "Schedules one-off future tasks (run_at) or recurring cron jobs (e.g., 'every hour')." },
                { id: "job_api", x: 268, y: 54, w: 174, h: 64, kind: "service", icon: "server", title: "Job API", sub: "Time Bucket + Jitter", detail: "Assigns each job to a (shard_id, minute_bucket) partition and can add `jobId % 60` sec jitter to smooth top-of-minute cron spikes." },
                { id: "job_db", x: 532, y: 52, w: 196, h: 68, kind: "db", icon: "database", title: "Time-Bucketed DB", sub: "Partitioned by Minute", detail: "Cassandra/Postgres partitioned by (shard_id, execution_minute_bucket) so pollers scan only jobs due right now." },
                { id: "etcd", x: 822, y: 54, w: 176, h: 64, kind: "queue", icon: "lock", title: "etcd / ZooKeeper", sub: "Shard Coordinator", detail: "Decides which Poller node owns which DB shards so two pollers don't fire the same job simultaneously." },
                { id: "poller", x: 268, y: 208, w: 174, h: 64, kind: "worker", icon: "clock", title: "Poller Coordinators", sub: "Polls Every 200 ms", detail: "Queries its assigned shard's current minute bucket every 200 ms and pre-fetches jobs 5s ahead into Kafka." },
                { id: "kafka", x: 532, y: 208, w: 196, h: 64, kind: "queue", icon: "stream", title: "Kafka (jobs.ready)", sub: "Absorbs 10k/s Spikes", detail: "Smooths out top-of-hour cron bursts and buffers ready jobs until workers have capacity." },
                { id: "workers", x: 822, y: 208, w: 176, h: 64, kind: "service", icon: "cog", title: "Stateless Workers", sub: "30s Lease Heartbeats", detail: "Executes tasks and sends heartbeats every few seconds. If a worker crashes, its 30s lease expires and another worker retries the job." },
                { id: "dlq", x: 822, y: 304, w: 176, h: 60, kind: "external", icon: "bell", title: "Retry & Dead-Letter", sub: "Exp Backoff + Audit", detail: "Retries failed jobs with exponential backoff; routes permanently failing tasks to DEAD_LETTER." }
            ],
            edges: [
                { from: "caller", to: "job_api", label: "1. Schedule", style: "hot" },
                { from: "job_api", to: "job_db", label: "2. Save bucket", style: "hot" },
                { from: "etcd", to: "poller", label: "Assign shards", style: "async", fromSide: "bottom", toSide: "top", via: [[910, 146], [340, 146]], labelT: 0.48 },
                { from: "poller", to: "job_db", label: "3. Poll 200ms", style: "sync", fromSide: "top", toSide: "bottom", via: [[370, 186], [630, 186]], labelT: 0.55 },
                { from: "poller", to: "kafka", label: "4. Queue", style: "hot" },
                { from: "kafka", to: "workers", label: "5. Execute", style: "hot" },
                { from: "workers", to: "job_db", label: "6. Ack / Lease", style: "sync", fromSide: "top", toSide: "right", via: [[910, 162], [774, 162], [774, 86]], labelT: 0.35 },
                { from: "workers", to: "dlq", label: "Crash/Fail", style: "warn", fromSide: "bottom", toSide: "top" }
            ],
            walkthrough: [
                { from: "caller", to: "job_api", title: "Step 1: Schedule Job with Time Bucket", explain: "Job API stores the job inside a (shard_id, minute_bucket) partition. Optional `jobId % 60` jitter spreads hourly cron bursts." },
                { from: "etcd", to: "poller", title: "Step 2: etcd Assigns Shards to Pollers", explain: "etcd ensures each DB shard has exactly one active Poller Coordinator, preventing duplicate triggers." },
                { from: "poller", to: "job_db", title: "Step 3: Fast 200 ms Scan of Current Minute", explain: "Every 200 ms, each poller scans only the current minute bucket (`run_at <= NOW()`) and pre-fetches ready jobs 5s ahead." },
                { from: "kafka", to: "workers", title: "Step 4: Kafka Smooths Spikes to Workers", explain: "Kafka buffers top-of-minute cron spikes so autoscaling workers pull ready jobs smoothly." },
                { from: "workers", to: "job_db", title: "Step 5: Lease Heartbeats Protect Against Crashes", explain: "Workers send lease heartbeats while running. If a worker dies mid-job, the 30s lease expires and the job is re-queued." }
            ]
        },

        "case-web-crawler": {
            height: 416,
            caption: "A two-stage URL Frontier separates importance (Front Queues) from politeness (Back Per-Host Queues), feeding local-DNS Fetchers, SimHash dedup, and Search Index.",
            mentalModel: "Key Insight: A fast crawler can accidentally DDoS a small website. Route all URLs for the same domain (e.g. example.com) to one single-threaded Back Queue to guarantee politeness without distributed locks.",
            zones: [
                { x: 16, y: 16, w: 1008, h: 158, label: "Polite URL Frontier & Fetchers (3,858 Pages/s · 7.7 Gbps)" },
                { x: 16, y: 190, w: 1008, h: 210, label: "Raw Storage, Near-Duplicate Detection & Search Indexing" }
            ],
            nodes: [
                { id: "front_q", x: 30, y: 62, w: 166, h: 64, kind: "queue", icon: "stream", title: "Front Priority Queues", sub: "Rank by Importance", detail: "Sorts URLs by PageRank and freshness so important sites (news, Wikipedia) are re-crawled more often than stale blogs." },
                { id: "back_q", x: 280, y: 62, w: 176, h: 64, kind: "queue", icon: "clock", title: "Back Per-Host Queues", sub: "1 Queue Per Website", detail: "Consistent hashing routes all URLs for `example.com` into one per-host queue so only 1 worker hits that domain at a time." },
                { id: "fetcher", x: 540, y: 62, w: 184, h: 64, kind: "worker", icon: "cog", title: "Fetcher Workers", sub: "Local DNS + robots.txt", detail: "Checks cached robots.txt rules and uses a local CoreDNS cache (standard OS DNS lookups block threads at scale)." },
                { id: "web", x: 816, y: 62, w: 182, h: 64, kind: "external", icon: "globe", title: "Public Web Hosts", sub: "Respects Crawl-Delay", detail: "External websites; crawler enforces max URL path depth to avoid infinite '/calendar/2099/...' traps." },
                { id: "s3", x: 816, y: 225, w: 182, h: 66, kind: "db", icon: "database", title: "Object Store (S3)", sub: "1 PB Raw HTML Corpus", detail: "Saves compressed raw HTML pages cheaply in Object Storage." },
                { id: "parser", x: 540, y: 226, w: 184, h: 64, kind: "service", icon: "doc", title: "Parser & SimHash", sub: "Near-Duplicate Check", detail: "Extracts page text & links. Uses 64-bit SimHash to skip pages that are 98% identical (e.g. same article with a different ad)." },
                { id: "bloom", x: 280, y: 226, w: 176, h: 64, kind: "cache", icon: "search", title: "URL-Seen Bloom Filter", sub: "Skip Already Crawled", detail: "Memory-efficient probabilistic set checking whether a discovered link was already crawled." },
                { id: "inv_idx", x: 280, y: 324, w: 444, h: 56, kind: "db", icon: "search", title: "Inverted Search Index (~200 TB)", sub: "Maps Every Word -> List of Matching Documents", detail: "Powering search queries: splits text into tokens and updates word -> document posting lists." }
            ],
            edges: [
                { from: "front_q", to: "back_q", label: "1. By host", style: "hot" },
                { from: "back_q", to: "fetcher", label: "2. Polite pop", style: "hot" },
                { from: "fetcher", to: "web", label: "3. HTTP GET", style: "sync" },
                { from: "fetcher", to: "s3", label: "4. Save HTML", style: "async", fromSide: "bottom", toSide: "top" },
                { from: "s3", to: "parser", label: "5. Parse", style: "async", fromSide: "left", toSide: "right" },
                { from: "parser", to: "bloom", label: "6. New URLs", style: "sync", fromSide: "left", toSide: "right" },
                { from: "bloom", to: "front_q", label: "7. Unseen", style: "async", fromSide: "left", toSide: "bottom", via: [[113, 258]], labelT: 0.5 },
                { from: "parser", to: "inv_idx", label: "Index words", style: "hot", fromSide: "bottom", toSide: "top" }
            ],
            walkthrough: [
                { from: "front_q", to: "back_q", title: "Step 1: Prioritize & Group by Website Host", explain: "Front Queues prioritize important URLs, then route each URL into a dedicated per-host Back Queue (1 queue per domain)." },
                { from: "back_q", to: "fetcher", title: "Step 2: Fetch Politely with Local DNS", explain: "Fetcher Workers wait for each host's crawl-delay, resolve DNS via a fast local cache, and respect robots.txt." },
                { from: "fetcher", to: "s3", title: "Step 3: Save Raw HTML to Object Storage", explain: "Downloaded HTML (~250 KB avg) is compressed and saved to S3 for downstream parsing." },
                { from: "parser", to: "inv_idx", title: "Step 4: Deduplicate Content & Update Search Index", explain: "Parser computes a 64-bit SimHash to skip near-duplicate pages and indexes unique page tokens into the Inverted Search Index." },
                { from: "bloom", to: "front_q", title: "Step 5: Feed New Unseen Links Back to Frontier", explain: "Discovered links are checked against a Bloom Filter; unseen URLs re-enter the Front Queue for crawling." }
            ]
        },

        "case-distributed-kv-store": {
            height: 416,
            caption: "Masterless ring: Any node acts as Coordinator, hashes the key to 3 replicas via Consistent Hashing, and waits for W quorum acks while background trees repair drift.",
            mentalModel: "Key Insight: Setting R + W > N (e.g., N=3 replicas, W=2 writes, R=2 reads) guarantees that any read overlaps at least one node holding the latest write—without needing a single master node.",
            zones: [
                { x: 16, y: 16, w: 1008, h: 140, label: "Leaderless Routing & Peer Discovery (1M Ops/s · No Single Point of Failure)" },
                { x: 16, y: 172, w: 1008, h: 228, label: "N=3 Replicas · Quorum Overlap (R+W>N), LSM Disk Engine & Auto-Repair" }
            ],
            nodes: [
                { id: "client", x: 30, y: 54, w: 148, h: 64, kind: "client", icon: "user", title: "KV Client", sub: "get / put / delete", detail: "Picks desired consistency per request: ONE (fastest), QUORUM (strong overlap), or ALL." },
                { id: "coord", x: 264, y: 54, w: 184, h: 64, kind: "service", icon: "server", title: "Coordinator Node", sub: "Any Node Can Proxy", detail: "Any cluster node can accept a client request, locate the 3 owner replicas, and gather quorum responses." },
                { id: "ring", x: 536, y: 54, w: 196, h: 64, kind: "cache", icon: "globe", title: "Consistent Hash Ring", sub: "256 Virtual Nodes/Server", detail: "Maps keys to 3 consecutive servers on a circle. Virtual nodes keep data balanced when servers join or leave." },
                { id: "gossip", x: 824, y: 54, w: 174, h: 64, kind: "queue", icon: "stream", title: "Gossip Protocol", sub: "1s Peer Health Check", detail: "Nodes whisper cluster membership & alive/dead status to random peers every second—zero central coordinator." },
                { id: "rep1", x: 264, y: 208, w: 184, h: 66, kind: "db", icon: "database", title: "Replica 1 (LSM Engine)", sub: "Log -> RAM -> Disk Files", detail: "Writes to Write-Ahead Log (crash safety) + RAM MemTable, then flushes sorted immutable SSTable files to NVMe." },
                { id: "rep2", x: 526, y: 208, w: 186, h: 66, kind: "db", icon: "database", title: "Replica 2 (Quorum Ack)", sub: "R + W > N Overlap", detail: "Together with Replica 1, satisfies W=2 write quorum in <10 ms without waiting for a slow 3rd node." },
                { id: "rep3", x: 786, y: 208, w: 212, h: 66, kind: "db", icon: "database", title: "Replica 3 / Hinted", sub: "Tombstones + Logical Clock", detail: "Deletes write a Tombstone marker (not instant erase) so old replicas don't resurrect deleted data. If down, peers hold a Hinted Handoff." },
                { id: "merkle", x: 264, y: 318, w: 734, h: 60, kind: "worker", icon: "cog", title: "Background Hash-Tree Sync (Merkle Trees) & Compaction", sub: "Compares key-range checksum trees between replicas to fix silent drift & purge old tombstones", detail: "Merkle trees let two replicas compare millions of keys by exchanging just root/branch hashes and syncing only differing ranges." }
            ],
            edges: [
                { from: "client", to: "coord", label: "1. put(k,v)", style: "hot" },
                { from: "coord", to: "ring", label: "2. Find 3", style: "sync" },
                { from: "ring", to: "gossip", label: "Node health", style: "async" },
                { from: "coord", to: "rep1", label: "3a. Ack #1", style: "hot", fromSide: "bottom", toSide: "top" },
                { from: "coord", to: "rep2", label: "3b. Ack #2 (W=2)", style: "hot", fromSide: "bottom", toSide: "top", via: [[356, 160], [619, 160]], labelT: 0.55 },
                { from: "coord", to: "rep3", label: "Hint if down", style: "warn", fromSide: "bottom", toSide: "top", via: [[374, 142], [892, 142]], labelT: 0.65 },
                { from: "rep1", to: "merkle", label: "Repair", style: "async", fromSide: "bottom", toSide: "top", alignX: true },
                { from: "rep2", to: "merkle", label: "Hash tree", style: "async", fromSide: "bottom", toSide: "top", alignX: true },
                { from: "rep3", to: "merkle", label: "Repair", style: "async", fromSide: "bottom", toSide: "top", alignX: true }
            ],
            walkthrough: [
                { from: "client", to: "coord", title: "Step 1: Client Sends Request to Any Node", explain: "There is no single leader/master. Any node acts as Coordinator for the request." },
                { from: "coord", to: "ring", title: "Step 2: Locate Top 3 Replicas on Hash Ring", explain: "Consistent Hashing maps the key to N=3 preference-list nodes (each server owns 256 virtual nodes for even load)." },
                { from: "coord", to: "rep2", title: "Step 3: Wait for W=2 Quorum Acknowledgments", explain: "Coordinator writes to all 3 replicas in parallel and returns success as soon as W=2 acknowledge (ensuring R+W>N overlap)." },
                { from: "coord", to: "rep3", title: "Step 4: Hinted Handoff If a Replica Is Down", explain: "If Replica 3 is temporarily unreachable, a healthy node holds a 'hint' and replays the missed write once Replica 3 recovers." },
                { from: "rep2", to: "merkle", title: "Step 5: Background Merkle-Tree Anti-Entropy", explain: "Replicas periodically compare hash trees (Merkle Trees) of key ranges to repair any silent divergence automatically." }
            ]
        },

        "case-video-streaming": {
            height: 410,
            caption: "Upload splits videos into independent 4-second chunks for parallel encoding; Playback streams chunks from ISP-embedded Edge CDNs with auto-quality switching.",
            mentalModel: "Key Insight: Never transcode a 2-hour 4K movie on one machine. Split it at keyframe (GOP) boundaries into 4-second chunks so 100 cheap spot servers encode them in parallel, then cache chunks inside ISP Edge CDNs.",
            zones: [
                { x: 16, y: 16, w: 1008, h: 172, label: "Creator Upload & Parallel Chunk Transcoding (250 TB/Day)" },
                { x: 16, y: 204, w: 1008, h: 188, label: "Viewer Adaptive Bitrate (ABR) Playback (1B Views/Day · 2.5 Tbps)" }
            ],
            nodes: [
                { id: "creator", x: 28, y: 66, w: 144, h: 64, kind: "client", icon: "video", title: "Creator Upload", sub: "5 MB Resumable Parts", detail: "Uploads up to 50 GB in 5 MB chunks directly to S3 so dropped Wi-Fi resumes without restarting." },
                { id: "up_svc", x: 242, y: 66, w: 152, h: 64, kind: "service", icon: "server", title: "Upload Service", sub: "Pre-signed S3 URLs", detail: "Authorizes upload and creates VideoAsset metadata without proxying gigabytes of video bytes through app servers." },
                { id: "raw_s3", x: 468, y: 64, w: 152, h: 66, kind: "db", icon: "database", title: "Raw S3 Bucket", sub: "Source Master File", detail: "Stores the original uploaded file and triggers the encoding pipeline." },
                { id: "gop", x: 690, y: 34, w: 136, h: 60, kind: "worker", icon: "cog", title: "Chunk Splitter", sub: "2–4s Video Chunks", detail: "Splits video cleanly at keyframe (GOP) boundaries so each 4-second clip encodes independently." },
                { id: "dag", x: 690, y: 112, w: 136, h: 60, kind: "worker", icon: "cog", title: "Parallel Encoders", sub: "360p..4K H264/AV1", detail: "Runs encoding tasks in parallel across spot VMs; if one VM dies, only that 4s chunk retries." },
                { id: "packager", x: 874, y: 66, w: 134, h: 64, kind: "service", icon: "video", title: "Packager", sub: "HLS / DASH Index", detail: "Creates playlist manifests (.m3u8 / .mpd) listing all bitrate options for each 4s segment." },
                { id: "origin", x: 742, y: 249, w: 188, h: 66, kind: "db", icon: "database", title: "Origin S3 + Shield", sub: "Coalesces Misses", detail: "Origin Shield collapses 10,000 simultaneous cache-miss requests for a viral video into just 1 S3 read." },
                { id: "cdn", x: 416, y: 250, w: 204, h: 64, kind: "edge", icon: "globe", title: "ISP Edge CDN Caches", sub: "95%+ Traffic Served Here", detail: "Servers placed inside local internet providers (like Netflix Open Connect) serve 95%+ of 2.5 Tbps close to viewers." },
                { id: "viewer", x: 28, y: 250, w: 184, h: 64, kind: "client", icon: "video", title: "Viewer Player (ABR)", sub: "Auto-Switches Quality", detail: "Measures download speed & buffer every 2s: picks 4K on fast fiber or drops smoothly to 480p on 3G without stalling." }
            ],
            edges: [
                { from: "creator", to: "up_svc", label: "U1. Auth", style: "sync" },
                { from: "creator", to: "raw_s3", label: "U2. 5MB parts", style: "hot", fromSide: "top", toSide: "top", via: [[100, 42], [544, 42]] },
                { from: "raw_s3", to: "gop", label: "U3. Split", style: "async", fromSide: "right", toSide: "left", via: [[655, 97], [655, 64]], labelT: 0.45 },
                { from: "gop", to: "dag", label: "4s", style: "async", fromSide: "bottom", toSide: "top" },
                { from: "dag", to: "packager", label: "U4. Ready", style: "async", fromSide: "right", toSide: "bottom", via: [[926, 142]], labelT: 0.45 },
                { from: "packager", to: "origin", label: "U5. Publish", style: "hot", fromSide: "bottom", toSide: "top", via: [[956, 214], [836, 214]], labelT: 0.5 },
                { from: "viewer", to: "cdn", label: "P1. Stream 4s", style: "hot" },
                { from: "cdn", to: "origin", label: "P2. Cache miss", style: "warn" }
            ],
            walkthrough: [
                { from: "creator", to: "raw_s3", title: "Upload Step 1: Direct Multipart Upload to S3", explain: "Upload Service issues a pre-signed URL so the creator uploads 5 MB resumable chunks directly to S3." },
                { from: "raw_s3", to: "gop", title: "Upload Step 2: Split Into 4s Keyframe Chunks", explain: "Chunk Splitter cuts the video into independent 2–4 second GOP segments." },
                { from: "dag", to: "packager", title: "Upload Step 3: Parallel Transcoding & Packaging", explain: "Spot workers encode 360p/720p/1080p/4K chunks in parallel, and Packager builds HLS/DASH playlists on Origin S3." },
                { from: "viewer", to: "cdn", title: "Playback Step 1: Player Picks Quality Per Chunk", explain: "Every 2s, the viewer's Adaptive Bitrate (ABR) player checks network speed and requests the best-fit 4s segment from the nearest ISP Edge CDN." },
                { from: "cdn", to: "origin", title: "Playback Step 2: Origin Shield Prevents Viral Stampedes", explain: "On a cache miss during a viral premiere, Origin Shield collapses thousands of edge misses into a single S3 read." }
            ]
        },

        "case-payment-ledger": {
            height: 416,
            caption: "Idempotency keys prevent double-charges; DB locks are released before calling Visa/Adyen; immutable Double-Entry Ledger guarantees zero lost cents.",
            mentalModel: "Key Insight: Never hold a database lock while waiting ~800 ms for an external bank API. Commit `AUTHORIZING` first, release the lock, call the bank, then commit the result—and never UPDATE ledger rows.",
            zones: [
                { x: 16, y: 16, w: 1008, h: 162, label: "Idempotent Payment Flow (10k TPS · No DB Locks Across External Calls)" },
                { x: 16, y: 194, w: 1008, h: 206, label: "Immutable Double-Entry Accounting & Daily Bank Reconciliation" }
            ],
            nodes: [
                { id: "merchant", x: 30, y: 66, w: 152, h: 64, kind: "client", icon: "card", title: "Checkout Client", sub: "Idempotency-Key Header", detail: "Generates a unique Idempotency-Key per checkout. If Wi-Fi drops, retrying with the same key guarantees the card is charged only once." },
                { id: "pay_api", x: 268, y: 66, w: 168, h: 64, kind: "edge", icon: "shield", title: "Payment API", sub: "Duplicate Key Guard", detail: "Checks `idempotency_keys` table inside a DB transaction so duplicate retries return the original outcome." },
                { id: "orch", x: 526, y: 66, w: 184, h: 64, kind: "service", icon: "server", title: "Payment Orchestrator", sub: "2-Step State Machine", detail: "1) Commits AUTHORIZING & releases DB lock. 2) Calls external bank. 3) Commits CAPTURED/FAILED." },
                { id: "psp", x: 806, y: 66, w: 192, h: 64, kind: "external", icon: "cloud", title: "External Bank / PSP", sub: "Visa / Adyen (~800 ms)", detail: "External card processor. Slow and unreliable over the internet, so DB connections must never stay locked waiting for it." },
                { id: "intent_db", x: 268, y: 230, w: 192, h: 68, kind: "db", icon: "database", title: "PaymentIntent + Outbox", sub: "ACID Serializable DB", detail: "Stores payment status + Outbox event in the same local ACID transaction so ledger updates never get lost." },
                { id: "ledger", x: 544, y: 230, w: 194, h: 68, kind: "db", icon: "database", title: "Double-Entry Ledger", sub: "Append-Only Debit/Credit", detail: "Every dollar is recorded as balanced DEBIT + CREDIT rows. Corrections append a reversing row—never UPDATE or DELETE." },
                { id: "recon", x: 810, y: 232, w: 184, h: 64, kind: "worker", icon: "cog", title: "Reconciliation Worker", sub: "Timeout Fix + Audit", detail: "If a crash leaves a payment stuck in AUTHORIZING, polls the bank for truth and matches daily settlement files." },
                { id: "salted", x: 544, y: 326, w: 454, h: 54, kind: "cache", icon: "bolt", title: "Split Hot Merchant Balances (Key Salting)", sub: "Splits huge merchants across N sub-accounts & sums on payout to stop row lock queues", detail: "Without splitting, 5,000 people buying from Amazon at once would queue on one single Amazon balance row!" }
            ],
            edges: [
                { from: "merchant", to: "pay_api", label: "1. Charge", style: "hot" },
                { from: "pay_api", to: "orch", label: "2. Unique", style: "hot" },
                { from: "orch", to: "psp", label: "4. Call PSP", style: "sync" },
                { from: "orch", to: "intent_db", label: "3. AUTHORIZING", style: "hot", fromSide: "bottom", toSide: "top", via: [[618, 156], [364, 156]], labelT: 0.5 },
                { from: "intent_db", to: "ledger", label: "5. Outbox", style: "async" },
                { from: "psp", to: "recon", label: "Poll stuck", style: "warn", fromSide: "bottom", toSide: "top" },
                { from: "recon", to: "ledger", label: "Verify", style: "async", fromSide: "left", toSide: "right" },
                { from: "ledger", to: "salted", label: "Update splits", style: "sync", fromSide: "bottom", toSide: "top" }
            ],
            walkthrough: [
                { from: "merchant", to: "pay_api", title: "Step 1: Checkout Sends Idempotency-Key", explain: "Client sends an Idempotency-Key header. Payment API checks the DB so network retries never charge a card twice." },
                { from: "orch", to: "intent_db", title: "Step 2: Commit AUTHORIZING & Release DB Lock", explain: "Orchestrator saves PaymentIntent as AUTHORIZING and closes the DB transaction BEFORE talking to the external bank." },
                { from: "orch", to: "psp", title: "Step 3: Call External Card Processor (~800 ms)", explain: "Orchestrator calls Visa/Adyen over HTTP, then updates PaymentIntent to CAPTURED + writes an Outbox event." },
                { from: "intent_db", to: "ledger", title: "Step 4: Append Balanced Double-Entry Ledger Rows", explain: "Ledger records immutable DEBIT and CREDIT rows (`SUM(debits) == SUM(credits)`), spreading hot merchants across salted sub-accounts." },
                { from: "psp", to: "recon", title: "Step 5: Reconciliation Fixes Stuck Timeouts", explain: "If the server crashed right after the bank charged the card, Reconciliation Worker polls the PSP and repairs state safely." }
            ]
        },

        "case-collaborative-docs": {
            height: 400,
            caption: "Sticky routing sends all editors of one doc to the same Room Server for <80 ms CRDT sync, while an op log + S3 snapshots preserve durability.",
            mentalModel: "Key Insight: If two people type offline and reconnect, array indices ('insert at position 5') break. CRDTs give every character a unique causal ID `(clientId, clock)` so concurrent edits always merge identically.",
            zones: [
                { x: 16, y: 16, w: 1008, h: 162, label: "Live Collaboration Tier (<80 ms Sync · Up to 1,000 Editors / Doc)" },
                { x: 16, y: 194, w: 1008, h: 190, label: "Durable Operation Log & Periodic Document Snapshots" }
            ],
            nodes: [
                { id: "ed1", x: 30, y: 34, w: 156, h: 60, kind: "client", icon: "doc", title: "Editor A (Online)", sub: "CRDT Edit + Cursor", detail: "Sends tiny delta operations with `(clientId, LamportClock)` over WebSocket." },
                { id: "ed2", x: 30, y: 108, w: 156, h: 60, kind: "client", icon: "doc", title: "Editor B (Offline->Sync)", sub: "Merges Cleanly", detail: "Edits locally while offline; when reconnected, CRDT math merges changes without overwriting Editor A." },
                { id: "router", x: 274, y: 66, w: 176, h: 64, kind: "edge", icon: "shield", title: "Sticky Doc Router", sub: "Consistent Hash (docId)", detail: "Routes every editor of `doc_99` to the exact same Room Server so edits merge in one place in RAM." },
                { id: "room", x: 540, y: 66, w: 196, h: 64, kind: "service", icon: "server", title: "Collab Room Server", sub: "In-Memory Sync + Standby", detail: "Broadcasts operations to all connected cursors in <50–80 ms and appends them to the durable op log." },
                { id: "peers", x: 830, y: 66, w: 168, h: 64, kind: "client", icon: "user", title: "Connected Peers", sub: "Live Cursors & Text", detail: "All other editors viewing the document receive keystroke updates almost instantaneously." },
                { id: "oplog", x: 540, y: 234, w: 196, h: 64, kind: "queue", icon: "stream", title: "Kafka / Redis Stream", sub: "Append-Only Edit Log", detail: "Stores trailing operations since the last snapshot so zero edits are lost if the Room Server crashes." },
                { id: "snap_w", x: 274, y: 234, w: 176, h: 64, kind: "worker", icon: "cog", title: "Snapshot Worker", sub: "Compact Every 500 Ops", detail: "Periodically squashes thousands of tiny keystrokes into one compact document snapshot and cleans up old tombstones." },
                { id: "s3_pg", x: 274, y: 320, w: 462, h: 52, kind: "db", icon: "database", title: "S3 Document Snapshots + Postgres Permissions", sub: "If Room Server crashes, new server loads latest S3 snapshot + replays trailing op log", detail: "Fast cold-load: instead of replaying 1 million keystrokes from day 1, load latest snapshot + last ~500 ops." }
            ],
            edges: [
                { from: "ed1", to: "router", label: "1. Edit", style: "hot", fromSide: "right", toSide: "left", via: [[224, 64], [224, 86]], labelT: 0.35 },
                { from: "ed2", to: "router", label: "Reconnect", style: "async", fromSide: "right", toSide: "left", via: [[224, 138], [224, 110]], labelT: 0.35 },
                { from: "router", to: "room", label: "2. Pin doc", style: "hot" },
                { from: "room", to: "peers", label: "3. <80ms", style: "hot" },
                { from: "room", to: "oplog", label: "4. Log op", style: "async", fromSide: "bottom", toSide: "top" },
                { from: "oplog", to: "snap_w", label: "5. Compact", style: "async", fromSide: "left", toSide: "right" },
                { from: "snap_w", to: "s3_pg", label: "Save snap", style: "sync", fromSide: "bottom", toSide: "top" },
                { from: "room", to: "s3_pg", label: "Crash reload", style: "warn", fromSide: "right", toSide: "right", via: [[796, 110], [796, 346]], labelT: 0.55 }
            ],
            walkthrough: [
                { from: "ed1", to: "router", title: "Step 1: Editors Connect via Sticky Router", explain: "Consistent hashing on `docId` routes every WebSocket editing the same document to the same Room Server." },
                { from: "room", to: "peers", title: "Step 2: Broadcast CRDT Operations (<80 ms)", explain: "Room Server broadcasts incoming CRDT/OT deltas in memory to all connected peers; offline edits merge mathematically on reconnect." },
                { from: "room", to: "oplog", title: "Step 3: Persist Keystrokes to Append-Only Log", explain: "Every edit is appended asynchronously to a Redis Stream / Kafka log so edits survive a Room Server crash." },
                { from: "oplog", to: "snap_w", title: "Step 4: Compact Operations Into S3 Snapshots", explain: "Every 500 ops or 60s, Snapshot Worker saves a fresh binary snapshot to S3 so loading a document stays fast." },
                { from: "room", to: "s3_pg", title: "Step 5: Instant Failover Recovery", explain: "If a Room Server crashes, clients reconnect to a new server that loads the latest S3 snapshot plus trailing ops from the log." }
            ]
        },

        "case-observability-pipeline": {
            height: 416,
            caption: "Agents buffer telemetry safely on hosts, Kafka absorbs 20x outage storms, and traceId hashing lets Tail-Samplers keep 100% of error traces.",
            mentalModel: "Key Insight: Never drop application availability just to ship debug logs during an outage. Use bounded agent ring buffers, and route all spans of a request (`traceId`) to the same Tail-Sampling Collector.",
            zones: [
                { x: 16, y: 16, w: 468, h: 384, label: "Safe Collection & Kafka Buffering (50k+ Containers)" },
                { x: 500, y: 16, w: 524, h: 384, label: "3 Purpose-Built Telemetry Stores & Smart Trace Sampling" }
            ],
            nodes: [
                { id: "hosts", x: 30, y: 56, w: 170, h: 64, kind: "client", icon: "server", title: "50k+ App Containers", sub: "Metrics · Logs · Traces", detail: "Emits 10M metrics/s, 500 MB/s logs, and 500k distributed trace spans/s." },
                { id: "otel", x: 30, y: 176, w: 170, h: 66, kind: "worker", icon: "cog", title: "OTel DaemonSet Agent", sub: "Ring Buffer + Compress", detail: "Batches telemetry locally. Under 20x outage log floods, drops verbose INFO logs in RAM so apps never crash." },
                { id: "ingest", x: 284, y: 176, w: 180, h: 66, kind: "edge", icon: "shield", title: "Ingest Gateways", sub: "Cardinality Guard", detail: "Rejects dangerous high-cardinality labels (like `user_id` on metrics) that would blow up database memory." },
                { id: "kafka", x: 284, y: 296, w: 180, h: 66, kind: "queue", icon: "stream", title: "Kafka Signal Topics", sub: "Metrics / Logs / Traces", detail: "Decouples ingestion from storage so traffic spikes during outages queue safely." },
                { id: "tsdb", x: 550, y: 56, w: 196, h: 66, kind: "db", icon: "chart", title: "Time-Series DB (TSDB)", sub: "10x Delta Compression", detail: "VictoriaMetrics/M3DB shrinks 16-byte metrics down to ~1.5 bytes using Gorilla XOR compression for fast <10s alerting." },
                { id: "logs_db", x: 550, y: 176, w: 196, h: 66, kind: "db", icon: "doc", title: "Columnar Log Store", sub: "ClickHouse (Zstd 5:1)", detail: "Compresses 500 MB/s logs 5:1 (~8.6 TB/day) for fast text & filter queries." },
                { id: "tail", x: 550, y: 296, w: 196, h: 66, kind: "service", icon: "search", title: "Tail-Sampling Collectors", sub: "Buffer 10s -> Keep Errors", detail: "Routes all spans with the same traceId to one node, waits 10s, and keeps 100% of slow/5xx traces vs 1% of healthy ones." },
                { id: "alerts", x: 830, y: 56, w: 176, h: 66, kind: "external", icon: "bell", title: "Dashboards & Alerts", sub: "PagerDuty (<10s SLA)", detail: "Queries recent metrics continuously and pages on-call engineers within 10 seconds of an anomaly." },
                { id: "trace_db", x: 830, y: 296, w: 176, h: 66, kind: "db", icon: "database", title: "Trace Store + S3", sub: "100% Errors + Cold Archive", detail: "Retains full error traces for root-cause debugging and archives older rollups cheaply." }
            ],
            edges: [
                { from: "hosts", to: "otel", label: "1. Emit", style: "hot", fromSide: "bottom", toSide: "top" },
                { from: "otel", to: "ingest", label: "2. Batch", style: "hot" },
                { from: "ingest", to: "kafka", label: "3. Buffer", style: "async", fromSide: "bottom", toSide: "top" },
                { from: "kafka", to: "tsdb", label: "4a. Metrics", style: "hot", fromSide: "right", toSide: "left", via: [[504, 313], [504, 89]], labelT: 0.45 },
                { from: "kafka", to: "logs_db", label: "4b. Logs", style: "async", fromSide: "right", toSide: "left", via: [[520, 329], [520, 209]], labelT: 0.6 },
                { from: "kafka", to: "tail", label: "4c. Traces", style: "sync", fromSide: "right", toSide: "left", via: [[534, 345], [534, 329]] },
                { from: "tsdb", to: "alerts", label: "5. Alert", style: "hot" },
                { from: "tail", to: "trace_db", label: "Keep err", style: "hot" }
            ],
            walkthrough: [
                { from: "hosts", to: "otel", title: "Step 1: Bounded Agents Protect Host Apps", explain: "Apps emit metrics, logs, and traces to a local OpenTelemetry agent. Bounded ring buffers drop verbose INFO logs if an outage floods disk/CPU." },
                { from: "otel", to: "ingest", title: "Step 2: Guard Against High-Cardinality Labels", explain: "Ingest Gateways reject unbounded tags (like UUIDs) that would explode TSDB indexes, then push streams into Kafka." },
                { from: "kafka", to: "tsdb", title: "Step 3a: Metrics -> Compressed TSDB & PagerDuty", explain: "Gorilla delta compression shrinks 160 MB/s of metrics down to 15 MB/s so dashboards & PagerDuty alerts fire in <10s." },
                { from: "kafka", to: "logs_db", title: "Step 3b: Logs -> Columnar Zstd Store", explain: "ClickHouse / OpenSearch stores 5:1 compressed logs for fast filtering." },
                { from: "kafka", to: "tail", title: "Step 3c: Traces -> Tail-Based Sampling by traceId", explain: "Hashing by traceId sends every span of one request to the same collector, which waits 10s so it keeps 100% of error traces and only 1% of healthy ones." }
            ]
        },

        "case-parking-lot-lld": {
            height: 400,
            caption: "An Object-Oriented Design example: Entry/Exit gates call Parking Controller, which pairs Strategy patterns with atomic PostgreSQL row claims.",
            mentalModel: "Key Insight: Good Low-Level Design separates changing business rules (SpotAllocationStrategy, PricingStrategy) from concurrency safety (PostgreSQL `SKIP LOCKED` or Optimistic CAS so two gates never assign the same spot).",
            zones: [
                { x: 16, y: 16, w: 1008, h: 160, label: "Physical Gate Terminals & Live Floor Displays (5 Floors · 2,000 Spots)" },
                { x: 16, y: 192, w: 1008, h: 192, label: "Object-Oriented Core, Pluggable Strategies & Concurrency Control" }
            ],
            nodes: [
                { id: "entry", x: 30, y: 58, w: 184, h: 64, kind: "client", icon: "car", title: "Entry Gate & Camera", sub: "Reads Plate + Car Type", detail: "Scans license plate and vehicle size (Compact, Large, Handicapped, EV) and prints a parking ticket." },
                { id: "exit", x: 294, y: 58, w: 190, h: 64, kind: "client", icon: "card", title: "Exit Payment Kiosk", sub: "QR + Offline Grace Pass", detail: "Scans ticket, collects parking + EV charging fee, and supports signed offline QR passes if network drops." },
                { id: "displays", x: 806, y: 58, w: 192, h: 64, kind: "external", icon: "bell", title: "Floor Display Boards", sub: "Live Free Spot Counts", detail: "Digital signs on each floor updating live whenever spots change between FREE and OCCUPIED." },
                { id: "strategies", x: 30, y: 234, w: 184, h: 66, kind: "worker", icon: "cog", title: "Pluggable Strategies", sub: "NearestGate + EV Pricing", detail: "Clean OOD interfaces: SpotAllocationStrategy picks nearest spot via min-heap; PricingStrategy adds EV kWh fee via Decorator pattern." },
                { id: "ctrl", x: 294, y: 234, w: 190, h: 66, kind: "service", icon: "server", title: "Parking Controller", sub: "Core Business Logic", detail: "Orchestrates entry assignment, exit fee calculation, and sensor-drift reconciliation alerts." },
                { id: "pg", x: 564, y: 233, w: 176, h: 68, kind: "db", icon: "database", title: "PostgreSQL", sub: "Atomic Row Claim", detail: "Uses Optimistic Locking (`version=version+1`) or `FOR UPDATE SKIP LOCKED` so two entry gates never grab the same spot." },
                { id: "redis", x: 806, y: 234, w: 192, h: 64, kind: "cache", icon: "bolt", title: "Redis Pub/Sub", sub: "Broadcast Floor Counts", detail: "Pushes instant spot-count updates to all floor display boards without polling Postgres." }
            ],
            edges: [
                { from: "entry", to: "ctrl", label: "1. Enter", style: "hot", fromSide: "bottom", toSide: "top", via: [[122, 152], [366, 152]], labelT: 0.45 },
                { from: "exit", to: "ctrl", label: "4. Exit/Pay", style: "hot", fromSide: "bottom", toSide: "top" },
                { from: "ctrl", to: "strategies", label: "2. Pick/Price", style: "sync", fromSide: "left", toSide: "right" },
                { from: "ctrl", to: "pg", label: "3. Lock spot", style: "hot" },
                { from: "ctrl", to: "redis", label: "Publish count", style: "async", fromSide: "bottom", toSide: "bottom", via: [[389, 344], [902, 344]], labelT: 0.5 },
                { from: "redis", to: "displays", label: "Update LEDs", style: "async", fromSide: "top", toSide: "bottom" }
            ],
            walkthrough: [
                { from: "entry", to: "ctrl", title: "Step 1: Car Arrives at Entry Gate", explain: "Entry Gate scans the license plate and vehicle type (e.g., EV) and asks Parking Controller for a spot." },
                { from: "ctrl", to: "strategies", title: "Step 2: Strategy Pattern Chooses Nearest Compatible Spot", explain: "SpotAllocationStrategy picks the closest free spot from a per-(floor, type) min-heap—easy to swap strategies later." },
                { from: "ctrl", to: "pg", title: "Step 3: Claim Spot Safely Under Concurrent Gates", explain: "Controller runs an atomic SQL update (`WHERE status='FREE' AND version=?` or `SKIP LOCKED`) so two simultaneous gates never double-assign a spot." },
                { from: "ctrl", to: "redis", title: "Step 4: Update Floor Display Boards Live", explain: "Controller publishes a delta event to Redis Pub/Sub, refreshing the LED floor counters immediately." },
                { from: "exit", to: "ctrl", title: "Step 5: Exit Kiosk Calculates Hourly + EV Fee", explain: "PricingStrategy (with EV Energy Decorator) computes the fee, marks Ticket PAID, and frees the ParkingSpot." }
            ]
        },

        "case-fraud-streaming": {
            height: 416,
            caption: "Synchronous Risk Scorer reads pre-computed Flink sliding-window velocity features from Redis in <20 ms; Bulkheads isolate ML timeouts cleanly.",
            mentalModel: "Key Insight: Never run slow 1-hour database aggregations during live payment checkout. Let Apache Flink compute sliding-window features continuously in the background so checkout reads 1 Redis key in 0.5 ms.",
            zones: [
                { x: 16, y: 16, w: 1008, h: 144, label: "Synchronous Payment Risk Scoring (<20 ms Checkout Budget)" },
                { x: 16, y: 176, w: 1008, h: 224, label: "Stateful Stream Processing (500k/s · Event-Time Windows + Watermarks + EOS)" }
            ],
            nodes: [
                { id: "pay_gw", x: 30, y: 54, w: 164, h: 64, kind: "edge", icon: "card", title: "Payment Gateway", sub: "Auth Request (<20 ms)", detail: "Asks Risk Scorer whether to ALLOW, challenge with 3DS, or BLOCK before charging the card." },
                { id: "scorer", x: 280, y: 54, w: 180, h: 64, kind: "service", icon: "shield", title: "Risk Scorer (ONNX)", sub: "Bulkhead + 15 ms Cap", detail: "Runs ML model locally in RAM using isolated thread/connection pools (Bulkhead) so ML stalls never freeze payments." },
                { id: "feat_redis", x: 548, y: 54, w: 186, h: 64, kind: "cache", icon: "bolt", title: "Redis Feature Store", sub: "1m/1h Velocity (~25 GB)", detail: "Stores pre-computed features (`txCount1m`, `distinctCardsHll`) updated continuously by Flink." },
                { id: "decision", x: 820, y: 54, w: 180, h: 64, kind: "service", icon: "lock", title: "Risk Decision", sub: "Allow / 3DS / Block", detail: "Returns score and enforcement action synchronously to the checkout flow." },
                { id: "kafka", x: 280, y: 214, w: 180, h: 64, kind: "queue", icon: "stream", title: "Kafka (tx.events)", sub: "500k/s Partitioned Log", detail: "Streams every payment event partitioned by card/device ID for stateful windowing." },
                { id: "flink", x: 548, y: 214, w: 186, h: 64, kind: "worker", icon: "cog", title: "Apache Flink (EOS)", sub: "Windows + Watermarks + HLL", detail: "Computes Event-Time sliding windows (`Chandy-Lamport` checkpoints + HyperLogLog) with zero double-counting." },
                { id: "lakehouse", x: 820, y: 212, w: 180, h: 68, kind: "db", icon: "database", title: "S3 Iceberg Lakehouse", sub: "Offline Model Retraining", detail: "Stores labeled fraud outcomes and late events for training next-gen ML models." },
                { id: "rules_fb", x: 30, y: 318, w: 204, h: 60, kind: "external", icon: "shield", title: "Fallback Heuristic Rules", sub: "Degrade Gracefully (>15 ms)", detail: "If ML or Redis times out past 15 ms, fast local rules (`amount > $5k -> 3DS`) keep checkout 99.99% up." }
            ],
            edges: [
                { from: "pay_gw", to: "scorer", label: "1. Score", style: "hot" },
                { from: "scorer", to: "feat_redis", label: "2. Features", style: "hot" },
                { from: "scorer", to: "decision", label: "3. Action", style: "hot", fromSide: "top", toSide: "top", via: [[370, 34], [910, 34]], labelT: 0.5 },
                { from: "pay_gw", to: "kafka", label: "A1. Emit tx", style: "async", fromSide: "bottom", toSide: "left", via: [[112, 246]], labelT: 0.55 },
                { from: "kafka", to: "flink", label: "A2. Window", style: "async" },
                { from: "flink", to: "feat_redis", label: "A3. Upsert", style: "hot", fromSide: "top", toSide: "bottom" },
                { from: "flink", to: "lakehouse", label: "A4. Archive", style: "async" },
                { from: "scorer", to: "rules_fb", label: "Timeout >15ms", style: "warn", fromSide: "bottom", toSide: "right", via: [[370, 146], [256, 146], [256, 348]], labelT: 0.3 }
            ],
            walkthrough: [
                { from: "pay_gw", to: "scorer", title: "Step 1: Checkout Requests Sub-20 ms Risk Score", explain: "Payment Gateway calls Risk Scorer synchronously inside a Bulkhead-isolated 15 ms timeout." },
                { from: "scorer", to: "feat_redis", title: "Step 2: Fetch Pre-Computed Features in 0.5 ms", explain: "Risk Scorer reads 1-minute/1-hour velocity counters and HyperLogLog distinct counts straight from Redis." },
                { from: "scorer", to: "decision", title: "Step 3: Local ONNX Model Returns ALLOW / 3DS / BLOCK", explain: "Scoring runs in local RAM with zero extra network hops, returning a decision in <20 ms." },
                { from: "pay_gw", to: "kafka", title: "Step 4: Stream Events to Apache Flink", explain: "In parallel, transaction events enter Kafka and Flink Event-Time Sliding Windows (handling late mobile events via Watermarks)." },
                { from: "scorer", to: "rules_fb", title: "Step 5: Graceful Fallback on ML Timeout", explain: "If ML or Redis stalls >15 ms, the circuit breaker falls back to deterministic local rules so valid payments never fail." }
            ]
        },

        "case-live-bidding-engine": {
            height: 416,
            caption: "Single-Writer ring buffers (LMAX Disruptor) match 200k bids/sec lock-free in RAM, persisting an Event-Sourced log that drives CQRS spectator projections.",
            mentalModel: "Key Insight: Never let 32 threads fight over SQL row locks on a hot live auction. Route each auction to ONE dedicated Single-Writer thread + lock-free ring buffer, and push CQRS read updates to viewers asynchronously.",
            zones: [
                { x: 16, y: 16, w: 1008, h: 174, label: "Command Path (Write Core) · Lock-Free Matching (<5 ms p99 · 200k Bids/s)" },
                { x: 16, y: 206, w: 1008, h: 194, label: "CQRS Query Path (Read Projections) · 2M Live WebSocket Spectators (<50 ms)" }
            ],
            nodes: [
                { id: "bidder", x: 30, y: 68, w: 146, h: 64, kind: "client", icon: "user", title: "Active Bidders", sub: "Idempotent Bid Cmd", detail: "Sends `PlaceBid` commands with unique `commandId` over persistent connections." },
                { id: "gw", x: 262, y: 68, w: 164, h: 64, kind: "edge", icon: "shield", title: "Sticky Gateway", sub: "Hash by auction_id", detail: "Routes all bids for `auction_42` to the exact Matching Shard owning that auction." },
                { id: "disruptor", x: 514, y: 62, w: 202, h: 76, kind: "service", icon: "bolt", title: "Single-Writer Core", sub: "LMAX Disruptor Ring Buffer", detail: "Lock-free single thread matches bids in L1/L2 CPU cache (~10 µs) with zero mutex contention." },
                { id: "event_log", x: 804, y: 66, w: 196, h: 68, kind: "queue", icon: "stream", title: "Event Store (Aeron/Kafka)", sub: "Immutable Audit + Standby", detail: "Appends `BidAccepted` / `Outbid` events for deterministic replay and <500 ms hot-standby failover." },
                { id: "proj_w", x: 804, y: 246, w: 196, h: 64, kind: "worker", icon: "cog", title: "CQRS Read Projectors", sub: "Build Materialized Views", detail: "Consumes domain events asynchronously to update leaderboards and spectator state without touching the write core." },
                { id: "read_db", x: 514, y: 245, w: 202, h: 66, kind: "db", icon: "database", title: "CQRS Read Store", sub: "Redis + Postgres Views", detail: "Serves fast auction history, user bid lists, and cold-load state." },
                { id: "ws_gw", x: 262, y: 246, w: 164, h: 64, kind: "edge", icon: "server", title: "Spectator WS Push", sub: "100 ms Coalesced Ticker", detail: "Batches rapid micro-updates into smooth 100 ms ticks across 20 edge push nodes." },
                { id: "viewers", x: 30, y: 246, w: 146, h: 64, kind: "client", icon: "globe", title: "2M Spectators", sub: "Live Price Ticker", detail: "Watches real-time auction countdown and current high bid without slowing down bidders." }
            ],
            edges: [
                { from: "bidder", to: "gw", label: "1. PlaceBid", style: "hot" },
                { from: "gw", to: "disruptor", label: "2. Partition", style: "hot" },
                { from: "disruptor", to: "event_log", label: "3. Append event", style: "hot" },
                { from: "event_log", to: "proj_w", label: "4. Stream", style: "async", fromSide: "bottom", toSide: "top" },
                { from: "proj_w", to: "read_db", label: "5a. Save view", style: "async", fromSide: "left", toSide: "right" },
                { from: "proj_w", to: "ws_gw", label: "5b. Coalesced delta", style: "hot", fromSide: "bottom", toSide: "bottom", via: [[902, 348], [344, 348]], labelT: 0.5 },
                { from: "ws_gw", to: "viewers", label: "6. WS push", style: "hot", fromSide: "left", toSide: "right" }
            ],
            walkthrough: [
                { from: "bidder", to: "gw", title: "Step 1: Route Bid to Owning Matching Shard", explain: "Sticky Gateway hashes `auction_id` so every bid for a given auction lands on one dedicated Matching Shard." },
                { from: "gw", to: "disruptor", title: "Step 2: Lock-Free Matching in LMAX Ring Buffer", explain: "A Single-Writer thread processes bids sequentially in RAM (~10 µs) with zero mutex locks or context switches." },
                { from: "disruptor", to: "event_log", title: "Step 3: Persist Immutable Domain Events", explain: "Every accepted bid or outbid event is appended to the Event Store, feeding a hot-standby replica for <500 ms failover." },
                { from: "event_log", to: "proj_w", title: "Step 4: CQRS Projectors Build Read Views", explain: "Separate Read Projectors update Redis/Postgres query views asynchronously so heavy spectator reads never touch the matching core." },
                { from: "ws_gw", to: "viewers", title: "Step 5: Push Coalesced 100 ms Ticker to 2M Viewers", explain: "Spectator WebSocket Gateways broadcast throttled 100 ms price updates to millions of viewers smoothly." }
            ]
        },

        "case-multi-region-cells": {
            height: 416,
            caption: "Anycast + Cell Directory pin tenants to isolated regional Cells (with Shuffle Sharding & Envelope Encryption) for <50 ms local writes and <30s regional failover.",
            mentalModel: "Key Insight: Never let one bad deploy or noisy enterprise customer break 100% of your global user base. Slice infrastructure into self-contained Cells + Shuffle Shards and pin writes to a Home Region.",
            zones: [
                { x: 16, y: 16, w: 1008, h: 136, label: "Global Edge Routing, Cell Directory & Automated DR Control Plane" },
                { x: 16, y: 168, w: 1008, h: 232, label: "Self-Contained Regional Cells · Shuffle Sharding & Async Cross-Region Replication" }
            ],
            nodes: [
                { id: "users", x: 30, y: 52, w: 156, h: 64, kind: "client", icon: "globe", title: "Global Users", sub: "US · EU · APAC Tenants", detail: "Users connect from across continents with <50 ms local API latency." },
                { id: "anycast", x: 274, y: 52, w: 178, h: 64, kind: "edge", icon: "globe", title: "Anycast + GeoDNS", sub: "Closest Healthy Region", detail: "BGP Anycast routes packets to the nearest healthy regional edge and drains dead regions in <30s." },
                { id: "dir", x: 540, y: 52, w: 190, h: 64, kind: "cache", icon: "search", title: "Cell Directory", sub: "tenantId -> Home Cell", detail: "Cached globally at every edge PoP; maps each org to its home region and Shuffle-Sharded worker slice." },
                { id: "chaos", x: 814, y: 52, w: 186, h: 64, kind: "worker", icon: "bell", title: "DR Health Controller", sub: "Automated RTO < 30s", detail: "Detects regional outages and flips Anycast/DNS weights to peer standby cells automatically." },
                { id: "cell_us", x: 30, y: 204, w: 250, h: 72, kind: "service", icon: "shield", title: "Cell #1 (US-East Home)", sub: "Isolated LB + App + DB + KMS", detail: "Self-contained stack for 10k US tenants with per-tenant KMS DEK envelope encryption." },
                { id: "cell_eu", x: 384, y: 204, w: 250, h: 72, kind: "service", icon: "lock", title: "Cell #2 (EU-West GDPR)", sub: "EU Data Residency Pinned", detail: "Keeps EU customer data strictly inside European boundaries with local ~5 ms writes." },
                { id: "cell_dr", x: 750, y: 202, w: 250, h: 76, kind: "db", icon: "database", title: "Peer Standby (US-West)", sub: "Async WAL (RPO < 5s)", detail: "Receives continuous encrypted WAL/CDC stream from Cell #1 so failover loses <5s of data." },
                { id: "shuffle", x: 30, y: 324, w: 604, h: 56, kind: "queue", icon: "cog", title: "Shuffle Sharding & Weighted Fair Queuing", sub: "4 of 20 workers/tenant (<0.1% overlap) + per-tenant Kafka quotas stop noisy neighbors", detail: "Even if one enterprise tenant runs a runaway batch job, 99%+ of other tenants stay unaffected." }
            ],
            edges: [
                { from: "users", to: "anycast", label: "1. Nearest PoP", style: "hot" },
                { from: "anycast", to: "dir", label: "2. Lookup cell", style: "sync" },
                { from: "chaos", to: "anycast", label: "Drain if down", style: "warn", fromSide: "top", toSide: "top", via: [[907, 30], [363, 30]], labelT: 0.5 },
                { from: "dir", to: "cell_us", label: "3a. US home", style: "hot", fromSide: "bottom", toSide: "top", via: [[620, 146], [155, 146]], labelT: 0.55 },
                { from: "dir", to: "cell_eu", label: "3b. EU home", style: "hot", fromSide: "bottom", toSide: "top", via: [[650, 160], [509, 160]], labelT: 0.55 },
                { from: "cell_us", to: "cell_dr", label: "4. Async WAL (RPO<5s)", style: "async", fromSide: "bottom", toSide: "bottom", via: [[155, 294], [875, 294]], labelT: 0.72 },
                { from: "cell_eu", to: "shuffle", label: "Fair queue", style: "sync", fromSide: "bottom", toSide: "top" }
            ],
            walkthrough: [
                { from: "users", to: "anycast", title: "Step 1: Global Users Hit Nearest Anycast Edge", explain: "BGP Anycast routes each user to their closest healthy regional PoP without waiting on slow DNS TTLs." },
                { from: "anycast", to: "dir", title: "Step 2: Resolve Home Region & Cell ID", explain: "Edge looks up `tenantId` in the globally cached Cell Directory to find the tenant's home cell (US, EU, or APAC)." },
                { from: "dir", to: "cell_us", title: "Step 3: Serve Local Writes Inside Self-Contained Cell", explain: "Writes stay inside one region (~5 ms) with zero 120 ms cross-ocean Raft locks, encrypted with per-tenant KMS DEKs." },
                { from: "cell_eu", to: "shuffle", title: "Step 4: Isolate Noisy Neighbors via Shuffle Sharding", explain: "Shuffle Sharding assigns each org 4 of 20 workers + Weighted Fair Queuing so bulk tenant traffic can't starve neighbors." },
                { from: "cell_us", to: "cell_dr", title: "Step 5: Cross-Region Async DR (RPO < 5s, RTO < 30s)", explain: "Non-restricted cells stream WAL asynchronously to a peer standby region; if US-East fails, Anycast drains traffic in <30s." }
            ]
        }
    };

    // Plain-English LLD state machine & relationship metadata per case study
    const LLD_SPECS = {
        "case-url-shortener": {
            states: ["ACTIVE", "EXPIRED (TTL)", "DISABLED (Abuse)", "TOMBSTONED"],
            edges: [
                { from: 0, to: 1, label: "link expires", tone: "warn" },
                { from: 0, to: 2, label: "abuse takedown", tone: "warn" },
                { from: 1, to: 3, label: "purge later", tone: "sync" },
                { from: 2, to: 3, label: "purge later", tone: "sync" }
            ],
            pattern: "RangeAllocator reserves 1M IDs via atomic etcd CAS -> encodes locally to Base62 with zero database locks."
        },
        "case-rate-limiter": {
            states: ["BUCKET_FULL", "CONSUMING", "THROTTLED (<1)", "REFILLING"],
            edges: [
                { from: 0, to: 1, label: "allow (-1 token)", tone: "hot" },
                { from: 1, to: 2, label: "empty -> HTTP 429", tone: "warn" },
                { from: 2, to: 3, label: "time * refillRate", tone: "async" },
                { from: 3, to: 0, label: "cap at maxTokens", tone: "sync" }
            ],
            pattern: "A single-threaded Redis Lua script reads Redis server clock (`TIME`) and updates tokens in one race-free trip."
        },
        "case-news-feed": {
            states: ["DRAFT", "PUBLISHED", "FANOUT_QUEUED", "MATERIALIZED", "DELETED"],
            edges: [
                { from: 0, to: 1, label: "user posts", tone: "hot" },
                { from: 1, to: 2, label: "send to Kafka", tone: "async" },
                { from: 2, to: 3, label: "push to feeds", tone: "hot" },
                { from: 1, to: 4, label: "mark deleted", tone: "warn" }
            ],
            pattern: "Snowflake 64-bit IDs embed timestamp + workerId so posts stay time-sorted; deleted IDs are filtered on read."
        },
        "case-realtime-chat": {
            states: ["SENDING", "PERSISTED (✓)", "DELIVERED (✓✓)", "READ (Blue ✓✓)"],
            edges: [
                { from: 0, to: 1, label: "save + seqId", tone: "hot" },
                { from: 1, to: 2, label: "device ack", tone: "hot" },
                { from: 2, to: 3, label: "user opens chat", tone: "async" }
            ],
            pattern: "Client-generated UUIDv7 `clientMsgId` deduplicates retries; `SYNC` pulls missed messages with `seqId > lastAcked`."
        },
        "case-notification-platform": {
            states: ["ACCEPTED", "FILTERED_OUT", "QUEUED", "SENDING", "DELIVERED", "RETRYING", "DLQ"],
            edges: [
                { from: 0, to: 1, label: "opt-out / cap", tone: "warn" },
                { from: 0, to: 2, label: "allowed", tone: "hot" },
                { from: 2, to: 3, label: "24h dedup lock", tone: "hot" },
                { from: 3, to: 4, label: "vendor 2xx", tone: "hot" },
                { from: 3, to: 5, label: "vendor error", tone: "warn" },
                { from: 5, to: 6, label: "max retries", tone: "warn" }
            ],
            pattern: "Strategy pattern wraps `ChannelProvider.send()` with weighted circuit-breaker failover between vendors."
        },
        "case-ride-hailing": {
            states: ["REQUESTED", "DISPATCHING", "ASSIGNED", "ARRIVED", "IN_PROGRESS", "COMPLETED", "CANCELED"],
            edges: [
                { from: 0, to: 1, label: "find drivers", tone: "hot" },
                { from: 1, to: 2, label: "atomic accept", tone: "hot" },
                { from: 2, to: 3, label: "at pickup", tone: "sync" },
                { from: 3, to: 4, label: "trip starts", tone: "hot" },
                { from: 4, to: 5, label: "dropoff", tone: "hot" },
                { from: 1, to: 6, label: "no driver / cancel", tone: "warn" }
            ],
            pattern: "Optimistic Compare-And-Swap (`WHERE status='AVAILABLE'`) + 15s Redis lease ensures one driver never gets two trips."
        },
        "case-ticket-booking": {
            states: ["AVAILABLE", "HELD (10m)", "PAYMENT_PENDING", "BOOKED", "RELEASED"],
            edges: [
                { from: 0, to: 1, label: "10m lock (NX)", tone: "hot" },
                { from: 1, to: 2, label: "pay started", tone: "sync" },
                { from: 2, to: 3, label: "ACID confirm", tone: "hot" },
                { from: 1, to: 4, label: "10m timeout", tone: "warn" }
            ],
            pattern: "Fast Redis NX hold rejects losing clicks in <1 ms; Postgres ACID transaction verifies `hold_user_id` before booking."
        },
        "case-job-scheduler": {
            states: ["SCHEDULED", "QUEUED", "LEASED", "SUCCEEDED", "RETRY_BACKOFF", "DEAD_LETTER"],
            edges: [
                { from: 0, to: 1, label: "due now", tone: "hot" },
                { from: 1, to: 2, label: "worker claims", tone: "hot" },
                { from: 2, to: 3, label: "task done", tone: "hot" },
                { from: 2, to: 4, label: "30s lease lost", tone: "warn" },
                { from: 4, to: 5, label: "max retries", tone: "warn" }
            ],
            pattern: "Time-bucketed DB partitions + 30s worker lease heartbeats + optional `jobId % 60` jitter for cron spikes."
        },
        "case-web-crawler": {
            states: ["DISCOVERED", "FRONTIER_QUEUED", "FETCHING", "PARSED", "INDEXED", "BLOCKED_ROBOTS"],
            edges: [
                { from: 0, to: 1, label: "unseen URL", tone: "sync" },
                { from: 1, to: 2, label: "host turn", tone: "hot" },
                { from: 2, to: 3, label: "save HTML", tone: "hot" },
                { from: 3, to: 4, label: "unique text", tone: "hot" },
                { from: 1, to: 5, label: "disallowed", tone: "warn" }
            ],
            pattern: "Hashing by `hostname` routes a site's URLs to one queue, enforcing per-domain politeness without distributed locks."
        },
        "case-distributed-kv-store": {
            states: ["MEMTABLE_WRITE", "WAL_FSYNC", "SSTABLE_FLUSH", "LEVELED_COMPACT", "TOMBSTONE_GC"],
            edges: [
                { from: 0, to: 1, label: "write log", tone: "hot" },
                { from: 1, to: 2, label: "flush to disk", tone: "async" },
                { from: 2, to: 3, label: "merge files", tone: "async" },
                { from: 3, to: 4, label: "purge deletes", tone: "warn" }
            ],
            pattern: "LSM storage appends fast sequentially; deletes write Tombstone markers so old replicas don't resurrect deleted keys."
        },
        "case-video-streaming": {
            states: ["UPLOADING", "SPLITTING_GOPS", "TRANSCODING_DAG", "PACKAGING", "PUBLISHED"],
            edges: [
                { from: 0, to: 1, label: "upload done", tone: "hot" },
                { from: 1, to: 2, label: "4s clips", tone: "async" },
                { from: 2, to: 3, label: "all bitrates", tone: "hot" },
                { from: 3, to: 4, label: "HLS / DASH", tone: "hot" }
            ],
            pattern: "4s keyframe chunking isolates spot-VM failures; player ABR algorithm adapts quality every 2s."
        },
        "case-payment-ledger": {
            states: ["CREATED", "AUTHORIZING", "AUTHORIZED", "CAPTURING", "CAPTURED", "REFUNDED", "FAILED"],
            edges: [
                { from: 0, to: 1, label: "save & unlock", tone: "hot" },
                { from: 1, to: 2, label: "bank ok", tone: "hot" },
                { from: 2, to: 3, label: "capture", tone: "sync" },
                { from: 3, to: 4, label: "settled", tone: "hot" },
                { from: 4, to: 5, label: "new reverse tx", tone: "warn" },
                { from: 1, to: 6, label: "declined", tone: "warn" }
            ],
            pattern: "Immutable Double-Entry Ledger: never UPDATE or DELETE rows—corrections always append a new reversing `txId`."
        },
        "case-collaborative-docs": {
            states: ["SYNCED", "LOCAL_PENDING", "ACKED_BY_SERVER", "COMPACTED_SNAP"],
            edges: [
                { from: 0, to: 1, label: "user types", tone: "hot" },
                { from: 1, to: 2, label: "CRDT merge", tone: "hot" },
                { from: 2, to: 3, label: "every 500 ops", tone: "async" },
                { from: 3, to: 0, label: "GC old deletes", tone: "sync" }
            ],
            pattern: "CRDT character IDs `(clientId, monotonicClock)` guarantee all peers converge to the exact same document regardless of arrival order."
        },
        "case-observability-pipeline": {
            states: ["EMITTED", "AGENT_BUFFERED", "KAFKA_INGESTED", "DOWNSAMPLED_1M", "COLD_OBJECT_STORE"],
            edges: [
                { from: 0, to: 1, label: "ring buffer", tone: "hot" },
                { from: 1, to: 2, label: "batch send", tone: "async" },
                { from: 2, to: 3, label: "1m rollup", tone: "sync" },
                { from: 3, to: 4, label: "archive TTL", tone: "async" }
            ],
            pattern: "Consistent hashing by 128-bit `traceId` groups all spans of a request at one collector for smart error-preserving sampling."
        },
        "case-parking-lot-lld": {
            states: ["ISSUED", "PARKED (OCCUPIED)", "CALCULATING_FEE", "PAID", "EXITED (FREE)"],
            edges: [
                { from: 0, to: 1, label: "atomic lock", tone: "hot" },
                { from: 1, to: 2, label: "scan at exit", tone: "sync" },
                { from: 2, to: 3, label: "hourly + EV", tone: "hot" },
                { from: 3, to: 4, label: "free spot", tone: "async" }
            ],
            pattern: "Pluggable `SpotAllocationStrategy` + `PricingStrategy` (Decorator for EV energy) paired with DB optimistic CAS / `SKIP LOCKED`."
        },
        "case-fraud-streaming": {
            states: ["EVENT_RECEIVED", "FEATURES_HYDRATED", "SCORED", "ALLOWED", "STEP_UP_3DS", "BLOCKED"],
            edges: [
                { from: 0, to: 1, label: "Redis 0.5ms", tone: "hot" },
                { from: 1, to: 2, label: "ONNX <15ms", tone: "hot" },
                { from: 2, to: 3, label: "low risk", tone: "hot" },
                { from: 2, to: 4, label: "medium / fallback", tone: "warn" },
                { from: 2, to: 5, label: "high fraud", tone: "warn" }
            ],
            pattern: "Flink Event-Time Sliding Windows + HyperLogLog pre-compute velocity features asynchronously; Bulkhead guards checkout latency."
        },
        "case-live-bidding-engine": {
            states: ["RECEIVED", "RING_BUFFERED", "MATCHED_IN_RAM", "EVENT_PERSISTED", "PROJECTED_VIEW"],
            edges: [
                { from: 0, to: 1, label: "sticky route", tone: "hot" },
                { from: 1, to: 2, label: "Single-Writer 10µs", tone: "hot" },
                { from: 2, to: 3, label: "append log", tone: "hot" },
                { from: 3, to: 4, label: "CQRS async", tone: "async" }
            ],
            pattern: "Lock-free LMAX Disruptor ring buffer eliminates mutex contention; Event Sourcing enables <500 ms hot-standby replay."
        },
        "case-multi-region-cells": {
            states: ["HOME_ACTIVE", "DEGRADED_MONITOR", "DRAINING_TRAFFIC", "FAILED_OVER_PEER", "RESYNCED"],
            edges: [
                { from: 0, to: 1, label: "probe warn", tone: "warn" },
                { from: 1, to: 2, label: "Anycast drain", tone: "warn" },
                { from: 2, to: 3, label: "RTO <30s flip", tone: "hot" },
                { from: 3, to: 4, label: "WAL catch-up", tone: "async" },
                { from: 4, to: 0, label: "failback", tone: "sync" }
            ],
            pattern: "Home-Region Pinning keeps writes fast locally; Cell-Based + Shuffle Sharding caps blast radius under <2% of tenants."
        }
    };

    function esc(str) {
        return String(str)
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;");
    }

    function wrapText(text, maxChars, maxLines) {
        const words = String(text || "").split(/\s+/).filter(Boolean);
        const lines = [];
        let current = "";
        for (const word of words) {
            if (!current) {
                current = word;
            } else if ((current + " " + word).length <= maxChars) {
                current += " " + word;
            } else {
                lines.push(current);
                current = word;
                if (lines.length >= maxLines - 1) break;
            }
        }
        if (current && lines.length < maxLines) lines.push(current);
        return lines;
    }

    function inlineIconSvg(name, color, size) {
        const path = ICON_PATHS[name] || ICON_PATHS.server;
        const s = size || 13;
        return `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="${color || "currentColor"}" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path}</svg>`;
    }

    function getAnchor(node, side, offset) {
        const off = offset || 0;
        const isWideBanner = node.w >= 320 && node.h <= 62;
        const topY = (node.kind === "db" && !isWideBanner) ? node.y + 3 : node.y;
        const cx = node.x + node.w / 2 + off;
        const cy = node.y + node.h / 2 + off;
        switch (side) {
            case "top": return [cx, topY];
            case "bottom": return [cx, node.y + node.h];
            case "left": return [node.x, cy];
            case "right":
            default:
                return [node.x + node.w, cy];
        }
    }

    function pickSides(src, dst, edge) {
        if (edge.fromSide && edge.toSide) return [edge.fromSide, edge.toSide];
        const dx = (dst.x + dst.w / 2) - (src.x + src.w / 2);
        const dy = (dst.y + dst.h / 2) - (src.y + src.h / 2);
        if (Math.abs(dx) >= Math.abs(dy)) {
            return [edge.fromSide || (dx >= 0 ? "right" : "left"), edge.toSide || (dx >= 0 ? "left" : "right")];
        }
        return [edge.fromSide || (dy >= 0 ? "bottom" : "top"), edge.toSide || (dy >= 0 ? "top" : "bottom")];
    }

    function isHorizSide(side) {
        return side === "left" || side === "right";
    }

    function sideDir(side) {
        return (side === "left" || side === "top") ? -1 : 1;
    }

    function cleanOrthoPoints(raw) {
        const dedup = [];
        for (const p of raw) {
            const last = dedup[dedup.length - 1];
            if (!last || Math.hypot(p[0] - last[0], p[1] - last[1]) >= 0.5) {
                dedup.push([Math.round(p[0] * 10) / 10, Math.round(p[1] * 10) / 10]);
            }
        }
        if (dedup.length <= 2) return dedup;
        const out = [dedup[0]];
        for (let i = 1; i < dedup.length - 1; i++) {
            const a = out[out.length - 1];
            const b = dedup[i];
            const c = dedup[i + 1];
            const sameX = Math.abs(a[0] - b[0]) < 0.5 && Math.abs(b[0] - c[0]) < 0.5;
            const sameY = Math.abs(a[1] - b[1]) < 0.5 && Math.abs(b[1] - c[1]) < 0.5;
            if (!sameX && !sameY) out.push(b);
        }
        out.push(dedup[dedup.length - 1]);
        return out;
    }

    function bridgeOrtho(pts, preferHorizFirst) {
        if (pts.length <= 1) return pts;
        const out = [pts[0]];
        let horiz = preferHorizFirst;
        for (let i = 1; i < pts.length; i++) {
            const a = out[out.length - 1];
            const b = pts[i];
            const dx = Math.abs(b[0] - a[0]);
            const dy = Math.abs(b[1] - a[1]);
            if (dx >= 0.5 && dy >= 0.5) {
                if (horiz) {
                    out.push([b[0], a[1]]);
                } else {
                    out.push([a[0], b[1]]);
                }
            }
            out.push(b);
            horiz = dx >= 0.5 && dy < 0.5 ? false : dy >= 0.5 && dx < 0.5 ? true : !horiz;
        }
        return cleanOrthoPoints(out);
    }

    function orthoRoute(p0, via, pEnd, fromSide, toSide) {
        const fH = isHorizSide(fromSide);
        const tH = isHorizSide(toSide);
        const fDir = sideDir(fromSide);
        const tDir = sideDir(toSide);

        if (!via || via.length === 0) {
            if (fH === tH) {
                if (fromSide !== toSide) {
                    const forward = fH
                        ? (pEnd[0] - p0[0]) * fDir > 4
                        : (pEnd[1] - p0[1]) * fDir > 4;
                    if (forward) {
                        if (fH) {
                            if (Math.abs(p0[1] - pEnd[1]) < 0.5) return cleanOrthoPoints([p0, pEnd]);
                            const mx = (p0[0] + pEnd[0]) / 2;
                            return cleanOrthoPoints([p0, [mx, p0[1]], [mx, pEnd[1]], pEnd]);
                        }
                        if (Math.abs(p0[0] - pEnd[0]) < 0.5) return cleanOrthoPoints([p0, pEnd]);
                        const my = (p0[1] + pEnd[1]) / 2;
                        return cleanOrthoPoints([p0, [p0[0], my], [pEnd[0], my], pEnd]);
                    }
                    // U-turn / backward opposite sides
                    const stub = 22;
                    if (fH) {
                        const s0 = [p0[0] + fDir * stub, p0[1]];
                        const s1 = [pEnd[0] + tDir * stub, pEnd[1]];
                        const my = (p0[1] + pEnd[1]) / 2;
                        return cleanOrthoPoints([p0, s0, [s0[0], my], [s1[0], my], s1, pEnd]);
                    }
                    const s0 = [p0[0], p0[1] + fDir * stub];
                    const s1 = [pEnd[0], pEnd[1] + tDir * stub];
                    const mx = (p0[0] + pEnd[0]) / 2;
                    return cleanOrthoPoints([p0, s0, [mx, s0[1]], [mx, s1[1]], s1, pEnd]);
                }
                // Same side loop (e.g. bottom -> bottom)
                const pad = 24;
                if (fH) {
                    const bx = fDir > 0 ? Math.max(p0[0], pEnd[0]) + pad : Math.min(p0[0], pEnd[0]) - pad;
                    return cleanOrthoPoints([p0, [bx, p0[1]], [bx, pEnd[1]], pEnd]);
                }
                const by = fDir > 0 ? Math.max(p0[1], pEnd[1]) + pad : Math.min(p0[1], pEnd[1]) - pad;
                return cleanOrthoPoints([p0, [p0[0], by], [pEnd[0], by], pEnd]);
            }
            // Orthogonal sides (L-bend)
            const corner = fH ? [pEnd[0], p0[1]] : [p0[0], pEnd[1]];
            const okExit = fH ? (corner[0] - p0[0]) * fDir > 4 : (corner[1] - p0[1]) * fDir > 4;
            const okEntry = tH ? (corner[0] - pEnd[0]) * tDir > 4 : (corner[1] - pEnd[1]) * tDir > 4;
            if (okExit && okEntry) {
                return cleanOrthoPoints([p0, corner, pEnd]);
            }
            const stub = 20;
            const s0 = fH ? [p0[0] + fDir * stub, p0[1]] : [p0[0], p0[1] + fDir * stub];
            const s1 = tH ? [pEnd[0] + tDir * stub, pEnd[1]] : [pEnd[0], pEnd[1] + tDir * stub];
            return bridgeOrtho([p0, s0, s1, pEnd], fH);
        }

        // Route through explicit waypoints while enforcing perpendicular exit and entry
        const pts = [p0];
        const v0 = via[0];
        const okFirst = fH ? (v0[0] - p0[0]) * fDir >= 4 : (v0[1] - p0[1]) * fDir >= 4;
        if (!okFirst) {
            pts.push(fH ? [p0[0] + fDir * 20, p0[1]] : [p0[0], p0[1] + fDir * 20]);
        }
        for (const wp of via) pts.push(wp);
        const vLast = via[via.length - 1];
        const okLast = tH ? (vLast[0] - pEnd[0]) * tDir >= 4 : (vLast[1] - pEnd[1]) * tDir >= 4;
        if (!okLast) {
            pts.push(tH ? [pEnd[0] + tDir * 20, pEnd[1]] : [pEnd[0], pEnd[1] + tDir * 20]);
        } else {
            pts.push(tH ? [vLast[0], pEnd[1]] : [pEnd[0], vLast[1]]);
        }
        pts.push(pEnd);
        return bridgeOrtho(pts, fH);
    }

    function computeAnchorOffsets(spec, nodeMap) {
        const buckets = new Map();
        const edgeSides = (spec.edges || []).map((e, idx) => {
            const src = nodeMap.get(e.from);
            const dst = nodeMap.get(e.to);
            if (!src || !dst) return null;
            const [fromSide, toSide] = pickSides(src, dst, e);
            return { e, idx, src, dst, fromSide, toSide };
        }).filter(Boolean);

        edgeSides.forEach((item) => {
            const { e, idx, src, dst, fromSide, toSide } = item;
            if (e.alignX) return;
            const fk = `${e.from}:${fromSide}`;
            const tk = `${e.to}:${toSide}`;
            const refOut = (e.via && e.via.length)
                ? e.via[0]
                : [dst.x + dst.w / 2, dst.y + dst.h / 2];
            const refIn = (e.via && e.via.length)
                ? e.via[e.via.length - 1]
                : [src.x + src.w / 2, src.y + src.h / 2];

            if (!buckets.has(fk)) buckets.set(fk, []);
            buckets.get(fk).push({ idx, kind: "from", side: fromSide, node: src, ref: refOut });

            if (!buckets.has(tk)) buckets.set(tk, []);
            buckets.get(tk).push({ idx, kind: "to", side: toSide, node: dst, ref: refIn });
        });

        const offsets = new Map();
        for (const list of buckets.values()) {
            if (list.length <= 1) continue;
            const horiz = isHorizSide(list[0].side);
            list.sort((a, b) => (horiz ? a.ref[1] - b.ref[1] : a.ref[0] - b.ref[0]) || a.idx - b.idx);
            const sideLen = horiz ? list[0].node.h : list[0].node.w;
            const step = Math.min(22, Math.max(12, Math.floor((sideLen - 24) / list.length)));
            list.forEach((item, pos) => {
                const off = (pos - (list.length - 1) / 2) * step;
                offsets.set(`${item.idx}:${item.kind}`, off);
            });
        }
        return offsets;
    }

    function buildEdgePath(src, dst, edge, fromOff, toOff) {
        const [fromSide, toSide] = pickSides(src, dst, edge);
        const p0 = getAnchor(src, fromSide, fromOff || 0);
        let pEnd = getAnchor(dst, toSide, toOff || 0);
        if (edge.alignX && !isHorizSide(fromSide) && !isHorizSide(toSide)) {
            pEnd = [p0[0], pEnd[1]];
        }
        const expanded = orthoRoute(p0, edge.via || [], pEnd, fromSide, toSide);

        let d = `M ${expanded[0][0]} ${expanded[0][1]}`;
        for (let i = 1; i < expanded.length; i++) {
            d += ` L ${expanded[i][0]} ${expanded[i][1]}`;
        }

        const segLens = [];
        let totalLen = 0;
        for (let i = 0; i < expanded.length - 1; i++) {
            const len = Math.hypot(expanded[i + 1][0] - expanded[i][0], expanded[i + 1][1] - expanded[i][1]);
            segLens.push(len);
            totalLen += len;
        }
        const targetDist = totalLen * (edge.labelT ?? 0.5);
        let acc = 0;
        let lx = (p0[0] + pEnd[0]) / 2;
        let ly = (p0[1] + pEnd[1]) / 2;
        for (let i = 0; i < segLens.length; i++) {
            if (acc + segLens[i] >= targetDist || i === segLens.length - 1) {
                const ratio = segLens[i] > 0 ? (targetDist - acc) / segLens[i] : 0.5;
                lx = expanded[i][0] + (expanded[i + 1][0] - expanded[i][0]) * ratio;
                ly = expanded[i][1] + (expanded[i + 1][1] - expanded[i][1]) * ratio;
                break;
            }
            acc += segLens[i];
        }
        lx += edge.labelDx || 0;
        ly += edge.labelDy || 0;

        return { d, lx, ly };
    }

    function nodeVisualMeta(kind) {
        switch (kind) {
            case "client":
                return { fill: "var(--diag-client-bg)", stroke: "var(--diag-client-border)", tag: "CLIENT", rx: 20, bar: "var(--diag-client-border)", icon: "user" };
            case "edge":
                return { fill: "var(--diag-node-bg)", stroke: "var(--accent)", tag: "EDGE / LB", rx: 8, bar: "var(--accent)", icon: "shield" };
            case "cache":
                return { fill: "var(--diag-cache-bg)", stroke: "var(--diag-cache-border)", tag: "CACHE (RAM)", rx: 8, bar: "var(--diag-cache-border)", icon: "bolt" };
            case "db":
                return { fill: "var(--diag-db-bg)", stroke: "var(--diag-db-border)", tag: "STORAGE", rx: 8, bar: "var(--diag-db-border)", icon: "database" };
            case "queue":
                return { fill: "var(--diag-queue-bg)", stroke: "var(--diag-queue-border)", tag: "QUEUE / LOG", rx: 8, bar: "var(--diag-queue-border)", icon: "stream" };
            case "worker":
                return { fill: "var(--diag-node-bg)", stroke: "var(--diag-async)", tag: "WORKER", rx: 8, bar: "var(--diag-async)", icon: "cog" };
            case "external":
                return { fill: "var(--diag-node-bg)", stroke: "var(--diag-warn)", tag: "EXTERNAL / DLQ", rx: 8, bar: "var(--diag-warn)", dashed: true, icon: "cloud" };
            case "service":
            default:
                return { fill: "var(--diag-node-bg)", stroke: "var(--diag-node-border)", tag: "SERVICE", rx: 8, bar: "var(--accent)", icon: "server" };
        }
    }

    function edgeStyleMeta(style, uid) {
        switch (style) {
            case "hot":
                return { stroke: "var(--diag-hot)", width: 2, dash: "", marker: `url(#${uid}-arr-hot)` };
            case "async":
                return { stroke: "var(--diag-async)", width: 1.8, dash: "5,4", marker: `url(#${uid}-arr-async)` };
            case "warn":
                return { stroke: "var(--diag-warn)", width: 1.8, dash: "4,3", marker: `url(#${uid}-arr-warn)` };
            case "sync":
            default:
                return { stroke: "var(--diag-edge)", width: 1.8, dash: "", marker: `url(#${uid}-arr-sync)` };
        }
    }

    function renderNodeSvg(node, uid) {
        const meta = nodeVisualMeta(node.kind);
        const { x, y, w, h } = node;
        const iconName = node.icon && ICON_PATHS[node.icon] ? node.icon : meta.icon;
        const dashAttr = meta.dashed ? 'stroke-dasharray="5,3"' : "";
        const isWideBanner = w >= 320 && h <= 62;

        let shapeSvg = "";
        if (node.kind === "db" && !isWideBanner) {
            shapeSvg = `
              <rect class="node-box" x="${x}" y="${y + 4}" width="${w}" height="${h - 4}" rx="8" fill="${meta.fill}" stroke="${meta.stroke}" stroke-width="1.6"/>
              <ellipse cx="${x + w / 2}" cy="${y + 9}" rx="${w / 2 - 1}" ry="6" fill="${meta.fill}" stroke="${meta.stroke}" stroke-width="1.6"/>
              <path d="M ${x + 1} ${y + 9} A ${w / 2 - 1} 6 0 0 0 ${x + w - 1} ${y + 9}" fill="none" stroke="${meta.stroke}" stroke-width="1.2" opacity="0.6"/>
            `;
        } else if (node.kind === "queue") {
            shapeSvg = `
              <rect class="node-box" x="${x}" y="${y}" width="${w}" height="${h}" rx="${meta.rx}" fill="${meta.fill}" stroke="${meta.stroke}" stroke-width="1.6"/>
              <line x1="${x + 6}" y1="${y + 4}" x2="${x + w - 6}" y2="${y + 4}" stroke="${meta.bar}" stroke-width="2.2" stroke-linecap="round"/>
              <line x1="${x + 6}" y1="${y + h - 4}" x2="${x + w - 6}" y2="${y + h - 4}" stroke="${meta.bar}" stroke-width="1.8" stroke-linecap="round" opacity="0.55"/>
            `;
        } else {
            shapeSvg = `
              <rect class="node-box" x="${x}" y="${y}" width="${w}" height="${h}" rx="${meta.rx}" fill="${meta.fill}" stroke="${meta.stroke}" stroke-width="1.6" ${dashAttr}/>
              ${node.kind !== "client" ? `<rect x="${x + 1}" y="${y + 6}" width="4" height="${h - 12}" rx="2" fill="${meta.bar}"/>` : ""}
            `;
        }

        if (isWideBanner) {
            const subLines = wrapText(node.sub, Math.floor((w - 64) / 5.6), 1);
            const iconBoxY = y + (h - 28) / 2;
            return `
              <g class="arch-node-group" role="button" tabindex="0" data-node-id="${esc(node.id)}" aria-label="${esc(node.title + " — " + node.sub)}">
                ${shapeSvg}
                <rect x="${x + 14}" y="${iconBoxY}" width="28" height="28" rx="7" fill="var(--surface)" stroke="${meta.stroke}" stroke-width="1.1"/>
                <use href="#${uid}-ico-${iconName}" x="${x + 19}" y="${iconBoxY + 5}" width="18" height="18" color="${meta.bar}" aria-hidden="true"/>
                <text x="${x + w - 10}" y="${y + 13}" text-anchor="end" font-size="7.8" font-weight="700" letter-spacing="0.4" fill="var(--text-muted)">${meta.tag}</text>
                <text x="${x + w / 2 + 12}" y="${y + Math.round(h * 0.44)}" text-anchor="middle" font-size="11.5" font-weight="700" fill="var(--text)">${esc(node.title)}</text>
                ${subLines.map((ln) => `<text x="${x + w / 2 + 12}" y="${y + Math.round(h * 0.76)}" text-anchor="middle" font-size="9.8" fill="var(--text-muted)">${esc(ln)}</text>`).join("")}
              </g>
            `;
        }

        const isCompact = h <= 60;
        const isDb = node.kind === "db";
        const iconSize = 15;
        const iconX = x + (node.kind === "client" ? 12 : 10);
        const iconY = isDb ? y + 17 : isCompact ? y + 6 : y + 7;
        const tagY = isDb ? y + 27 : isCompact ? y + 14 : y + 15;
        const titleY = isDb ? y + 40 : isCompact ? y + 31 : y + 34;
        const subY = titleY + 13;

        const titleLines = wrapText(node.title, Math.floor((w - 14) / 6.5), 1);
        const maxSubLines = isDb || isCompact ? 1 : 2;
        const subLines = wrapText(node.sub, Math.floor((w - 14) / 5.5), maxSubLines);

        return `
          <g class="arch-node-group" role="button" tabindex="0" data-node-id="${esc(node.id)}" aria-label="${esc(node.title + " — " + node.sub)}">
            ${shapeSvg}
            <use href="#${uid}-ico-${iconName}" x="${iconX}" y="${iconY}" width="${iconSize}" height="${iconSize}" color="${meta.bar}" aria-hidden="true"/>
            <text x="${x + w - 8}" y="${tagY}" text-anchor="end" font-size="7.6" font-weight="700" letter-spacing="0.4" fill="var(--text-muted)">${meta.tag}</text>
            <text x="${x + w / 2}" y="${titleY}" text-anchor="middle" font-size="11.2" font-weight="700" fill="var(--text)">${esc(titleLines[0] || node.title)}</text>
            ${subLines.map((ln, idx) => `<text x="${x + w / 2}" y="${subY + idx * 11.5}" text-anchor="middle" font-size="9.8" fill="var(--text-muted)">${esc(ln)}</text>`).join("")}
          </g>
        `;
    }

    function renderHldSvg(cs, spec, uid) {
        const H = spec.height || 416;
        const W = DIAG_WIDTH;
        const nodeMap = new Map(spec.nodes.map((n) => [n.id, n]));

        // Collect only icons used in this diagram for crisp local <symbol> definitions
        const usedIcons = new Set();
        spec.nodes.forEach((n) => {
            const meta = nodeVisualMeta(n.kind);
            const iconName = n.icon && ICON_PATHS[n.icon] ? n.icon : meta.icon;
            usedIcons.add(iconName);
        });

        const iconSymbols = Array.from(usedIcons).map((name) => `
          <symbol id="${uid}-ico-${name}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            ${ICON_PATHS[name]}
          </symbol>
        `).join("");

        const defs = `
          <defs>
            <pattern id="${uid}-grid" width="24" height="24" patternUnits="userSpaceOnUse">
              <circle cx="2" cy="2" r="1" fill="var(--diag-grid)"/>
            </pattern>
            <marker id="${uid}-arr-sync" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
              <path d="M 0 1.5 L 9.5 5 L 0 8.5 z" fill="var(--diag-edge)"/>
            </marker>
            <marker id="${uid}-arr-hot" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
              <path d="M 0 1.5 L 9.5 5 L 0 8.5 z" fill="var(--diag-hot)"/>
            </marker>
            <marker id="${uid}-arr-async" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
              <path d="M 0 1.5 L 9.5 5 L 0 8.5 z" fill="var(--diag-async)"/>
            </marker>
            <marker id="${uid}-arr-warn" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
              <path d="M 0 1.5 L 9.5 5 L 0 8.5 z" fill="var(--diag-warn)"/>
            </marker>
            ${iconSymbols}
          </defs>
        `;

        const zonesHtml = (spec.zones || []).map((z) => `
          <g aria-hidden="true">
            <rect x="${z.x}" y="${z.y}" width="${z.w}" height="${z.h}" rx="10" fill="var(--diag-zone-bg)" stroke="var(--diag-zone-border)" stroke-width="1" stroke-dasharray="5,4"/>
            <text x="${z.x + 12}" y="${z.y + 16}" font-size="10.5" font-weight="700" letter-spacing="0.3" fill="var(--accent)">${esc(z.label)}</text>
          </g>
        `).join("");

        const anchorOffsets = computeAnchorOffsets(spec, nodeMap);
        const edgesPaths = [];
        const edgesLabels = [];
        (spec.edges || []).forEach((e, idx) => {
            const src = nodeMap.get(e.from);
            const dst = nodeMap.get(e.to);
            if (!src || !dst) return;
            const fromOff = anchorOffsets.get(`${idx}:from`) || 0;
            const toOff = anchorOffsets.get(`${idx}:to`) || 0;
            const { d, lx, ly } = buildEdgePath(src, dst, e, fromOff, toOff);
            const st = edgeStyleMeta(e.style, uid);
            edgesPaths.push(`
              <path class="arch-edge-path" data-from="${esc(e.from)}" data-to="${esc(e.to)}"
                d="${d}" fill="none" stroke="${st.stroke}" stroke-width="${st.width}"
                ${st.dash ? `stroke-dasharray="${st.dash}"` : ""} marker-end="${st.marker}" stroke-linejoin="round"/>
            `);
            if (e.label) {
                const pw = Math.max(38, e.label.length * 5.0 + 11);
                edgesLabels.push(`
                  <g class="arch-edge-label" data-from="${esc(e.from)}" data-to="${esc(e.to)}">
                    <rect x="${lx - pw / 2}" y="${ly - 8.5}" width="${pw}" height="17" rx="5" fill="var(--surface)" stroke="var(--border)" stroke-width="0.8"/>
                    <text x="${lx}" y="${ly + 3}" text-anchor="middle" font-size="8.8" font-weight="600" fill="var(--text)">${esc(e.label)}</text>
                  </g>
                `);
            }
        });

        const nodesHtml = spec.nodes.map((n) => renderNodeSvg(n, uid)).join("");

        return `
          <svg class="arch-svg" role="img" viewBox="0 0 ${W} ${H}" aria-labelledby="${uid}-title ${uid}-desc">
            <title id="${uid}-title">${esc(cs.title)} — High-Level Architecture Diagram</title>
            <desc id="${uid}-desc">${esc(spec.caption)}</desc>
            ${defs}
            <rect width="${W}" height="${H}" fill="url(#${uid}-grid)"/>
            ${zonesHtml}
            ${edgesPaths.join("")}
            ${nodesHtml}
            ${edgesLabels.join("")}
          </svg>
        `;
    }

    function parseEntityString(raw) {
        const m = String(raw).match(/^([^{:]+)(?:\{([^}]*)\}|:\s*(.+))?$/);
        if (!m) return { name: raw, fields: [] };
        const name = m[1].trim();
        const body = (m[2] || m[3] || "").trim();
        const fields = body ? body.split(",").map((f) => f.trim()).filter(Boolean) : [];
        return { name, fields };
    }

    function renderLldSvg(cs, lldSpec, uid) {
        const W = DIAG_WIDTH;
        const entities = (cs.lldDesign.entities || []).map(parseEntityString);
        const cols = entities.length || 1;
        const boxW = Math.min(460, Math.floor((W - 56 - (cols - 1) * 20) / cols));
        const startX = Math.floor((W - (cols * boxW + (cols - 1) * 20)) / 2);

        const entitySvgs = [];
        let maxEntityH = 0;
        entities.forEach((ent, i) => {
            const wrappedFields = [];
            ent.fields.forEach((f) => {
                wrapText(f, Math.floor((boxW - 24) / 6.2), 2).forEach((ln, idx) => {
                    wrappedFields.push((idx === 0 ? "• " : "  ") + ln);
                });
            });
            const h = Math.max(82, 42 + wrappedFields.length * 16 + 10);
            maxEntityH = Math.max(maxEntityH, h);
            const x = startX + i * (boxW + 20);
            const y = 44;
            entitySvgs.push(`
              <g>
                <rect x="${x}" y="${y}" width="${boxW}" height="${h}" rx="8" fill="var(--diag-node-bg)" stroke="var(--accent)" stroke-width="1.5"/>
                <rect x="${x}" y="${y}" width="${boxW}" height="28" rx="8" fill="var(--accent-soft)"/>
                <rect x="${x}" y="${y + 20}" width="${boxW}" height="8" fill="var(--accent-soft)"/>
                <use href="#${uid}-lld-ico-table" x="${x + 10}" y="${y + 6}" width="15" height="15" color="var(--accent-text)" aria-hidden="true"/>
                <text x="${x + 31}" y="${y + 19}" font-size="11.5" font-weight="800" fill="var(--accent-text)">${esc(ent.name)}</text>
                ${wrappedFields.map((ln, idx) => `<text x="${x + 12}" y="${y + 46 + idx * 16}" font-size="10.2" font-family="var(--font-mono)" fill="var(--text)">${esc(ln)}</text>`).join("")}
              </g>
            `);
        });

        const stateZoneY = 44 + maxEntityH + 26;
        const states = lldSpec ? lldSpec.states : ["INIT", "ACTIVE", "COMPLETED"];
        const lldEdges = lldSpec ? lldSpec.edges : [];
        const nStates = states.length;
        const row1Count = nStates <= 5 ? nStates : Math.ceil(nStates / 2);
        const stateW = Math.min(156, Math.floor((W - 72 - (row1Count - 1) * 32) / row1Count));
        const stateH = 44;
        const row1X = Math.floor((W - (row1Count * stateW + (row1Count - 1) * 32)) / 2);
        const hasRow2 = nStates > 5;

        // Classify LLD edges so same-row arcs & cross-row lanes never overlap or clip
        const row1TopArcs = [];
        const bottomArcs = [];
        const crossEdges = [];
        const edgePairs = new Set(lldEdges.map((e) => `${e.from}->${e.to}`));

        lldEdges.forEach((e, idx) => {
            const sRow = (!hasRow2 || e.from < row1Count) ? 1 : 2;
            const dRow = (!hasRow2 || e.to < row1Count) ? 1 : 2;
            if (sRow === dRow && Math.abs(e.to - e.from) !== 1) {
                if (hasRow2 && sRow === 1) row1TopArcs.push({ e, idx });
                else bottomArcs.push({ e, idx });
            } else if (sRow !== dRow) {
                crossEdges.push({ e, idx, sRow, dRow });
            }
        });

        const row1TopPad = row1TopArcs.length ? 36 + row1TopArcs.length * 26 : 12;
        const row1Y = stateZoneY + 38 + row1TopPad;
        const rowGap = crossEdges.length <= 1 ? 58 : 58 + (crossEdges.length - 1) * 26;
        const row2Y = row1Y + stateH + rowGap;
        const bottomPad = bottomArcs.length ? 26 + bottomArcs.length * 28 : 26;

        const statePositions = states.map((label, idx) => {
            if (!hasRow2 || idx < row1Count) {
                return { x: row1X + idx * (stateW + 32), y: row1Y, w: stateW, h: stateH, label };
            }
            const r2Idx = idx - row1Count;
            const r2Count = nStates - row1Count;
            const row2X = Math.floor((W - (r2Count * stateW + (r2Count - 1) * 32)) / 2);
            return { x: row2X + r2Idx * (stateW + 32), y: row2Y, w: stateW, h: stateH, label };
        });

        const totalH = (hasRow2 ? row2Y : row1Y) + stateH + bottomPad + 14;

        // Assign non-overlapping vertical/horizontal channels and distribute shared top/bottom anchors
        const arcLaneMap = new Map();
        row1TopArcs.sort((a, b) => Math.abs(a.e.to - a.e.from) - Math.abs(b.e.to - b.e.from) || a.idx - b.idx);
        row1TopArcs.forEach((item, lane) => arcLaneMap.set(item.idx, row1Y - 36 - lane * 26));

        bottomArcs.sort((a, b) => Math.abs(a.e.to - a.e.from) - Math.abs(b.e.to - b.e.from) || a.idx - b.idx);
        const bottomBaseY = (hasRow2 ? row2Y : row1Y) + stateH;
        bottomArcs.forEach((item, lane) => arcLaneMap.set(item.idx, bottomBaseY + 22 + lane * 28));

        const crossLaneMap = new Map();
        // Order right-to-left sources higher so outgoing vertical drops don't overlap incoming drops at the same column
        crossEdges.sort((a, b) => (statePositions[b.e.from].x - statePositions[a.e.from].x) || (statePositions[a.e.to].x - statePositions[b.e.to].x));
        const laneTop = row1Y + stateH + 18;
        const laneBot = row2Y - 28;
        crossEdges.forEach((item, k) => {
            const my = crossEdges.length === 1
                ? (laneTop + laneBot) / 2
                : laneTop + (k / (crossEdges.length - 1)) * (laneBot - laneTop);
            crossLaneMap.set(item.idx, my);
        });

        const lldPortBuckets = new Map();
        lldEdges.forEach((e, idx) => {
            const s = statePositions[e.from];
            const d = statePositions[e.to];
            if (!s || !d) return;
            const sameRow = Math.abs(s.y - d.y) < 10;
            if (sameRow && Math.abs(e.to - e.from) === 1) return;
            const sSide = sameRow ? (hasRow2 && e.from < row1Count ? "top" : "bottom") : (s.y < d.y ? "bottom" : "top");
            const dSide = sameRow ? sSide : (s.y < d.y ? "top" : "bottom");
            const sk = `${e.from}:${sSide}`;
            const dk = `${e.to}:${dSide}`;
            if (!lldPortBuckets.has(sk)) lldPortBuckets.set(sk, []);
            lldPortBuckets.get(sk).push({ idx, kind: "from", refX: d.x + d.w / 2 });
            if (!lldPortBuckets.has(dk)) lldPortBuckets.set(dk, []);
            lldPortBuckets.get(dk).push({ idx, kind: "to", refX: s.x + s.w / 2 });
        });
        const lldPortOff = new Map();
        for (const list of lldPortBuckets.values()) {
            if (list.length <= 1) continue;
            list.sort((a, b) => a.refX - b.refX || a.idx - b.idx);
            const step = Math.min(20, Math.max(12, Math.floor((stateW - 36) / list.length)));
            list.forEach((item, pos) => {
                lldPortOff.set(`${item.idx}:${item.kind}`, (pos - (list.length - 1) / 2) * step);
            });
        }

        const stateEdgePaths = [];
        const stateEdgeLabels = [];
        lldEdges.forEach((e, idx) => {
            const s = statePositions[e.from];
            const d = statePositions[e.to];
            if (!s || !d) return;
            const tone = e.tone === "warn" ? "warn" : e.tone === "async" ? "async" : e.tone === "hot" ? "hot" : "sync";
            const st = edgeStyleMeta(tone, uid);
            const sameRow = Math.abs(s.y - d.y) < 10;
            const fOff = lldPortOff.get(`${idx}:from`) || 0;
            const tOff = lldPortOff.get(`${idx}:to`) || 0;
            let pathD = "";
            let lx = 0;
            let ly = 0;

            if (sameRow && Math.abs(e.to - e.from) === 1) {
                const forward = e.to > e.from;
                const bidir = edgePairs.has(`${e.to}->${e.from}`);
                const yShift = bidir ? (forward ? -8 : 8) : 0;
                const x1 = forward ? s.x + s.w : s.x;
                const x2 = forward ? d.x : d.x + d.w;
                const yMid = s.y + s.h / 2 + yShift;
                pathD = `M ${x1} ${yMid} L ${x2} ${yMid}`;
                lx = (x1 + x2) / 2;
                ly = (bidir && !forward) ? (s.y + s.h + 11) : (s.y - 11);
            } else if (sameRow) {
                const isTopArc = hasRow2 && e.from < row1Count;
                const x1 = s.x + s.w / 2 + fOff;
                const x2 = d.x + d.w / 2 + tOff;
                const y1 = isTopArc ? s.y : s.y + s.h;
                const y2 = isTopArc ? d.y : d.y + d.h;
                const arcY = arcLaneMap.get(idx);
                pathD = `M ${x1} ${y1} L ${x1} ${arcY} L ${x2} ${arcY} L ${x2} ${y2}`;
                lx = (x1 + x2) / 2;
                ly = arcY;
            } else {
                const down = s.y < d.y;
                const x1 = s.x + s.w / 2 + fOff;
                const y1 = down ? s.y + s.h : s.y;
                const x2 = d.x + d.w / 2 + tOff;
                const y2 = down ? d.y : d.y + d.h;
                const my = crossLaneMap.get(idx);
                pathD = `M ${x1} ${y1} L ${x1} ${my} L ${x2} ${my} L ${x2} ${y2}`;
                lx = (x1 + x2) / 2;
                ly = my;
            }
            const pw = Math.max(38, e.label.length * 5.2 + 12);
            stateEdgePaths.push(`
              <path d="${pathD}" fill="none" stroke="${st.stroke}" stroke-width="${st.width}" ${st.dash ? `stroke-dasharray="${st.dash}"` : ""} marker-end="${st.marker}" stroke-linejoin="round"/>
            `);
            stateEdgeLabels.push(`
              <rect x="${lx - pw / 2}" y="${ly - 7.5}" width="${pw}" height="15" rx="4" fill="var(--surface)" stroke="var(--border)" stroke-width="0.7"/>
              <text x="${lx}" y="${ly + 3}" text-anchor="middle" font-size="8.8" font-weight="600" fill="var(--text)">${esc(e.label)}</text>
            `);
        });
        const stateEdgesHtml = stateEdgePaths.join("") + stateEdgeLabels.join("");

        const stateBoxesHtml = statePositions.map((st, idx) => {
            const isWarn = /FAIL|CANCEL|BLOCK|DEAD|DLQ|THROTTL|EXPIRE|DISABL|FILTER|TOMBSTONE|RELEAS/i.test(st.label);
            const isDone = /BOOKED|SUCCEEDED|COMPLETED|PUBLISHED|CAPTURED|READ|DELIVERED|INDEXED|MATERIALIZED/i.test(st.label);
            const stroke = isWarn ? "var(--diag-warn)" : isDone ? "var(--diag-async)" : idx === 0 ? "var(--accent)" : "var(--diag-node-border)";
            const fill = isWarn ? "var(--diag-cache-bg)" : isDone ? "var(--diag-queue-bg)" : "var(--diag-node-bg)";
            const lines = wrapText(st.label, Math.floor((st.w - 12) / 6.2), 2);
            return `
              <g>
                <rect x="${st.x}" y="${st.y}" width="${st.w}" height="${st.h}" rx="20" fill="${fill}" stroke="${stroke}" stroke-width="1.6"/>
                ${lines.length === 1
                    ? `<text x="${st.x + st.w / 2}" y="${st.y + 26}" text-anchor="middle" font-size="10.2" font-weight="700" font-family="var(--font-mono)" fill="var(--text)">${esc(lines[0])}</text>`
                    : lines.map((ln, i) => `<text x="${st.x + st.w / 2}" y="${st.y + 18 + i * 13}" text-anchor="middle" font-size="9.5" font-weight="700" font-family="var(--font-mono)" fill="var(--text)">${esc(ln)}</text>`).join("")
                }
              </g>
            `;
        }).join("");

        return `
          <svg class="arch-svg" role="img" viewBox="0 0 ${W} ${totalH}" aria-labelledby="${uid}-lld-title ${uid}-lld-desc">
            <title id="${uid}-lld-title">${esc(cs.title)} — LLD Entities and Lifecycle State Machine</title>
            <desc id="${uid}-lld-desc">${esc(lldSpec ? lldSpec.pattern : cs.lldDesign.stateMachine)}</desc>
            <defs>
              <pattern id="${uid}-lld-grid" width="24" height="24" patternUnits="userSpaceOnUse">
                <circle cx="2" cy="2" r="1" fill="var(--diag-grid)"/>
              </pattern>
              <symbol id="${uid}-lld-ico-table" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                ${ICON_PATHS.table}
              </symbol>
              <marker id="${uid}-arr-sync" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1.5 L 9.5 5 L 0 8.5 z" fill="var(--diag-edge)"/></marker>
              <marker id="${uid}-arr-hot" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1.5 L 9.5 5 L 0 8.5 z" fill="var(--diag-hot)"/></marker>
              <marker id="${uid}-arr-async" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1.5 L 9.5 5 L 0 8.5 z" fill="var(--diag-async)"/></marker>
              <marker id="${uid}-arr-warn" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1.5 L 9.5 5 L 0 8.5 z" fill="var(--diag-warn)"/></marker>
            </defs>
            <rect width="${W}" height="${totalH}" fill="url(#${uid}-lld-grid)"/>
            <rect x="16" y="14" width="${W - 32}" height="${maxEntityH + 42}" rx="10" fill="var(--diag-zone-bg)" stroke="var(--diag-zone-border)" stroke-width="1" stroke-dasharray="5,4"/>
            <text x="28" y="31" font-size="10.5" font-weight="700" fill="var(--accent)">LLD Data Models &amp; Contracts</text>
            ${entitySvgs.join("")}
            <rect x="16" y="${stateZoneY}" width="${W - 32}" height="${totalH - stateZoneY - 12}" rx="10" fill="var(--diag-zone-bg)" stroke="var(--diag-zone-border)" stroke-width="1" stroke-dasharray="5,4"/>
            <text x="28" y="${stateZoneY + 18}" font-size="10.5" font-weight="700" fill="var(--accent)">Lifecycle State Machine</text>
            ${stateEdgesHtml}
            ${stateBoxesHtml}
          </svg>
        `;
    }

    // Compact authentic topology thumbnail rendered inside each Case Study Card
    window.renderCaseMiniDiagram = function (cs) {
        const spec = CASE_DIAGRAMS[cs.id];
        if (!spec) return "";
        const W = 280;
        const H = 74;
        const sx = W / DIAG_WIDTH;
        const sy = H / (spec.height || 416);
        const nodeMap = new Map(spec.nodes.map((n) => [n.id, n]));

        const edges = (spec.edges || []).map((e) => {
            const a = nodeMap.get(e.from);
            const b = nodeMap.get(e.to);
            if (!a || !b) return "";
            const x1 = (a.x + a.w / 2) * sx;
            const y1 = (a.y + a.h / 2) * sy;
            const x2 = (b.x + b.w / 2) * sx;
            const y2 = (b.y + b.h / 2) * sy;
            const stroke = e.style === "warn" ? "var(--diag-warn)" : e.style === "async" ? "var(--diag-async)" : "var(--diag-hot)";
            return `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${stroke}" stroke-width="1.2" opacity="0.65" ${e.style === "async" || e.style === "warn" ? 'stroke-dasharray="2.5,2"' : ""}/>`;
        }).join("");

        const nodes = spec.nodes.map((n) => {
            const meta = nodeVisualMeta(n.kind);
            const x = n.x * sx;
            const y = n.y * sy;
            const w = Math.max(12, n.w * sx);
            const h = Math.max(7, n.h * sy);
            return `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" rx="2.5" fill="${meta.fill}" stroke="${meta.stroke}" stroke-width="1.1"/>`;
        }).join("");

        return `
          <div class="case-mini-diagram" aria-hidden="true">
            <svg viewBox="0 0 ${W} ${H}">
              ${edges}
              ${nodes}
            </svg>
          </div>
        `;
    };

    window.renderCaseDiagramWidget = function (cs) {
        const spec = CASE_DIAGRAMS[cs.id];
        if (!spec) return "";
        const lldSpec = LLD_SPECS[cs.id];
        const uid = "diag-" + cs.id;

        return `
          <section class="diagram-box" data-diagram-case="${esc(cs.id)}">
            <div class="diagram-header">
              <h4>Interactive Architecture &amp; State Diagrams</h4>
              <div class="diagram-tablist" role="tablist" aria-label="Architecture diagram views">
                <button type="button" role="tab" id="${uid}-tab-hld" aria-selected="true" tabindex="0" class="diagram-tab" data-panel="hld">
                  HLD System Architecture
                </button>
                <button type="button" role="tab" id="${uid}-tab-lld" aria-selected="false" tabindex="-1" class="diagram-tab" data-panel="lld">
                  LLD Entities &amp; State Machine
                </button>
              </div>
            </div>

            <div role="tabpanel" id="${uid}-panel-hld" aria-labelledby="${uid}-tab-hld" data-panel-name="hld">
              <div class="diagram-legend">
                <div class="diagram-legend-items" aria-hidden="true">
                  <span class="legend-item"><span class="legend-swatch sync"></span>Sync (User Waits)</span>
                  <span class="legend-item"><span class="legend-swatch async"></span>Async (Background Queue)</span>
                  <span class="legend-item"><span class="legend-swatch warn"></span>Fallback / Timeout</span>
                  <span class="legend-item">${inlineIconSvg("bolt", "var(--diag-cache-border)", 13)}Cache</span>
                  <span class="legend-item">${inlineIconSvg("database", "var(--diag-db-border)", 13)}Storage</span>
                  <span class="legend-item">${inlineIconSvg("stream", "var(--diag-queue-border)", 13)}Queue</span>
                  <span class="legend-item">${inlineIconSvg("server", "var(--accent)", 13)}Service</span>
                </div>
                <div class="diagram-walkthrough-controls">
                  <button type="button" class="btn btn-ghost btn-sm step-prev-btn" aria-label="Previous walkthrough step">← Step</button>
                  <button type="button" class="btn btn-primary btn-sm step-next-btn">▶ Step Through Flow</button>
                  <button type="button" class="btn btn-ghost btn-sm step-reset-btn">Reset</button>
                </div>
              </div>
              <figure class="diagram-figure">
                <div class="diagram-scroll">
                  ${renderHldSvg(cs, spec, uid)}
                </div>
                <figcaption class="diagram-caption" id="${uid}-caption">
                  <span><strong>How It Fits Together:</strong> ${esc(spec.caption)}</span>
                  <span class="diagram-caption-muted">Click any box to see what it does &amp; why it's needed, or click <strong>Step Through Flow</strong>.</span>
                </figcaption>
              </figure>
              ${spec.mentalModel ? `<div class="architect-note"><strong>Architect's Takeaway:</strong> ${esc(spec.mentalModel)}</div>` : ""}
            </div>

            <div role="tabpanel" id="${uid}-panel-lld" aria-labelledby="${uid}-tab-lld" data-panel-name="lld" hidden>
              <figure class="diagram-figure">
                <div class="diagram-scroll">
                  ${renderLldSvg(cs, lldSpec, uid)}
                </div>
                <figcaption class="diagram-caption">
                  <span><strong>Data &amp; Concurrency Rule:</strong> ${esc(lldSpec ? lldSpec.pattern : cs.lldDesign.concurrencyAndApi)}</span>
                </figcaption>
              </figure>
            </div>
          </section>
        `;
    };

    window.bindCaseDiagramInteractions = function (rootEl, cs) {
        const box = rootEl.querySelector(`.diagram-box[data-diagram-case="${cs.id}"]`);
        if (!box) return;
        const spec = CASE_DIAGRAMS[cs.id];
        if (!spec) return;

        const tabs = Array.from(box.querySelectorAll('[role="tab"]'));
        const panels = Array.from(box.querySelectorAll('[role="tabpanel"]'));

        function activateTab(tab) {
            const target = tab.dataset.panel;
            tabs.forEach((t) => {
                const selected = t === tab;
                t.setAttribute("aria-selected", String(selected));
                t.tabIndex = selected ? 0 : -1;
            });
            panels.forEach((p) => {
                p.hidden = p.dataset.panelName !== target;
            });
        }

        tabs.forEach((tab, idx) => {
            tab.addEventListener("click", () => activateTab(tab));
            tab.addEventListener("keydown", (e) => {
                let nextIdx = -1;
                if (e.key === "ArrowRight") nextIdx = (idx + 1) % tabs.length;
                else if (e.key === "ArrowLeft") nextIdx = (idx - 1 + tabs.length) % tabs.length;
                else if (e.key === "Home") nextIdx = 0;
                else if (e.key === "End") nextIdx = tabs.length - 1;
                if (nextIdx >= 0) {
                    e.preventDefault();
                    activateTab(tabs[nextIdx]);
                    tabs[nextIdx].focus();
                }
            });
        });

        const hldSvg = box.querySelector('[data-panel-name="hld"] .arch-svg');
        const captionEl = box.querySelector(`#diag-${cs.id}-caption`);
        const prevBtn = box.querySelector(".step-prev-btn");
        const nextBtn = box.querySelector(".step-next-btn");
        const resetBtn = box.querySelector(".step-reset-btn");
        if (!hldSvg || !captionEl) return;

        const nodeMap = new Map(spec.nodes.map((n) => [n.id, n]));
        const nodeGroups = Array.from(hldSvg.querySelectorAll(".arch-node-group"));
        const edgePaths = Array.from(hldSvg.querySelectorAll(".arch-edge-path"));
        const edgeLabels = Array.from(hldSvg.querySelectorAll(".arch-edge-label"));
        const steps = spec.walkthrough || [];

        let selectedId = null;
        let stepIdx = -1;

        function clearVisualState() {
            selectedId = null;
            stepIdx = -1;
            hldSvg.classList.remove("has-selection");
            nodeGroups.forEach((g) => g.classList.remove("is-selected", "is-neighbor"));
            edgePaths.forEach((p) => p.classList.remove("is-connected"));
            edgeLabels.forEach((l) => l.classList.remove("is-connected"));
            if (nextBtn) nextBtn.textContent = "▶ Step Through Flow";
            captionEl.innerHTML = `
              <span><strong>How It Fits Together:</strong> ${esc(spec.caption)}</span>
              <span class="diagram-caption-muted">Click any box to see what it does &amp; why it's needed, or click <strong>Step Through Flow</strong>.</span>
            `;
        }

        function showWalkthroughStep(idx) {
            if (!steps.length) return;
            stepIdx = ((idx % steps.length) + steps.length) % steps.length;
            selectedId = null;
            const st = steps[stepIdx];

            hldSvg.classList.add("has-selection");
            edgePaths.forEach((p) => {
                p.classList.toggle("is-connected", p.dataset.from === st.from && p.dataset.to === st.to);
            });
            edgeLabels.forEach((l) => {
                l.classList.toggle("is-connected", l.dataset.from === st.from && l.dataset.to === st.to);
            });
            nodeGroups.forEach((g) => {
                const id = g.dataset.nodeId;
                g.classList.toggle("is-selected", id === st.from || id === st.to);
                g.classList.remove("is-neighbor");
            });

            if (nextBtn) nextBtn.textContent = stepIdx === steps.length - 1 ? "↺ Restart Flow" : "Next Step →";
            captionEl.innerHTML = `
              <span><span class="diagram-step-pill">Step ${stepIdx + 1} / ${steps.length}</span> <strong>${esc(st.title)}:</strong> ${esc(st.explain)}</span>
            `;
        }

        function selectNode(nodeId) {
            if (selectedId === nodeId || !nodeId) {
                clearVisualState();
                return;
            }

            stepIdx = -1;
            selectedId = nodeId;
            if (nextBtn) nextBtn.textContent = "▶ Step Through Flow";
            const node = nodeMap.get(nodeId);
            if (!node) return;

            const neighbors = new Set([nodeId]);
            edgePaths.forEach((p) => {
                const connected = p.dataset.from === nodeId || p.dataset.to === nodeId;
                p.classList.toggle("is-connected", connected);
                if (connected) {
                    neighbors.add(p.dataset.from);
                    neighbors.add(p.dataset.to);
                }
            });
            edgeLabels.forEach((l) => {
                l.classList.toggle("is-connected", l.dataset.from === nodeId || l.dataset.to === nodeId);
            });
            nodeGroups.forEach((g) => {
                const id = g.dataset.nodeId;
                g.classList.toggle("is-selected", id === nodeId);
                g.classList.toggle("is-neighbor", id !== nodeId && neighbors.has(id));
            });
            hldSvg.classList.add("has-selection");

            captionEl.innerHTML = `
              <span><strong>${esc(node.title)}</strong> (${esc(node.sub)}): ${esc(node.detail)}</span>
              <button type="button" class="btn btn-ghost btn-sm reset-node-btn">Clear Selection</button>
            `;
            captionEl.querySelector(".reset-node-btn").addEventListener("click", clearVisualState);
        }

        if (nextBtn) {
            nextBtn.addEventListener("click", () => {
                showWalkthroughStep(stepIdx + 1);
            });
        }
        if (prevBtn) {
            prevBtn.addEventListener("click", () => {
                if (stepIdx <= 0) showWalkthroughStep(steps.length - 1);
                else showWalkthroughStep(stepIdx - 1);
            });
        }
        if (resetBtn) {
            resetBtn.addEventListener("click", clearVisualState);
        }

        nodeGroups.forEach((g) => {
            g.addEventListener("click", (e) => {
                e.stopPropagation();
                selectNode(g.dataset.nodeId);
            });
            g.addEventListener("keydown", (e) => {
                if (e.key === "Enter") {
                    e.preventDefault();
                    selectNode(g.dataset.nodeId);
                } else if (e.key === " ") {
                    e.preventDefault();
                }
            });
            g.addEventListener("keyup", (e) => {
                if (e.key === " ") {
                    e.preventDefault();
                    selectNode(g.dataset.nodeId);
                }
            });
        });

        hldSvg.addEventListener("click", (e) => {
            if (!e.target.closest(".arch-node-group") && (selectedId || stepIdx >= 0)) {
                clearVisualState();
            }
        });
    };

    window.CASE_DIAGRAMS = CASE_DIAGRAMS;
})();
