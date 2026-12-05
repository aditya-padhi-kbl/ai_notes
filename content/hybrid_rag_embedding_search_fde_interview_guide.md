# Hybrid RAG & Embedding Search: FDE Interview Guide

Let's walk through the core pieces of **Hybrid RAG** in plain terms, see how they work together on a real support ticket, and explore the production architecture, indexing, evaluation, and trade-offs expected in a Forward Deployed Engineer (FDE) interview.

---

## 1. Dense Embeddings & Cosine Distance (Meaning Search)

An embedding model reads a chunk of text—say a return policy rule—and converts it into a list of numbers (a vector), such as $1536$ or $768$ floats. Each dimension captures subtle semantic patterns learned during training.

* **Why it helps:** If a customer writes *"the package came smashed"* and your policy says *"damaged in transit"*, exact words do not overlap, yet both vectors point in nearly the same direction in vector space.
* **Cosine distance:** `pgvector` compares the angle between two vectors using the `<=>` operator. Smaller distance means more similar meaning; larger distance means less similar meaning.
* **Where it falls short:** Embeddings can blur exact specifics—like $14\text{ days}$ vs. $30\text{ days}$, VIP vs. standard, or an exact policy code like `POL-DAMAGE-02`.

---

## 2. Lexical Full-Text Search with `tsvector` (Exact-Term Search)

Lexical search works like a classic book index: it matches actual words rather than abstract meaning.

* **How PostgreSQL prepares text:** `to_tsvector('english', ...)` breaks text into tokens, drops common filler words (*the*, *is*, *a*), and stems words to a root form (so *damaged*, *damages*, and *damaging* all normalize to `damag`).
* **Why GIN index matters:** A GIN (Generalized Inverted Index) on the `tsvector` column lets PostgreSQL jump straight to policy chunks containing those normalized terms without scanning every row.
* **Where it falls short:** If a customer says *"my blender arrived in pieces"* and your policy only says *"broken item upon delivery"*, pure keyword matching can miss it because the words differ.

---

## 3. Reciprocal Rank Fusion — RRF (Combining Both Signals)

Now you have two ranked lists for the same ticket:
* **List A (Vector search):** Ranked #1 to #10 by semantic similarity.
* **List B (Lexical search):** Ranked #1 to #10 by keyword match.

You cannot simply add cosine similarity to a text-rank score because they use completely different scales and distributions. Instead, **RRF** looks only at **rank position** ($1\text{st}, 2\text{nd}, 3\text{rd}, \dots$):

$$RRF(d) = \sum_{r \in R} \frac{1}{k + \text{rank}_{r}(d)}$$

* **$\text{rank}_{r}(d)$:** The position ($1, 2, 3, \dots$) of policy chunk $d$ in ranking list $r$.
* **$k$ (commonly $60$):** A smoothing constant that prevents a single #1 rank from completely dominating everything else and keeps rank differences balanced.

### Concrete Example ($k = 60$)

Suppose chunk **POL-04** (damaged-item return rule) ranks **#1** in vector search and **#2** in lexical search:

$$RRF(\text{POL-04}) = \frac{1}{60+1} + \frac{1}{60+2} = \frac{1}{61} + \frac{1}{62} \approx 0.01639 + 0.01613 = 0.03252$$

Meanwhile, chunk **POL-09** (general shipping FAQ) ranks **#1** in lexical search only because the word *delivery* appeared once, and **#15** in vector search:

$$RRF(\text{POL-09}) = \frac{1}{60+1} + \frac{1}{60+15} = \frac{1}{61} + \frac{1}{75} \approx 0.01639 + 0.01333 = 0.02972$$

**POL-04** wins because it is strongly supported by **both** semantic meaning and keyword relevance.

### How This Plays Out in Your Copilot

When a ticket mentions a 14-day return window for a crushed box:
1. **Vector search** surfaces chunks about damaged items.
2. **Lexical search** nails exact phrases like `14 days` or policy IDs.
3. **RRF** merges both rankings into one clean top-4 list so downstream agents get the right rule without drowning in irrelevant policy text.

