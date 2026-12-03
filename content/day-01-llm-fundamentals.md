# Day 1 --- LLM Fundamentals and Provider APIs

**Preparation:** 20-Day Senior AI Engineer track\
**Project:** Intelligent Knowledge Assistant\
**Status:** Completed\
**Date:** December 2, 2026\
**Next session:** Day 2, around 7:00 PM IST

## 1. Learning objectives

-   Understand how an LLM processes text and generates responses.
-   Distinguish tokens, token IDs and embeddings.
-   Understand the high-level Transformer architecture and
    self-attention.
-   Understand context windows, inference and temperature.
-   Recognize the basic differences between OpenAI, Anthropic and Gemini
    APIs.
-   Make a first LLM API request from Python.

## 2. Important concepts and explanations

### 2.1 What is an LLM?

A Large Language Model is a neural network trained on large datasets to
learn patterns in language and generate text. Many autoregressive LLMs
generate text by predicting the next token based on the preceding
context.

Simplified generation flow:

1.  Receive input text.
2.  Tokenize the input.
3.  Convert token IDs into vector representations.
4.  Process those representations through Transformer layers.
5.  Produce scores (logits) for possible next tokens.
6.  Select a token according to the decoding strategy and generation
    settings.
7.  Append the selected token and repeat until a stopping condition is
    reached.

### 2.2 Tokens, token IDs and embeddings

  -----------------------------------------------------------------------
  Term                                Meaning
  ----------------------------------- -----------------------------------
  Token                               A discrete text unit produced by a
                                      tokenizer. It can be a word, part
                                      of a word, punctuation or another
                                      text fragment.

  Token ID                            An integer identifier assigned to a
                                      token by the tokenizer vocabulary.

  Token embedding                     A learned dense vector looked up
                                      using a token ID.
  -----------------------------------------------------------------------

``` text
Raw text → Tokenizer → Tokens → Token IDs
         → Embedding lookup → Vectors → Transformer layers
```

An initial token embedding is not the same as a contextual
representation. Transformer layers update representations using
surrounding context.

**Interview-ready explanation:** A token is a discrete unit of text
produced by a tokenizer. Each token is mapped to an integer ID. The
model's embedding layer maps that ID to a learned dense vector, which is
then processed by Transformer layers. Tokens are discrete text units;
embeddings are their numerical vector representations.

### 2.3 LLM embedding layer vs dedicated embedding model

  -----------------------------------------------------------------------
  Aspect                  LLM token embedding     Dedicated embedding
                          layer                   model
  ----------------------- ----------------------- -----------------------
  Input                   Usually token IDs       Text input, internally
                                                  tokenized

  Output                  Initial vector          A vector representing
                          representation for each the input text
                          token                   

  Main purpose            Provide input           Semantic search,
                          representations to the  retrieval, clustering
                          Transformer             

  Typical use             Internal language-model Creating document and
                          processing              query vectors for RAG

  Interchangeability      Not automatically       Query and document
                          interchangeable with    vectors should use a
                          external embedding      compatible
                          vectors                 model/configuration
  -----------------------------------------------------------------------

For RAG, a dedicated embedding model such as `text-embedding-3-small`
can convert document chunks and user queries into vectors. Document
vectors are stored in a vector database. A query vector is compared with
stored vectors to retrieve semantically relevant content.

**Compatibility matters:** Use the same embedding model and compatible
configuration for document and query embeddings. Dimensions and vector
spaces from unrelated models should not be assumed compatible.

### 2.4 Document chunking and overlap

A long document is generally divided into smaller chunks before
embedding.

Why chunk?

-   A single vector for a very long document can blur multiple topics
    into one representation.
-   Chunk-level vectors support more precise retrieval.
-   Embedding models have input limits.
-   Retrieved chunks can be selected to fit the LLM's context budget.
-   Smaller meaningful units make it easier to associate answers with
    source passages.

``` text
100-page document
       |
       v
Document parsing
       |
       v
Chunking
       |
       +--> Chunk 1 --> Embedding --> Vector 1
       +--> Chunk 2 --> Embedding --> Vector 2
       +--> Chunk 3 --> Embedding --> Vector 3
       |
       v
Vector database
```

