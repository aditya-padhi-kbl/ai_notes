# How an LLM Processes a Question and Uses External Tools

This document explains what happens when you ask an LLM a question such
as:

> How much is Elon Musk worth?

The key distinction is between **understanding the question** and
**getting up-to-date information to answer it**.

## 1. You enter a question

``` text
How much is Elon Musk worth?
```

The LLM does not directly process English words as humans do. It
processes numerical representations of tokens.

``` mermaid
flowchart TD
    A["How much is Elon Musk worth?"] --> B["Tokenization"]
    B --> C["Token IDs"]
    C --> D["Token Embeddings"]
    D --> E["Positional Information"]
    E --> F["Transformer Layers"]
    F --> G["Contextual Representations"]
```

## 2. What happens inside Transformer layers?

Each Transformer layer uses:

1.  **Self-attention:** Helps tokens incorporate relevant information
    from other permitted token positions.
2.  **FFN:** Transforms the representations at each position.
3.  **Residual connections and normalization:** Help information flow
    through the network.

These operations are repeated across multiple layers.

For example, the model builds contextual representations that help it
associate:

-   Elon Musk → Person
-   How much → Asking for a quantity
-   Worth → Financial value / net worth

These are illustrative interpretations, not explicit labels assigned by
the model.

## 3. Does the LLM know the current net worth?

The LLM has learned patterns and information during training. It may
know historical information about Elon Musk.

But if you ask for his net worth today, its training data might be
outdated.

The LLM has two possible approaches.

### Approach A: Answer using internal knowledge

``` mermaid
flowchart TD
    A["User question"] --> B["Transformer processing"]
    B --> C["Next-token prediction"]
    C --> D["Generate answer"]
```

**Limitation:** The answer might be outdated or inaccurate.

### Approach B: Use external information

``` mermaid
flowchart TD
    A["User question"] --> B["Transformer processing"]
    B --> C["Decide external data is needed"]
    C --> D["Generate tool call"]
    D --> E["Fetch current financial information"]
    E --> F["Return results to LLM"]
    F --> G["Transformer processes retrieved context"]
    G --> H["Generate final answer"]
```

**Advantage:** The response can use more recent information.

## 4. Does the LLM use self-attention and FFN again after retrieving information?

**Absolutely!**

This is an important concept.

The external API does not generate the final natural-language answer for
the LLM.

Instead:

1.  The LLM processes your original question.
2.  It generates a tool call.
3.  The application executes that tool call.
4.  The tool returns external information.
5.  The application sends the retrieved information back to the LLM as
    context.
6.  The LLM processes the updated input through its Transformer layers.
7.  It generates the final response using autoregressive token
    prediction.

## 5. The complete picture

``` mermaid
flowchart TD
    A["User: How much is Elon Musk worth?"]
    A --> B["Tokenization + Embeddings"]
    B --> C["Transformer: Attention + FFN"]
    C --> D{"Need current information?"}
    D -- "No" --> E["Generate answer"]
    D -- "Yes" --> F["Generate tool call"]
    F --> G["External API / Web Search"]
    G --> H["Retrieve current information"]
    H --> I["Add retrieved data to prompt"]
    I --> J["Transformer: Attention + FFN"]
    J --> K["Predict next tokens"]
    K --> L["Final response"]
```

## 6. FDE interview-ready explanation

**Question: "Does an LLM use its Transformer architecture when working
with external tools?"**

**Answer:**

"Yes. The Transformer architecture is responsible for processing the
input and generating the output, whether or not external tools are
involved. Self-attention and feed-forward networks process token
representations and build contextual information. If current or external
information is required, the LLM can generate a tool call. The
application executes that call, retrieves the result, and passes it back
as context. The LLM then processes the updated input through its
Transformer architecture and generates the final response."

## 7. Remember this distinction

-   **Transformer (attention + FFN):** Processes information and
    generates tokens.
-   **External tools:** Retrieve information or perform actions.
-   **RAG:** Supplies retrieved information to the LLM as context.
-   **LLM:** Generates the final natural-language response.

This distinction is fundamental when designing production AI
applications.
