# How an LLM Processes: "I ate an apple in an apple store."

This example shows how a decoder-only Large Language Model (LLM)
processes a sentence, uses context to represent ambiguous words, and
predicts the next token.

> **Important:** The sentence contains two uses of "apple." In "ate an
> apple," the context suggests the fruit. In "an apple store," the
> context suggests a store associated with the Apple brand. The model
> does not simply look up a fixed meaning for each occurrence; it builds
> context-dependent representations from the surrounding tokens. This is
> a likely interpretation, not a guarantee of perfect understanding.

## 1. Overall processing flow

``` mermaid
flowchart TD
    A["Input sentence:<br/>I ate an apple in an apple store."] --> B["Tokenizer"]
    B --> C["Token IDs"]
    C --> D["Token embedding vectors"]
    D --> E["Add positional information"]
    E --> F["Transformer layers"]
    F --> G["Contextual token representations"]
    G --> H["Language-model output layer"]
    H --> I["Next-token logits"]
    I --> J["Choose next token"]
    J --> K{"Stop condition reached?"}
    K -- "No" --> L["Append token to input sequence"]
    L --> F
    K -- "Yes" --> M["Decode generated tokens"]
    M --> N["Return generated text"]
```

The sentence above is the **prompt**. If the model is asked to continue
it, it predicts one token at a time. The flowchart describes inference;
it is not a diagram of how the model was trained.

## 2. Tokenization: text becomes token IDs

A tokenizer splits the sentence into vocabulary units. For illustration,
suppose it produces these tokens:

``` text
["I", " ate", " an", " apple", " in", " a", " apple", " store", "."]
```

The actual token boundaries depend on the tokenizer. The corresponding
token IDs are integers:

``` text
[ID₁, ID₂, ID₃, ID₄, ID₅, ID₆, ID₇, ID₈, ID₉]
```

These symbolic IDs are placeholders, not actual IDs from a particular
model. The model operates on token IDs and their vector representations,
not directly on the original words as human-readable strings.

## 3. Embeddings and positional information

Each token ID is mapped to a dense vector by the embedding layer.
Positional information is also incorporated so the model can distinguish
the first occurrence of "apple" from the second.

``` mermaid
flowchart LR
    A["Token: apple<br/>occurrence 1"] --> C["Token embedding"]
    B["Token: apple<br/>occurrence 2"] --> D["Token embedding"]
    C --> E["Combine with position information<br/>position 4"]
    D --> F["Combine with position information<br/>position 7"]
    E --> G["Different position-aware representations"]
    F --> G
```

Even though both occurrences use the same vocabulary token and therefore
start with the same token embedding, their positions and surrounding
context differ. Their representations can become different as they pass
through the Transformer layers.

## 4. Self-attention: context helps resolve ambiguity

The sentence has two occurrences of "apple":

-   **First occurrence:** "I ate an apple" --- the verb "ate" and the
    surrounding phrase make the fruit interpretation likely.
-   **Second occurrence:** "an apple store" --- the noun "store" makes
    the company/brand interpretation likely.

In self-attention, each token can use information from other permitted
token positions. In a causal (decoder-only) LLM, a token can attend to
earlier tokens, not future ones.

``` mermaid
flowchart TD
    A["Sentence tokens"] --> B["Transformer self-attention"]
    B --> C["First apple representation"]
    B --> D["Second apple representation"]

    E["Earlier context:<br/>I ate an ..."] --> C
    F["Earlier context:<br/>... in an ..."] --> D
    G["The word store follows<br/>the second apple"] -. "Available to later positions,<br/>not to the earlier apple position" .-> H["Later store representation"]

    C --> I["Contextual representation:<br/>fruit-related meaning is likely"]
    D --> J["Contextual representation at its position:<br/>meaning is shaped by its available context"]
```

**Causal attention nuance:** When the model processes the second
"apple," the word "store" comes after it. A causal LLM cannot use that
future word to update the second "apple" position. However, the later
position for "store" can attend to the second "apple" and combine both
pieces of information. When the full sentence is already present as
input, the final hidden state at the end of the sentence has access to
all preceding tokens, including "apple store." So it is more precise to
say that the phrase helps contextualize later representations, rather
than claiming the second "apple" position directly attends to the future
word "store."

## 5. What happens inside a Transformer block?

A simplified Transformer block contains masked self-attention and a
feed-forward network (along with residual connections and
normalization).

``` mermaid
flowchart TD
    A["Input token representations"] --> B["Masked multi-head self-attention"]
    B --> C["Residual connection + normalization"]
    C --> D["Feed-forward network (FFN)"]
    D --> E["Residual connection + normalization"]
    E --> F["Updated contextual representations"]
```

-   **Masked self-attention:** combines information from earlier token
    positions.
-   **Multiple attention heads:** allow the model to learn different
    patterns of relationships. Their roles are learned and are not
    guaranteed to map neatly to human concepts.
-   **Feed-forward network:** transforms each position's representation.
-   **Stacked layers:** repeat these operations, progressively building
    richer contextual representations.

## 6. How does the model generate a continuation?

After processing the prompt, the model uses the final-position
representation to produce logits for possible next tokens. A decoding
strategy selects a token. The model appends it and repeats.

``` mermaid
flowchart TD
    A["Final representation at last prompt position"] --> B["Language-model head"]
    B --> C["Logits for vocabulary tokens"]
    C --> D["Convert scores to probabilities"]
    D --> E["Select next token"]
    E --> F["Append token to sequence"]
    F --> G{"Stop token or output limit?"}
    G -- "No" --> H["Run model again with updated sequence"]
    H --> B
    G -- "Yes" --> I["Decode tokens into text"]
```

For example, if the prompt is exactly:

``` text
I ate an apple in a apple store.
```

the model might continue with a plausible next word or phrase, depending
on the prompt, model, and decoding settings. There is no single
guaranteed continuation. The model is not required to produce a
dictionary-style explanation of the two meanings unless the user asks
for one.

## 7. Key takeaway

The two "apple" tokens begin with the same token embedding if they map
to the same token ID, but they occur at different positions and are
processed in different contexts. Transformer layers build contextual
representations by combining information through attention and
feed-forward computation. In a causal LLM, each position can only attend
to itself and earlier positions. The model then uses the final position
to predict the next token, repeating until generation stops.

**Interview-ready answer:** An LLM tokenizes the sentence into token
IDs, maps them to embeddings, adds positional information, and processes
them through stacked Transformer blocks. Masked self-attention lets each
position incorporate information from earlier tokens, while feed-forward
networks transform the representations. This produces context-dependent
representations, so identical words can be used differently in different
phrases. The final position is used to predict the next token, and
generation continues autoregressively until a stopping condition is
reached.