**Overlap** repeats a small amount of text between adjacent chunks. Its
purpose is to preserve context across chunk boundaries, not to improve
the embedding model's prediction.

  -----------------------------------------------------------------------
  Chunking choice                     Potential issue
  ----------------------------------- -----------------------------------
  Chunks too small                    May lose context or split related
                                      facts

  Chunks too large                    May mix topics and reduce retrieval
                                      precision

  No overlap                          A sentence or explanation split at
                                      a boundary may lose context

  Excessive overlap                   Duplicate content, storage and
                                      embedding costs, redundant
                                      retrieval
  -----------------------------------------------------------------------

A starting point such as 400--600 tokens with 50--100 tokens of overlap
can be tested, but these are not universal settings. Tune chunking using
representative documents and retrieval evaluations.

### 2.5 Transformer architecture and self-attention

Most modern LLMs use Transformer-based architectures. A simplified
high-level flow includes:

  -----------------------------------------------------------------------
  Component                           Purpose
  ----------------------------------- -----------------------------------
  Tokenization                        Converts text into token IDs

  Embedding layer                     Maps token IDs to vectors

  Positional information              Represents token order

  Self-attention                      Lets token representations
                                      incorporate information from other
                                      tokens

  Feed-forward layers                 Further transform representations

  Output layer                        Produces scores for possible next
                                      tokens
  -----------------------------------------------------------------------

Self-attention helps a model represent relationships between tokens in
the input context. For example, in a sentence containing a pronoun,
attention can help the model relate that pronoun to a relevant earlier
noun phrase.

This is a high-level introduction; mathematical details of queries,
keys, values and attention can be expanded in a later lesson.

### 2.6 Context window

A context window is the amount of tokenized information a model can
process for a request or interaction, subject to the model's limits and
API configuration.

The context budget may include system instructions, conversation
history, the user's question, retrieved RAG passages, tool results and
reserved output tokens.

When context is too large, possible strategies include: - Summarizing
older conversation history. - Removing irrelevant history. - Retrieving
only relevant document chunks. - Reducing the number or size of
retrieved chunks. - Structuring prompts to prioritize important
information.

### 2.7 Training vs inference

  -----------------------------------------------------------------------
  Training                            Inference
  ----------------------------------- -----------------------------------
  Model learns from training data     A trained model is used to generate
                                      outputs

  Model parameters are updated        Model parameters are normally fixed

  Usually a separate                  Happens when an application sends a
  model-development process           request

  Often computationally intensive     Consumes resources per request
  -----------------------------------------------------------------------

The Intelligent Knowledge Assistant primarily uses model inference.

### 2.8 Temperature

Temperature influences the sampling distribution used when selecting
output tokens.

-   Lower temperature generally makes output more predictable.
-   Higher temperature generally allows more variation.

Low temperature does **not** guarantee factual accuracy. Accuracy also
depends on model capability, instructions, evidence, retrieval quality
and other factors.

For document question answering, consistency and grounding are usually
more important than creativity.

### 2.9 LLM providers and APIs

  ------------------------------------------------------------------------------------
  Provider                Python package / client Example generation interface
  ----------------------- ----------------------- ------------------------------------
  OpenAI                  `openai`, `OpenAI()`    `client.responses.create()`

  Anthropic               `anthropic`,            `client.messages.create()`
                          `Anthropic()`           

  Google Gemini           `google-genai`,         `client.models.generate_content()`
                          `genai.Client()`        
  ------------------------------------------------------------------------------------

Each provider has its own API interface, request schema, response
structure, model names and features. A maintainable application can hide
provider-specific details behind an application-level interface, while
retaining access to provider-specific capabilities when needed.

Official documentation: - OpenAI Python SDK:
https://github.com/openai/openai-python - OpenAI API documentation:
https://platform.openai.com/docs - Anthropic Python SDK:
https://github.com/anthropics/anthropic-sdk-python - Anthropic API
documentation: https://docs.anthropic.com/ - Google Gen AI Python SDK:
https://github.com/googleapis/python-genai - Gemini API documentation:
https://ai.google.dev/gemini-api/docs

## 3. Hands-on implementation

