# 18. Technical Interview Questions & Answers

This document lists 200 technical interview questions and answers covering backend engineering, frontend development, AI pipelines, graph databases, security, and systems design inside Aegis OS.

---

## 1. Backend & System Architecture (Questions 1 - 40)

### Q1: Why is Go preferred for writing high-performance API Gateways?
Go compiles directly to machine code, starts up instantly, and uses lightweight goroutines (which take only 2KB of memory compared to a Java thread's 1MB) to handle concurrent connections efficiently.

### Q2: What is the purpose of Gin's context (`c *gin.Context`) in HTTP handler logic?
It manages request parameters, query values, headers, handles serialization, and propagates cancel signals through internal calls.

### Q3: How do you design a token-bucket rate limiter in Redis?
By using a Redis script to fetch the current bucket token count and timestamp, compare against limits, update parameters, and save the state in a single, atomic operation.

### Q4: Explain the differences between gRPC and REST APIs.
gRPC uses HTTP/2 multiplexing and Protocol Buffers to achieve faster transmission speeds and smaller payload sizes compared to JSON-based REST APIs.

### Q5: What is the purpose of Protobuf definition files (`.proto`)?
They define service interfaces and request/response message schemas, which compile into typed code across multiple programming languages.

### Q6: How does Go's garbage collector minimize latency spikes?
It uses a concurrent, tri-color mark-and-sweep algorithm that runs in the background alongside program execution to keep pause times under 1 millisecond.

### Q7: Why is it important to propagate Go contexts (`context.Context`) to database queries?
It allows database queries to be automatically cancelled if the client disconnects, preventing wasted database resource usage.

### Q8: What is a Saga orchestrator pattern in microservices design?
A pattern that coordinates transaction steps across multiple services using compensation actions to roll back changes if a step fails.

### Q9: Explain how Apache Kafka achieves high write throughput.
By writing messages to sequential append-only disk files and leveraging OS page caches, which bypasses random disk access bottlenecks.

### Q10: What is consumer group rebalancing in Kafka?
The process of redistributing partition assignments among consumers in a group when a consumer joins or leaves.

### Q11: How do you guarantee exactly-once message processing in Kafka?
By combining idempotent producers, transaction coordinators, and unique tracking IDs in consumer databases.

### Q12: Why write Case Manager database controllers in Go instead of Python?
Go provides faster database driver connections, better support for parallel connection pools, and lower memory footprint under heavy API traffic.

### Q13: What is the purpose of structural database migrations?
They record schema changes in numbered files, allowing databases to be updated or rolled back consistently across deployments.

### Q14: How does TimescaleDB optimize PostgreSQL performance for time-series data?
It automatically partitions tables into temporal chunks (hyper-tables) to keep write and read indexes small enough to fit in memory.

### Q15: What is a WORM (Write Once Read Many) policy in storage architecture?
A security configuration that locks uploaded files to prevent them from being modified or deleted, which is crucial for maintaining legal evidence integrity.

### Q16: How do you secure data stored in object storage?
By encrypting files using AES-256 before upload and accessing them via short-lived signed URLs.

### Q17: What is the purpose of Zap logger in production?
It provides fast, structured JSON logging, making it easy for search tools like Elasticsearch to index and query logs.

### Q18: What is distributed tracing?
The process of tracking a request as it travels across different services, database queries, and message brokers in a microservices system.

### Q19: How do you implement distributed tracing?
By injecting a trace ID header (e.g. `traceparent`) at the API Gateway and propagating it through all internal calls.

### Q20: What is a service discovery registry?
A dynamic database that keeps track of the network locations of all active service instances in a microservices deployment.

### Q21: Why use health probes in production container environments?
To allow container managers (like Kubernetes) to automatically restart crashed service instances or stop routing traffic to unhealthy nodes.

### Q22: What is the difference between structured and unstructured logging?
Structured logging formats logs as JSON for easy machine parsing, while unstructured logging writes logs as free text, which is harder to analyze.

### Q23: How do you prevent goroutine leaks in Go?
By ensuring every goroutine has a clear exit condition, such as using timeouts or context cancellations.

### Q24: What is the difference between buffered and unbuffered channels in Go?
Unbuffered channels block the sender until the receiver reads the message, while buffered channels allow senders to write messages without blocking until the buffer is full.

### Q25: Why is Go's static compilation useful for deployments?
It packages all code and dependencies into a single binary, allowing services to run in minimal scratch containers without external library dependencies.

### Q26: How do you handle database connection pooling in Go?
By configuring max open connections, max idle connections, and connection lifetimes in the SQL driver database client.

### Q27: What is the difference between concurrency and parallelism?
Concurrency is about managing multiple tasks at the same time (structuring a program), while parallelism is about executing multiple tasks simultaneously (running on multiple CPU cores).

### Q28: How do you handle Go errors in a professional codebase?
By wrapping errors with context using `%w` and handling them at the entry boundary instead of silently ignoring them.

### Q29: What is the role of a middleware in Gin?
To intercept requests before they reach the handler to perform checks like authentication, logging, or header injection.

### Q30: How do you design clean API responses?
By using structured envelopes containing standard fields for data, error details, and execution timestamps.

### Q31: What is a circuit breaker in system design?
A pattern that automatically blocks requests to a failing downstream service, preventing resource exhaustion and cascade failures.

### Q32: How do you test internal gRPC service methods?
By using mock gRPC clients to simulate service calls without running the full network stack.

### Q33: Why avoid global variables in Go package code?
Global variables create race conditions, make code harder to test, and lead to hidden state dependencies.

### Q34: What is the difference between a mutex and a channel in Go?
Mutexes synchronize access to shared memory, while channels share memory by communicating.

### Q35: How does the Go Notification service broadcast messages via WebSockets?
It upgrades incoming HTTP requests, saves the connection objects in a thread-safe map, and iterates through the connections to push updates.

### Q36: Why do we use UUIDs instead of auto-incrementing integers for case IDs?
UUIDs prevent ID guessing attacks and can be generated offline without checking the database first.

### Q37: How do you handle configuration variables in Go?
By loading variables from environment files using libraries like Viper on startup.

### Q38: What is the purpose of correlation IDs?
A correlation ID is a unique key attached to a request that links all related log entries across multiple services.

### Q39: How do you implement database transaction rollbacks in Go?
By running queries within a transaction block (`tx := db.Begin()`) and calling `tx.Rollback()` if any step fails.

### Q40: What is the difference between a REST API and a Webhook?
REST APIs are pull-based (the client requests data), while Webhooks are push-based (the server sends data to the client when an event occurs).

---

## 2. Frontend & Next.js 15 (Questions 41 - 80)

### Q41: Explain hydration in Next.js.
The process where the browser downloads the page HTML, loads the React JavaScript bundle, and attaches event listeners to make the static HTML interactive.

### Q42: What is the difference between Server and Client Components in React 19?
Server Components render on the server and send lightweight HTML to the client to reduce bundle sizes, while Client Components render and run interactive logic in the browser.

### Q43: How does Next.js App Router handle nested layouts?
By wrapping child page files in parent layout components, allowing state to be preserved across page navigations.

### Q44: What is dynamic rendering in Next.js?
Rendering pages on the server for each request, which is ideal for pages that display real-time data like user dashboards.

### Q45: How do you secure page routes in a Next.js application?
By using Next.js Middleware to intercept incoming requests and verify the presence of active session cookies or JWT tokens.

### Q46: What is React Query's cache time vs stale time?
Stale time is the duration before data is considered outdated, while cache time is the duration before unused data is deleted from memory.

### Q47: Why use React Query instead of standard useEffect calls?
React Query provides built-in support for caching, background refetching, pagination states, and automatic request deduplication.

### Q48: How does Zustand manage global state without React Context?
Zustand uses an external store closure and publishes updates directly to subscribed components, avoiding unnecessary page renders.

### Q49: Why prefer Zustand over Redux for lightweight dashboards?
Zustand requires much less boilerplate code, has a smaller bundle size, and does not require wrapping the app in context providers.

### Q50: How do you implement Axios request interceptors to append authorization headers?
By using `axios.interceptors.request.use` to read the token from storage and append it as a `Bearer` token to the request headers.

### Q51: Explain the purpose of code splitting in Next.js.
It breaks the JavaScript bundle into smaller chunks that are loaded on demand, reducing initial page load times.

### Q52: What is lazy loading?
A optimization technique where components (like heavy chart blocks) are only loaded when they enter the user's viewport.

### Q53: How does Framer Motion handle micro-animations?
By utilizing CSS GPU accelerators to animate elements using declared property transitions on mount and hover.

### Q54: What is responsive web design?
An approach to web development that uses CSS media queries and flex grids to automatically adapt page layouts to different screen sizes.

### Q55: How does Tailwind CSS optimize production build sizes?
By scanning source files and purging unused utility classes from the final CSS file, reducing its size to under 10KB.

### Q56: Why use Cytoscape.js for rendering graph networks instead of standard SVG?
Cytoscape.js uses HTML5 Canvas rendering, which can handle thousands of nodes and edges much faster than standard DOM SVG nodes.

### Q57: How do you manage WebSocket connection reconnects in a React component?
By writing retry logic inside a `useEffect` hook that attempts to reconnect with an exponential backoff delay if the connection drops.

### Q58: What is cross-site scripting (XSS)?
An attack where malicious JavaScript is injected into a website and executed in a victim's browser.

### Q59: How do you protect React applications against XSS?
React automatically escapes values rendered in JSX, and developers should avoid using unsafe APIs like `dangerouslySetInnerHTML` with unverified input.

### Q60: Explain cross-origin resource sharing (CORS).
A browser security mechanism that restricts web pages from making requests to a different domain than the one that served the page.

### Q61: How do you solve CORS issues in Next.js?
By configuring CORS headers (like `Access-Control-Allow-Origin`) on the backend API gateway.

### Q62: What is the difference between LocalStorage and SessionStorage?
LocalStorage data persists even after the browser is closed, while SessionStorage data is deleted when the page tab is closed.

### Q63: Why use Shadcn UI?
Shadcn UI provides clean, accessible, and unstyled components that developers copy directly into their project, giving them complete design control.

### Q64: How does Next.js handle API route forwarding?
It acts as a reverse proxy, forwarding requests to backend microservices to hide target API endpoints from the client.

### Q65: What is hydration mismatch?
An error that occurs when the HTML generated on the server does not match the initial HTML rendered in the browser.

### Q66: How do you debug hydration mismatch errors?
By verifying that server-rendered HTML does not depend on client-side state (like `window` variables or dates rendered in the user's timezone).

### Q67: What is the purpose of React's `Suspense` component?
It allows developers to show a fallback loading component while a component is fetching data or loading code.

### Q68: How do you implement infinite scroll in React?
By tracking scroll positions using Intersection Observer APIs and triggering React Query page fetches when the user reaches the bottom of the page.

### Q69: Explain the use of semantic HTML tags.
Tags like `<header>`, `<main>`, and `<footer>` provide structural meaning to search engines and screen readers, improving SEO and accessibility.

### Q70: What is the purpose of the `next/image` component?
It automatically optimizes, resizes, and lazy-loads images in modern formats like WebP to improve page performance.

### Q71: What is the difference between client-side and server-side routing?
Client-side routing updates the page content in the browser without reloading the page, while server-side routing fetches a new page from the server.

### Q72: How does Next.js prefetch linked pages?
It automatically prefeatures code for pages linked via the `<Link>` component when they enter the user's viewport, making page transitions feel instant.

### Q73: Why use TypeScript for web development?
TypeScript adds static typing to JavaScript, helping developers catch type mismatches and syntax errors before the code runs.

### Q74: What is a React portal?
A feature that allows rendering a component (like a modal dialog) outside its parent DOM hierarchy.

### Q75: How do you optimize web app performance?
By minimizing bundle sizes, lazy-loading heavy components, caching API requests, and using modern image formats.

### Q76: What is a custom hook in React?
A reusable JavaScript function that encapsulates state and side-effect logic (e.g. `useAuth` or `useDebounce`).

### Q77: How do you handle forms in React?
By using libraries like React Hook Form with validation schemas like Zod to manage input states and handle submission errors.

### Q78: Explain the difference between debouncing and throttling.
Debouncing delays executing a function until a certain amount of time has passed since the last call, while throttling limits the function to running at most once every interval.

### Q79: Why use debouncing for search inputs?
To prevent making API requests on every single keystroke, reducing server load.

### Q80: How does the Admin dashboard monitor service telemetry?
It polls the `/api/v1/metrics` gateway endpoint and renders the stats using Recharts charts.

---

## 3. Artificial Intelligence & Machine Learning (Questions 81 - 120)

### Q81: What is Mel-Frequency Cepstral Coefficients (MFCC)?
Feature representations that model the power spectrum of a sound signal, capturing the voice characteristics needed for speaker identification.

### Q82: How does an audio spectrogram model detect synthetic voice clones?
It analyzes spectrograms for anomalies like missing high-frequency details, artificial phase alignments, and visual texturing patterns.

### Q83: Why combine CNNs and GRUs for voice cloning detection?
The CNN layers extract spatial features from the spectrogram images, while the GRU layers check temporal frequency patterns over time.

### Q84: What is MTCNN (Multi-task Cascaded Convolutional Networks)?
A deep learning framework used to detect faces and locate facial landmarks (eyes, nose, mouth) in image frames.

### Q85: How does a deepfake model identify face swap artifacts?
By analyzing face boundaries for mismatches in lighting, resolution differences, and visual artifacts along the blending seams.

### Q86: Why use LSTMs for deepfake video detection?
LSTMs check temporal changes across frames, helping spot anomalies like unnatural eye blink rates or head movement inconsistencies.

### Q87: Explain how DBNet handles text detection.
DBNet uses a Differentiable Binarization process to dynamically adjust threshold values, allowing it to locate text boundaries in real-time.

### Q88: What is a transformer model?
A deep learning architecture that uses self-attention mechanisms to process inputs in parallel and capture long-range contextual relationships.

### Q89: How does LayoutLM model document layouts?
It combines text content embeddings, 2D visual position embeddings, and image feature maps to analyze structured documents.

### Q90: Why use pre-trained embedding encoders?
To leverage models trained on massive datasets, allowing us to generate high-quality text representations without training models from scratch.

### Q91: What is a vector database?
A database optimized for storing, indexing, and searching high-dimensional vector representations.

### Q92: What is the difference between Cosine Similarity and L2 (Euclidean) Distance?
Cosine similarity measures the angle difference between vectors, while L2 distance measures the straight-line distance between vector endpoints.

### Q93: Why use Cosine Similarity for document template matching?
It focuses on document layout structure and text similarity, even if the documents differ in length or resolution.

### Q94: How does LangGraph coordinate multi-agent consensus?
By defining agents as nodes and execution paths as edges in a stateful, cyclic graph, allowing agents to share data and coordinate decisions.

### Q95: What is a LangGraph state schema?
A shared data structure containing all variables (e.g. risk indicators, evidence files, agent approvals) that agents update during a run.

### Q100: How do you build self-correcting agent teams?
By writing validator agents that review agent outputs and send them back to the creator agent for correction if checks fail.

### Q101: What is a threshold risk boundary?
A pre-set risk score limit. If a case score exceeds this limit, the system automatically triggers protective actions like bank holds.

### Q102: How does OCR verify court order seals?
It extracts the seal image, calculates its visual embedding, and compares it to genuine seal templates in the database.

### Q103: What is PyTorch?
An open-source deep learning framework used to build, train, and run neural network models.

### Q104: Why run deep learning models on GPUs?
GPUs are designed to perform thousands of mathematical calculations in parallel, making them much faster at running neural networks than CPUs.

### Q105: What is ONNX runtime?
An optimization engine that allows deep learning models to run faster across different hardware platforms (CPU, GPU, Edge).

### Q106: How do you prevent prompt injection attacks in agent systems?
By sanitizing user inputs and using strict, structured output parsers to validate agent responses.

### Q107: What is structured output validation?
Forcing LLMs to return responses in strict JSON formats that match a defined schema.

### Q108: What is an embedding vector?
A sequence of numbers generated by a model that represents the semantic meaning of an input text or image.

### Q109: Why does Qdrant partition collections?
To speed up searches by only querying vector sub-groups that match specific metadata filters.

### Q110: How do you handle long documents in LayoutLM?
By splitting the document into overlapping pages, analyzing each page separately, and combining the results.

### Q111: What is a training dataset?
A collection of labeled examples used to train machine learning models to identify patterns.

### Q112: What is overfitting in machine learning?
A problem where a model performs well on its training data but struggles to generalize to new, unseen data.

### Q113: How do you prevent overfitting?
By using regularization techniques, dropout layers, and validating the model against separate testing datasets.

### Q114: What is a confusion matrix?
A table used to evaluate model classification accuracy by comparing predicted labels to actual labels (showing true positives, false positives, etc.).

### Q115: What is F1-score?
A metric that combines precision and recall into a single score, providing a balanced measure of model accuracy.

### Q116: Why is precision critical in fraud detection?
To minimize false positives, preventing the system from freezing legitimate bank accounts.

### Q117: Why is recall critical in fraud detection?
To maximize true positives, ensuring the system catches as many actual scam transactions as possible.

### Q118: How does the AI service analyze currency?
It runs CNN classifiers trained on genuine banknote patterns to identify counterfeit print details and watermark anomalies.

### Q119: What is LayoutLM-v3's spatial coordinate system?
A system that uses bounding box coordinates `[x0, y0, x1, y1]` to track the visual position of text blocks on a page.

### Q120: How does the system handle multi-modal inputs?
By running separate audio and document pipelines in parallel and combining their risk scores.

---

## 4. Graph Databases & Neo4j (Questions 121 - 160)

### Q121: What is a graph database?
A database that uses nodes to represent entities and edges to represent relationships, optimizing queries that traverse connected data.

### Q122: Why use Neo4j instead of PostgreSQL for tracking transactions?
Neo4j can traverse deep transaction chains in milliseconds, while relational databases require slow, complex JOIN queries.

### Q123: What is the cypher syntax to create a relationship?
`MATCH (a:BankAccount {id: 1}), (b:BankAccount {id: 2}) CREATE (a)-[:TRANSFERRED {amount: 100}]->(b)`

### Q124: How do you trace transaction paths in Cypher?
`MATCH p=(src:BankAccount)-[:TRANSFERRED*..5]->(dst:BankAccount) RETURN p`

### Q125: What is a B-Tree index in Neo4j?
An index structure that enables fast node lookup based on specific property values, speeding up query start times.

### Q126: How does the Louvain algorithm detect communities?
It groups nodes into clusters by maximizing modularity, which measures the density of connections within communities compared to connections between them.

### Q127: Why project graphs in memory in GDS?
To run complex graph algorithms on large datasets without writing intermediate results back to disk, speeding up execution.

### Q128: What is a graph schema projection?
Selecting a specific subset of nodes and relationships to load into memory for algorithm analysis.

### Q129: What is the shortest-path algorithm?
An algorithm that calculates the path with the fewest connections (hops) between two nodes in a graph.

### Q130: Why is shortest-path analysis critical for flagging scams?
It instantly reveals if a transaction is routing funds to an account linked to a known fraud ring.

### Q131: How do you handle transaction volumes in Neo4j?
By setting up partition keys and database clusters to distribute graph storage and query workloads.

### Q132: What is risk propagation in a transaction graph?
A method where the risk score of a flagged node is added to adjacent nodes down the transaction path, decreasing with each hop.

### Q133: Why do we use Bolt protocols?
Bolt is Neo4j's binary protocol, designed for fast, serialized database query execution.

### Q134: How do you update Neo4j nodes from Kafka events?
The Graph Syncer service reads transaction messages from Kafka and runs matching Cypher write queries in Neo4j.

### Q135: What is a graph ontology?
A formal description of node labels, relationship types, and properties that defines the database structure.

### Q136: How do you prevent circular transaction loops from hanging queries?
By setting max hop depth limits (e.g. `*..5`) on all Cypher path queries.

### Q137: What is the difference between PageRank and Louvain?
PageRank measures node importance based on incoming connections, while Louvain groups nodes into communities based on connection density.

### Q138: How do you secure Neo4j graph nodes?
By restricting access using user roles and encrypting all Bolt protocol connections.

### Q139: Why does the system run Louvain community writes asynchronously?
Louvain is a resource-intensive algorithm, so it runs in the background to avoid blocking write pipelines.

### Q140: How does Cytoscape render graph data?
It fetches node and relationship JSON arrays from the backend and renders them as an interactive map using HTML5 Canvas.

---

## 5. Security, Operations & Deployments (Questions 161 - 200)

### Q161: What is OAuth 2.0?
An authorization standard that allows applications to access user data without sharing password credentials.

### Q162: What is the difference between authentication and authorization?
Authentication verifies *who* you are, while authorization determines *what* you are allowed to do.

### Q163: How does Keycloak enforce RBAC?
Keycloak assigns roles (e.g., `investigator`, `bank_officer`) to users, and the gateway checks these role claims in the JWT token.

### Q164: Explain how JWT tokens are structured.
They consist of three base64url-encoded parts separated by dots: a Header (algorithm info), a Payload (user claims), and a Signature (verifies integrity).

### Q165: What is a JWKS endpoint?
A public endpoint where Keycloak publishes its public cryptographic keys, allowing microservices to verify JWT signatures.

### Q166: Why use short-lived JWT access tokens?
To limit the window of opportunity for an attacker if a token is stolen.

### Q167: How does Keycloak handle MFA?
It requires users to enter a one-time password (OTP) generated by an authenticator app along with their password during login.

### Q168: How do you prevent Cross-Site Request Forgery (CSRF) in Next.js?
By using custom request headers, strict CORS rules, and secure, HTTP-only session cookies.

### Q169: What is mTLS (mutual TLS)?
A security protocol where both the client and server present certificates to verify each other's identity before establishing a connection.

### Q170: Why deploy mTLS on internal gRPC lanes?
To prevent attackers from intercepting or spoofing messages between microservices on the internal network.

### Q171: How do you protect PostgreSQL databases?
By encrypting data at rest, enforcing strong passwords, and restricting access to the internal network.

### Q172: What is a Docker container?
A lightweight, isolated package that contains an application and all the files needed to run it.

### Q173: Why use multi-stage Docker builds?
To build the application in one stage and copy only the compiled binary to a minimal final image, reducing size and security risks.

### Q174: What is Jaeger's role in tracing?
It collects and visualizes traces from microservices, helping developers debug performance issues across the system.

### Q175: How does Prometheus collect system metrics?
It scrapes metrics from registered endpoints at regular intervals and stores them as time-series data.

### Q176: What is a dashboard alert rule?
A configuration in Prometheus that triggers notifications (like Slack alerts) if a metric crosses a limit (e.g. error rate > 5%).

### Q177: How do you scale stateless microservices?
By running multiple instances of the service behind a load balancer to share the traffic load.

### Q178: What is rolling deployment?
A deployment strategy that updates service instances one by one, ensuring the application remains online during the update.

### Q179: How do you backup Neo4j graph databases?
By running `neo4j-admin database backup` to export a consistent snapshot of the graph data to backup storage.

### Q180: What is a correlation ID propagation?
Ensuring that a request's Correlation ID is passed along in all downstream API calls, gRPC requests, and Kafka events.

### Q181: How do you verify database backups?
By periodically restoring backup files to a separate test environment and running validation checks.

### Q182: Explain rate limiting using the Leaky Bucket algorithm.
An algorithm that processes requests at a constant, steady rate, smoothing out traffic spikes but queuing or dropping excess requests.

### Q183: What is the difference between horizontal and vertical scaling?
Horizontal scaling means adding more machines or container instances, while vertical scaling means upgrading the CPU or memory of an existing machine.

### Q184: Why prefer Horizontal Scaling for microservices?
It is more cost-effective, avoids single points of failure, and allows scaling services independently.

### Q185: How do you prevent database deadlocks?
By ensuring all concurrent transactions acquire locks on resources in the exact same order.

### Q186: What is connection pooling in Redis?
Reusing a set of active connections to Redis instead of opening and closing a new connection for every request, reducing latency.

### Q187: How do you configure Redis for high availability?
By setting up Redis Sentinel or Redis Cluster configurations to automate failover if the master node goes offline.

### Q188: Explain the difference between encryption at rest and encryption in transit.
Encryption at rest protects data saved on disk, while encryption in transit protects data as it travels across the network.

### Q189: What is OpenID Connect (OIDC)?
An identity layer built on top of the OAuth 2.0 framework that allows clients to verify the identity of end-users.

### Q190: Why use OIDC in Aegis OS?
To allow Keycloak to securely pass user profile details to frontends after login.

### Q191: How does Prometheus collect metrics from Go apps?
By registering custom metrics counters with the Prometheus client library and exposing them on a `/metrics` route.

### Q192: What is the purpose of Logrotate?
A system utility that automatically rotates, compresses, and deletes old log files to prevent disk space exhaustion.

### Q193: Why use alpine/scratch images in Docker?
To minimize container size, reduce startup times, and decrease the attack surface by removing unused system libraries.

### Q194: How do you implement load balancing?
By using a reverse proxy (like Nginx) or a cloud load balancer to distribute requests across service instances.

### Q195: What is active failover?
An operational strategy that automatically switches traffic to a standby backup service if the primary service goes offline.

### Q196: How do you secure WebSockets?
By using the secure WebSocket protocol (`wss://`) and validating JWT tokens during the initial connection handshake.

### Q197: Why use pre-signed S3 URLs?
To allow clients to securely download or upload files to object storage directly without exposing raw storage credentials.

### Q198: What is a database index?
A search-optimized data structure that allows databases to find matching records without scanning every row in a table.

### Q199: When should you NOT index a database column?
On columns that are rarely queried or have low cardinality (few unique values), as indexes slow down database write speeds.

### Q200: How does Aegis OS ensure production reliability?
By combining microservice boundaries, distributed tracing, automated database failover, and end-to-end unit and integration testing.