---

## 4. Vector Indexing & Approximate Nearest Neighbor (ANN) Search (HNSW vs. IVFFlat)

In production search systems, finding the exact nearest neighbor via brute-force flat search requires computing cosine distance against every single vector in the database (an $O(N)$ sequential scan). While acceptable for a few thousand chunks, it grinds query latency to a halt at enterprise scale (millions of chunks). **Approximate Nearest Neighbor (ANN)** indexes solve this by sacrificing $1\text{--}3\%$ recall in exchange for sub-linear (logarithmic) lookup speeds.

* **HNSW (Hierarchical Navigable Small World):** Constructs a multi-layer graph where upper layers have long-range highway connections and bottom layers contain dense local clusters. Offers ultra-fast query times and superior recall (often $>98\%$). However, it consumes significantly more RAM to maintain graph edge tables and has slower index build speeds.
  * *Key tuning parameters:* `m` (max connections per node, typically $16\text{--}64$), `ef_construction` (search depth during build, e.g. $64\text{--}128$), and `ef_search` (query-time candidate queue size, balancing recall vs. latency).
* **IVFFlat (Inverted File with Flat compression):** Partitions vector space into Voronoi cells using k-means clustering. At build time, it assigns vectors to centroid lists. It requires markedly less memory than HNSW and builds indexes faster, but exhibits lower recall under tight latency budgets.
  * *Key tuning knobs:* `lists` (cluster count, rule of thumb: $\text{lists} \approx \sqrt{N}$ or up to $N / 1000$) and `probes` (number of nearest centroids checked at query time).
* **`pgvector` Nuances & Pre-filtering Pitfalls:**
  * In PostgreSQL, standard vector indexes hit a $2,000$-dimension cap for HNSW. Higher-dimensional models (or memory-constrained systems) require `halfvec` (`fp16`) or scalar/binary quantization.
  * When enterprise queries execute metadata pre-filtering (e.g., `WHERE tenant_id = 'acme'`), standard ANN graph traversal prematurely exhausts its search budget inside filtered-out nodes, returning fewer than $K$ results or degraded recall. In modern `pgvector` ($0.8+$), enabling iterative index scans (`SET hnsw.iterative_scan = relaxed_order`) ensures the index continues traversing until $K$ valid tenant rows are collected.

---

## 5. Stage 2 Retrieval: Cross-Encoder Reranking

Dense retrieval in Stage 1 uses a **Bi-Encoder** architecture where the user query and document chunks are embedded completely independently into static vectors. This independence is essential for offline vector pre-computation and sub-$10\text{ ms}$ similarity searches, but it completely discards token-level cross-attention between query terms and document context.

* **Joint Cross-Attention Scoring:** A **Cross-Encoder** (such as Cohere Rerank, BGE-Reranker-Large, or FlashRank) feeds the combined pair `[CLS] Query [SEP] Chunk [SEP]` through full self-attention transformer layers. Every query token directly attends to every chunk token, accurately capturing nuanced negation, contextual relevance, and specific entities.
* **Two-Stage Pipeline:** Stage 1 (Hybrid Vector + Lexical RRF) retrieves a high-recall candidate pool (e.g., top-$30$ to top-$50$ chunks). Stage 2 runs cross-encoder scoring only across those candidate chunks, reordering them to extract the true top-$3$ to top-$5$ highest-confidence chunks for LLM context injection.
* **Latency vs. Quality Budget:** Cross-encoders introduce an additional $50\text{--}150\text{ ms}$ of inference latency for $25\text{--}40$ chunks. However, this dramatically suppresses hallucinations and solves the *"lost in the middle"* phenomenon by delivering dense, ultra-relevant context to the prompt window.

---

## 6. Chunking, Metadata Filtering & Query Transformations

Effective search architecture depends heavily on how documents are ingested and how user queries are pre-processed prior to index execution.