### 3.1 Project setup

``` bash
mkdir intelligent-knowledge-assistant
cd intelligent-knowledge-assistant

uv init
uv add openai python-dotenv
```

Suggested initial structure:

``` text
intelligent-knowledge-assistant/
├── .env
├── .gitignore
├── pyproject.toml
└── app/
    ├── __init__.py
    └── main.py
```

### 3.2 Environment configuration

`.env`:

``` env
OPENAI_API_KEY=your_api_key
OPENAI_MODEL=your_available_model
```

`.gitignore`:

``` gitignore
.env
.venv/
__pycache__/
```

Never commit API keys or secrets to source control.

### 3.3 First OpenAI request

`app/main.py`:

``` python
import os

from dotenv import load_dotenv
from openai import OpenAI

load_dotenv()

client = OpenAI()
model = os.environ["OPENAI_MODEL"]


def generate_response(question: str) -> str:
    response = client.responses.create(
        model=model,
        instructions=(
            "You are an intelligent knowledge assistant. "
            "Provide clear, accurate and concise answers."
        ),
        input=question,
    )

    return response.output_text


if __name__ == "__main__":
    question = "Explain what Retrieval Augmented Generation is."
    answer = generate_response(question)
    print(answer)
```

Run:

``` bash
uv run python -m app.main
```

Set `OPENAI_MODEL` to a model available to your API account. Keep
credentials in environment variables and do not hardcode them.

### 3.4 Experiments

Try the same question with different instructions:

1.  Explain RAG to a frontend engineer.
2.  Explain RAG to a non-technical person.
3.  Explain RAG using a logistics example.
4.  Explain RAG in exactly five bullet points.

Observe how instructions influence the response.

## 4. Interview questions, original answers and evaluation

The first three questions were directly assessed as part of the Day 1
learning. Additional RAG retrieval questions arose during the
discussion; those topics have been moved to the relevant future RAG days
and are recorded separately to preserve the learning history.

### Question 1 --- What is the difference between a token and an embedding in an LLM?

**User's original answer**

> When LLM receives input, it breaks it into smaller chunks because llm
> cannot understand words. Those chunks are known as tokens. Embedding
> converts tokens to vectors

**Evaluation:** 7/10

**What was correct** - Recognized that input text is tokenized. -
Recognized that embeddings represent tokens as vectors.

**What needed correction** - Saying that an LLM "cannot understand
words" is imprecise. The model processes token IDs and numerical
representations rather than raw text directly. - A token can be a word,
subword, punctuation mark or another text fragment. - Token IDs are the
integer identifiers assigned by the tokenizer.

**Interview-ready answer**

> A token is a discrete unit of text produced by a tokenizer. It can
> represent a complete word, a subword or punctuation. Each token is
> mapped to an integer ID. The model's embedding layer converts these
> token IDs into dense numerical vectors, which are then processed by
> Transformer layers. In short, tokens are discrete text units, whereas
> embeddings are their numerical vector representations.

### Question 2 --- What is the difference between an embedding generated by an LLM's embedding layer and an embedding generated by an embedding model such as `text-embedding-3-small`?

**User's original answer**

> LLM's embedding layer converts input sent to it . The goal is to
> convert the token to vector representation. text-embedding-3-small is
> used to convert the page tokens to embeddings to be stored in vector
> db

**Evaluation:** 7.5/10

**What was correct** - Identified the purpose of the internal embedding
layer. - Identified the use of a dedicated embedding model for vector
storage and RAG.

**What needed correction** - A dedicated embedding API generally
receives text, internally tokenizes it and returns a vector representing
the input text. - In RAG, we usually embed document chunks rather than
treating each page token as an independent retrieval item. - The two
kinds of embeddings have different purposes and are not automatically
interchangeable.

**Interview-ready answer**

> An LLM's internal embedding layer maps token IDs into learned dense
> vectors that serve as initial input representations for the
> Transformer's language-processing layers. A dedicated embedding model,
> such as `text-embedding-3-small`, is designed to map text into a
> vector space useful for semantic similarity and retrieval. In RAG, we
> use a dedicated embedding model to convert document chunks and user
> queries into vectors. We store document vectors in a vector database
> and retrieve semantically relevant chunks by comparing the query
> vector with stored vectors. These embeddings are not automatically
> interchangeable because their dimensions, training objectives and
> vector spaces may differ.

