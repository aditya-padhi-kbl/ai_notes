# How an LLM Generates a Response

This flowchart shows the main inference-time steps followed by an
autoregressive, decoder-only LLM.

``` mermaid
flowchart TD
    A["User submits prompt"] --> B["Tokenization"]
    B --> C["Token IDs"]
    C --> D["Embedding layer"]
    D --> E["Add positional information"]
    E --> F["Transformer blocks"]

    subgraph TB["Repeated Transformer block"]
        G["Masked self-attention"]
        H["Feed-forward network"]
        G --> H
    end

    F --> G
    H --> I["Final hidden states"]
    I --> J["Language-model head"]
    J --> K["Logits for next token"]
    K --> L["Convert logits to probabilities"]
    L --> M["Select next token<br/>(sampling or greedy decoding)"]
    M --> N{"Stop token or<br/>generation limit reached?"}
    N -- "No" --> O["Append token to sequence"]
    O --> F
    N -- "Yes" --> P["Decode token IDs into text"]
    P --> Q["Return response to user"]
```

## Step-by-step explanation

1.  **Prompt:** The model receives the user's text.
2.  **Tokenization:** The tokenizer splits the text into tokens. A token
    may be a word, part of a word, punctuation, or another text unit.
3.  **Token IDs:** Each token is mapped to an integer ID from the
    model's vocabulary.
4.  **Embeddings:** The embedding layer maps token IDs to dense vectors.
5.  **Positional information:** Position information is incorporated so
    the model can represent token order.
6.  **Transformer blocks:** The vectors pass through repeated
    Transformer blocks:
    -   **Masked self-attention** lets each position use information
        from earlier positions, while preventing it from looking at
        future tokens.
    -   **Feed-forward network (FFN)** transforms each position's
        representation.
    -   Residual connections and normalization are also used within
        Transformer blocks.
7.  **Logits:** The final representation is projected to a score (logit)
    for every possible next token.
8.  **Next-token selection:** The logits are converted into
    probabilities, and a decoding strategy selects the next token.
9.  **Autoregressive loop:** The selected token is appended to the
    sequence, and the model predicts another token. This repeats until a
    stop condition is met.
10. **Response:** The generated token IDs are decoded into text and
    returned to the user.

## Important distinction

The diagram describes **inference** (generating a response with an
already-trained model). During **training**, the model learns its
parameters by predicting target tokens and updating its weights using a
loss function and an optimization algorithm.

## Quick interview summary

An LLM tokenizes the prompt, maps token IDs to embeddings, and processes
those representations through Transformer blocks. Masked self-attention
and feed-forward networks build contextual representations. The model
then produces logits for the next token, selects one token, and repeats
this autoregressive process until it reaches a stopping condition.
Finally, it decodes the generated tokens into text.
