# Q, K, and V in LLMs --- FDE Perspective

## 1. What are Q, K, and V?

QKV stands for **Query, Key, and Value**. They are used by the
Transformer attention mechanism to help the model determine which parts
of the available context are relevant to each token position.

A simple analogy is searching a company knowledge base:

  Attention concept   Search analogy
  ------------------- -------------------------------------------
  **Query (Q)**       What you are looking for
  **Key (K)**         Information used to match the search
  **Value (V)**       The actual content contributed by a match

-   **Query:** What information is this token position looking for?
-   **Key:** What information does this token position offer for
    matching?
-   **Value:** What information can this token position contribute?

This is an intuition aid: Q, K, and V are learned vector
representations, not literal questions or database fields.

## 2. How does it work?

``` mermaid
flowchart TD
    A["Input token representations"] --> B["Create Query, Key and Value vectors"]
    B --> C["Compare Queries with Keys"]
    C --> D["Calculate attention scores"]
    D --> E["Convert scores into attention weights"]
    E --> F["Combine Value vectors using the weights"]
    F --> G["Updated contextual representations"]
```

In simple terms:

1.  The model creates Q, K, and V vectors from token representations.
2.  It compares Queries with Keys to calculate attention scores.
3.  The scores are converted into attention weights.
4.  The weights determine how much each Value contributes.
5.  The resulting representations continue through the Transformer.

## 3. Practical example

Consider the sentence:

> I ate an apple in an Apple store.

The model encounters two occurrences of "apple." Their meaning depends
on context:

-   "ate an apple" suggests the fruit.
-   "Apple store" suggests the company or brand.

Attention helps the model combine information from surrounding token
positions to build context-dependent representations. In a decoder-only
model, each position can attend only to itself and earlier positions,
not future tokens.

## 4. Why does this matter in real-world AI applications?

Imagine an enterprise AI assistant responding to:

> What is our refund policy for international customers?

The model processes the input and builds contextual representations.
Attention helps it relate terms such as "refund," "policy," and
"international customers" as it processes the sequence.

QKV is one of the mechanisms that helps an LLM use context when
generating a response. It is not the same as searching an external
knowledge base or retrieving documents in a RAG pipeline.

## 5. What is KV cache?

In autoregressive generation, an LLM produces output one token at a
time. Previously computed Key and Value tensors can be retained and
reused instead of recomputing them for all earlier tokens.

This is called **KV caching**.

``` mermaid
flowchart TD
    A["Process prompt tokens"] --> B["Compute Keys and Values"]
    B --> C["Store Keys and Values in cache"]
    C --> D["Generate next token"]
    D --> E{"Need another token?"}
    E -- "Yes" --> F["Compute new token's Q, K and V"]
    F --> G["Append new K and V to cache"]
    G --> H["Reuse cached K and V"]
    H --> D
    E -- "No" --> I["Finish generation"]
```

Why it matters in production:

-   Avoids repeated computation for earlier tokens.
-   Improves generation efficiency.
-   Can reduce latency, especially with longer prompts and multi-token
    outputs.

The cache consumes memory, so serving systems balance cache size,
concurrency, and throughput.

## 6. Interview-ready answer

**Question: What is QKV in Transformer architecture?**

QKV stands for Query, Key, and Value. They are three representations
generated from token hidden states in the attention mechanism. Queries
are compared with Keys to calculate attention scores. Those scores
determine how much information is combined from the Value vectors. This
helps the model build contextual representations of the input.

## 7. Quick revision

-   **Query:** What information is this position looking for?
-   **Key:** What information can this position match against?
-   **Value:** What information can this position contribute?
-   **Attention weights:** Determine how much each Value contributes.
-   **KV cache:** Reuses previously computed Keys and Values during
    generation.

**Remember:** Query asks, Key matches, Value provides the information.