### Question 3 --- Why shouldn't we generate one embedding for an entire 100-page document? Why do we need chunking?

**User's original answer**

> we should break the text into chunks and then generate embeddings for
> individual chunks because llms have a limited context window and
> passing a huge context will not provide proper output. Having smaller
> chunks & overlapping helps in better prediction of the embedded model.
> When chunks are too small or too large can produce a lot of unwanted
> results

**Evaluation:** 7/10

**What was correct** - Identified the need to split long documents. -
Recognized context-window constraints. - Recognized that chunk size
affects retrieval quality.

**What needed correction** - Chunking is not only about the LLM context
window. A major reason is fine-grained retrieval precision. - Overlap
does not improve the embedding model's prediction. It preserves context
across chunk boundaries. - Very small chunks can lose context; very
large chunks can mix multiple topics and reduce precision.

**Interview-ready answer**

> We use chunking because embedding an entire document into a single
> vector can blur multiple topics and reduce retrieval precision.
> Dividing the document into semantically meaningful chunks lets us
> generate individual embeddings and retrieve only the sections relevant
> to a user's query. Chunking also helps manage embedding-model input
> limits and the LLM's context window. Overlap preserves context across
> chunk boundaries. Chunk size involves a trade-off: smaller chunks
> improve granularity but can lose context, while larger chunks preserve
> more context but may reduce retrieval precision and increase token
> consumption. I would tune chunk size and overlap using a
> representative retrieval evaluation dataset.

## 5. RAG questions introduced early and moved to later days

These questions were discussed during Day 1, but they belong to the RAG
syllabus. They are not Day 1 assessment requirements. We will revisit
them after teaching the relevant concepts.

### Deferred Question 4 --- Explain how RAG retrieval works when a user query is matched against 10,000 document chunk embeddings in PostgreSQL + pgvector.

**User's original answer**

> First the query is embedded. The custom model then queries the
> document embedding using cosine similarity and finds the nearest
> matches based on ranking. This is what known as top-k retrieval. After
> getting the relevant chunks it is decoded again to pass it to the next
> layer

**Evaluation given:** 7.5/10

**What was correct** - The query must be embedded. - Similarity search
compares the query vector with stored document vectors. - Top-K
retrieval selects a fixed number of nearest results.

**Corrections** - The embedding model generates the query vector;
pgvector performs the database similarity search. - Cosine similarity
measures the directional similarity of vectors. In pgvector, `<=>` is
cosine distance; lower distance means a closer match. - Retrieved chunks
are not decoded from vectors. The database returns the original text
stored alongside each embedding.

**Interview-ready answer**

> First, we convert the user's query into an embedding using the same
> embedding model and compatible configuration used during document
> ingestion. We then perform vector similarity search against document
> embeddings stored in PostgreSQL using pgvector. We can use cosine
> distance to identify the nearest vectors and retrieve the Top-K
> matching chunks. We retrieve the original text associated with those
> vectors, optionally apply metadata filters and reranking, and
> construct a prompt containing the retrieved context and the original
> question. Finally, the LLM generates an answer grounded in the
> retrieved content, ideally with source citations.

**Correct retrieval flow**

``` text
User question
     |
     v
Query embedding
     |
     v
pgvector similarity search
     |
     v
Top-K original text chunks
     |
     v
Context + user question
     |
     v
LLM
     |
     v
Answer with citations
```

### Deferred Question 5 --- How would you improve retrieval quality when only 2 of the 5 retrieved chunks are relevant?

**User's original answer**

> I don't know these topics

**Evaluation:** Not demonstrated; this was a learning gap, not a
failure.