* **Chunking Strategies:** While naive fixed-size chunking (e.g., $500$ tokens with $50$-token overlap) risks severing context, recursive chunking splits along markdown headers, paragraphs, and sentence boundaries. For high-precision policy search, **Parent-Child (Small-to-Big) retrieval** indexes granular $100$-token child chunks for crisp vector matching, but resolves back to the $800$-token parent document section when passing context to the LLM.
* **Metadata Filtering & RBAC:** Enterprise FDE deployments enforce strict zero-trust isolation. Chunks are decorated with structured attributes such as `tenant_id`, `user_role`, `effective_date`, and `status = 'active'`. Hard pre-filtering prevents cross-tenant data leaks and eliminates expired policy compliance hazards.
* **Query Rewriting & Expansion:** Raw conversational user inputs often contain ambiguous pronouns or vocabulary gaps. FDEs employ:
  * **HyDE (Hypothetical Document Embeddings):** Generating a hypothetical policy excerpt to search vector space.
  * **Multi-Query Expansion:** Generating $3$ semantic variants to broaden coverage.
  * **Coreference Resolution:** Rewriting conversational follow-ups using chat history (e.g., resolving *"Does it cover that too?"* to *"Does accidental damage policy cover dropped glassware?"*).

---

## 7. Evaluation Metrics: Measuring Retrieval vs. Generation

A fundamental principle in production RAG systems is cleanly decoupling retriever performance from generator performance. If retrieval yields poor context, prompt tuning cannot prevent omission or hallucination.

### Retriever Metrics (Evaluated offline on golden question–chunk pairs)
* **Recall@K:** Proportion of ground-truth relevant chunks present in the retrieved top-$K$ results.
* **MRR (Mean Reciprocal Rank):** Evaluates the position of the first relevant chunk via $\frac{1}{\text{rank}}$. Penalizes systems that bury relevant context deep in the list.
* **NDCG@K (Normalized Discounted Cumulative Gain):** Evaluates graded relevance, heavily weighting items placed near the very top of the ranking.

### Generation Metrics — The RAG Triad (Evaluated via LLM-as-a-judge frameworks)
* **Context Precision:** Signal-to-noise ratio in the retrieved chunks fed into the prompt.
* **Faithfulness / Groundedness:** Verifies every claim in the generated response is directly substantiated by the retrieved context (detects hallucinations).
* **Answer Relevance:** Checks whether the answer directly addresses the original customer question without extraneous rambling.

---

## 8. FDE Production Trade-Offs & Interview Cheat Sheet

Practical operational scenarios frequently encountered in customer-facing engineering deployments:

| Production Failure Mode | Root Cause Analysis | FDE Architectural Remedy |
| :--- | :--- | :--- |
| **High false-positive keyword matches on generic terms** | Lexical search dominates RRF because high-frequency common terms appear across many chunks. | Increase RRF smoothing constant $k$ (e.g., $60 \rightarrow 100$), add domain stop words, or swap plain `tsvector` match for density-aware `ts_rank_cd`. |
| **Filtered query returns $0$ or $< K$ results** | Standard ANN pre-filtering halts graph traversal early when candidate nodes fail the tenant/role filter. | Enable `hnsw.iterative_scan = relaxed_order` in `pgvector` $0.8+$, boost `ef_search`, or partition indexes by tenant. |
| **Exact SKU, error code, or policy ID misses** | English language stemming corrupts alphanumeric codes; embeddings blur specific digits. | Build a parallel `to_tsvector('simple', ...)` column without stemming for exact codes, or integrate BM25. |
| **Embedding model upgrade needed** | Vectors from distinct models cannot be compared; full re-indexing causes service disruption. | Deploy zero-downtime dual-write with a shadow vector column, backfill asynchronously, and switch traffic cleanly. |
| **P99 Latency budget exceeded ($> 500\text{ ms}$)** | Heavy cross-encoder over $50+$ candidates and `fp32` high-dimensional vector distance calculations. | Cache recurring query embeddings, reduce reranker candidates from $50$ to $20$, and leverage `halfvec` (`fp16`) or scalar quantization. |