The following techniques were introduced as a preview and will be taught
properly on the relevant RAG days:

  -----------------------------------------------------------------------
  Technique               Explanation             Planned coverage
  ----------------------- ----------------------- -----------------------
  Metadata filtering      Restrict retrieval      Day 7
                          using attributes such   
                          as shipment ID,         
                          document type or tenant 

  Hybrid search           Combine keyword search  Day 8
                          (BM25) and vector       
                          search                  

  Reranking               Reorder retrieved       Day 8
                          candidates using a      
                          relevance model         

  Query rewriting         Transform an ambiguous  Day 8
                          user question into a    
                          more retrieval-friendly 
                          query                   

  Similarity threshold    Exclude results that do Day 8
                          not meet a calibrated   
                          relevance threshold     

  Retrieval evaluation    Measure quality using   Day 8
                          Precision@K, Recall@K,  
                          MRR and nDCG            
  -----------------------------------------------------------------------

**Preview explanation**

-   BM25 is a keyword-based retrieval method and can be useful for exact
    identifiers such as invoice numbers.
-   Vector search finds semantically similar content even when the
    wording differs.
-   Hybrid search combines keyword and vector retrieval.
-   Reranking re-evaluates an initial set of candidates and improves
    their ordering.
-   Query rewriting can clarify or expand an ambiguous query.
-   Evaluation metrics help verify whether retrieval changes actually
    improve results.

### Deferred Question 6 --- For finding invoice `INV-2026-00123`, would you prefer BM25, vector search or hybrid search, and why?

This question was asked but not answered. It is deferred to Day 8, after
keyword and hybrid retrieval have been taught.

## 6. Quick tips and curiosity notes

These are previews, not Day 1 examinable topics.

### Quick Tip 1 --- RAG does not require embedding the entire document

In most RAG systems, documents are split into chunks and each chunk is
embedded. This makes it possible to retrieve specific passages rather
than treating an entire document as one search result.

### Quick Tip 2 --- Vector search is not always best for exact identifiers

For a query such as `INV-2026-00123`, keyword search can be more
reliable than semantic similarity search. This is one reason production
RAG systems often use hybrid retrieval.

### Quick Tip 3 --- Low temperature does not guarantee correctness

A model can produce a confidently phrased but incorrect answer at a low
temperature. Grounding, retrieval quality, validation and evaluation
remain important.

## 7. Day 1 revision checklist

-   [ ] Explain what an LLM is and how next-token generation works.
-   [ ] Distinguish tokens, token IDs and embeddings.
-   [ ] Explain the difference between an LLM's internal embedding layer
    and a dedicated embedding model.
-   [ ] Explain why document chunking is used.
-   [ ] Explain why chunk overlap can preserve boundary context.
-   [ ] Describe the high-level Transformer pipeline and self-attention.
-   [ ] Explain context windows and token budgets.
-   [ ] Distinguish training from inference.
-   [ ] Explain temperature and why it does not guarantee factual
    accuracy.
-   [ ] Identify the basic Python SDKs and generation interfaces for
    OpenAI, Anthropic and Gemini.
-   [ ] Run the first OpenAI API request from Python, if not already
    completed.

## 8. Key takeaways

1.  Text is tokenized before it is processed by an LLM.
2.  Token IDs are mapped to vector representations by an embedding
    layer.
3.  Dedicated embedding models are useful for semantic retrieval in RAG.
4.  Chunking supports fine-grained retrieval and helps manage model
    input limits.
5.  Overlap preserves context across chunk boundaries.
6.  Transformer layers contextualize token representations using
    mechanisms including self-attention.
7.  Context windows impose a practical budget on prompts, history,
    retrieved content and output.
8.  Inference is the process of using a trained model to generate
    outputs.
9.  Temperature influences output variability but does not guarantee
    correctness.
10. Provider APIs differ; an application can introduce an abstraction to
    manage multiple providers.

## 9. Next session --- Day 2

**Topic:** Prompt Engineering, Context Management, Structured Outputs
and Pydantic.

Planned learning areas:

-   System, developer and user instructions.
-   Prompt structure and instruction hierarchy.
-   Few-shot prompting.
-   Prompt templates and reusable prompt construction.
-   Structured outputs and JSON schemas.
-   Pydantic models and validation.
-   Handling malformed or incomplete model outputs.

**Schedule:** Around 7:00--9:00 PM IST.

**Learning rule:** Concepts will be taught before interview questions
are asked. Quick tips may preview future topics, but preview topics will
not be assessed until they have been taught.
