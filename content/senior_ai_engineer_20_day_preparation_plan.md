# 20-Day Senior AI Engineer Preparation Plan

**Project:** Intelligent Knowledge Assistant --- an end-to-end RAG
application that evolves into a stateful, multi-agent system with
Human-in-the-Loop (HITL) workflows.

**Target outcome:** By the end of Day 20, complete the project, deploy
it, document its architecture, and complete a full technical mock
interview.

## Daily roadmap

  ----------------------------------------------------------------------------------------------
                Day Phase          Learning topics    Hands-on            Interview preparation
                                                      implementation      / deliverable
  ----------------- -------------- ------------------ ------------------- ----------------------
                  1 LLM            LLM fundamentals;  Set up the Python   Explain how LLMs
                    Engineering    tokens and context project and build a generate responses,
                                   windows; model     reusable LLM client tokens, context limits
                                   providers (OpenAI,                     and model trade-offs;
                                   Anthropic); API                        deliver a working LLM
                                   basics                                 integration

                  2 LLM            Prompt             Build reusable      Practise prompt-design
                    Engineering    engineering;       prompt templates    questions,
                                   system/user        and validated       hallucination risks
                                   prompts;           structured-output   and structured-output
                                   structured         functions           failure handling
                                   outputs; Pydantic;                     
                                   JSON-mode and                          
                                   schema validation                      

                  3 LLM            Tool/function      Implement a         Explain function
                    Engineering    calling; tool      tool-calling        calling versus
                                   schemas; async     workflow and stream ordinary text
                                   Python; streaming; responses through   generation; practise
                                   retries and rate   an API              async, retries and
                                   limits                                 tool-execution
                                                                          questions

                  4 RAG            FastAPI            Create FastAPI      Explain API design,
                    Foundations    fundamentals;      endpoints for       request validation,
                                   document           document upload and file handling and
                                   ingestion;         extraction          ingestion failure
                                   PDF/TXT/DOCX                           scenarios
                                   extraction;                            
                                   ingestion pipeline                     
                                   design                                 

                  5 RAG            Chunking           Chunk uploaded      Explain chunking
                    Foundations    strategies; chunk  documents and       trade-offs, embedding
                                   size and overlap;  generate embeddings models and semantic
                                   embeddings;                            representation
                                   embedding models                       

                  6 RAG            Vector databases;  Store document      Explain cosine
                    Foundations    PostgreSQL +       chunks and          similarity, vector
                                   pgvector;          embeddings;         indexing, metadata
                                   similarity         implement vector    filtering and
                                   metrics; metadata  similarity search   retrieval limitations
                                   filtering                              

                  7 RAG            LangChain          Implement the       Explain LangChain
                    Foundations    fundamentals;      end-to-end RAG      components and trace a
                                   document loaders;  pipeline using      question through the
                                   text splitters;    LangChain           RAG pipeline
                                   embedding                              
                                   integrations;                          
                                   retrievers                             

                  8 Advanced RAG   Hybrid retrieval;  Add hybrid search,  Compare dense, sparse
                                   BM25; reranking;   reranking and       and hybrid retrieval;
                                   query rewriting;   source citations to explain reranking and
                                   citations and      answers             retrieval-quality
                                   source attribution                     trade-offs

                  9 Agent          Agent              Build a single RAG  Explain agents versus
                    Engineering    fundamentals;      agent that can      chains/workflows,
                                   ReAct;             select and invoke   ReAct, tool selection
                                   reasoning/action   retrieval tools     and when not to use an
                                   loops; tools;                          agent
                                   planning; agent                        
                                   boundaries                             

                 10 LangGraph      Graph state;       Model the RAG       Explain LangGraph
                                   nodes; edges;      workflow as a       state, node execution,
                                   reducers;          LangGraph stateful  routing and reducers
                                   conditional        graph               
                                   routing; graph                         
                                   execution                              

                 11 LangGraph      Agent nodes; tool  Build a LangGraph   Walk through graph
                                   nodes; routing;    RAG agent with      execution and debug
                                   state management;  retrieval and       state-transition
                                   persistence        answer-generation   issues
                                   concepts           nodes               

                 12 Multi-Agent    Supervisor         Build a supervisor  Explain supervisor
                    Systems        architecture;      with RAG, research  patterns, agent
                                   specialist agents; and analysis        boundaries, delegation
                                   delegation;        specialist agents   and handoff design
                                   handoffs; shared                       
                                   state                                  

                 13 Multi-Agent    Parallel and       Run specialist      Explain agent-to-agent
                    Systems        sequential         agents in parallel  communication,
                                   execution;         or sequence and     structured messages,
                                   fan-out/fan-in;    aggregate their     concurrency, latency
                                   message passing;   outputs             and coordination
                                   aggregation;                           failures
                                   failure isolation                      

                 14 HITL and       Human approval;    Pause sensitive     Explain HITL design,
                    Reliability    LangGraph          actions for human   interrupt/resume
                                   interrupts;        review, then resume semantics,
                                   checkpointing;     the graph after     checkpointing and safe
                                   resume; approval   approval            action execution
                                   policies                               

                 15 Agent          Memory;            Add persistent      Debug loops, repeated
                    Reliability    persistence;       state, recovery     tool calls, stale
                                   retries; timeouts; paths, retries and  state, failed tools
                                   idempotency;       controlled tool     and recovery scenarios
                                   recovery;          execution           
                                   guardrails                             

                 16 Evaluation and RAG and agent      Add traces,         Explain evaluation
                    Debugging      evaluation; golden evaluation datasets metrics, LLM-as-judge
                                   datasets;          and tests for       limitations,
                                   faithfulness;      retrieval and agent observability and
                                   relevance;         workflows           root-cause analysis
                                   tracing; Langfuse;                     
                                   OpenTelemetry                          

                 17 Production     FastAPI            Harden APIs, add    Practise API,
                    Engineering    architecture;      tests, containerize security, tenant
                                   authentication;    the application and isolation, testing,
                                   authorization;     configure CI/CD     concurrency and
                                   multi-tenancy;                         production-readiness
                                   testing; Docker;                       questions
                                   Redis; CI/CD                           

                 18 Cloud and      AWS IAM, S3, ECR,  Deploy the          Explain deployment
                    Deployment     ECS, RDS,          application to AWS  architecture, IAM,
                                   CloudWatch;        and configure basic networking, scaling,
                                   secrets;           monitoring          cost and operational
                                   deployment and                         trade-offs
                                   scaling                                

                 19 Senior-Level   Enterprise AI      Finalize            Practise end-to-end AI
                    System Design  architecture; LLM  architecture        system design and
                                   gateway;           diagrams, design    defend architecture
                                   governance;        decisions, README   choices and trade-offs
                                   security;          and project         
                                   scalability; cost; walkthrough         
                                   model routing                          

                 20 Interview      Consolidation and  Final project       Complete a full mock
                    Assessment     revision across    verification and    interview covering
                                   LLMs, RAG,         demonstration       technical
                                   LangChain,                             fundamentals,
                                   LangGraph, agents,                     coding/debugging,
                                   HITL and                               multi-agent design and
                                   production                             system design; record
                                                                          gaps for follow-up
  ----------------------------------------------------------------------------------------------

## Daily study allocation

  ------------------------------------------------------------------------
  Activity                    Suggested time per day What to do
  --------------------- ---------------------------- ---------------------
  Theory and concept                       1.5 hours Study the day's
  learning                                           concepts and
                                                     understand the
                                                     underlying mechanisms

  Hands-on                                   2 hours Add a working feature
  implementation                                     to the same
                                                     application

  Interview preparation                    1.5 hours Answer topic-specific
                                                     questions, practise
                                                     coding/debugging and
                                                     explain concepts
                                                     aloud

  Revision                                    1 hour Review notes, revisit
                                                     mistakes and
                                                     summarize key
                                                     takeaways

  **Total**                              **6 hours** Suggested schedule;
                                                     adjust to available
                                                     time while preserving
                                                     the learning sequence
  ------------------------------------------------------------------------

## Project milestones

  ------------------------------------------------------------------------
  Milestone                               Target day Expected result
  --------------------- ---------------------------- ---------------------
  Reusable LLM                                     3 Provider integration,
  integration                                        prompts, structured
                                                     outputs and tool
                                                     calling

  Document ingestion                               7 Upload, extract,
  and basic RAG                                      chunk, embed, store
                                                     and retrieve
                                                     documents

  Advanced RAG                                     8 Hybrid retrieval,
                                                     reranking and
                                                     citations

  Single-agent RAG                                11 LangGraph-based agent
                                                     using retrieval tools

  Multi-agent RAG                                 13 Supervisor,
                                                     specialist agents,
                                                     communication and
                                                     result aggregation

  HITL workflow                                   14 Human approval,
                                                     checkpointing and
                                                     graph resumption

  Observable and                                  16 Evaluation suite,
  evaluated agent                                    traces and debugging
  system                                             workflow

  Production deployment                           18 Containerized
                                                     application deployed
                                                     on AWS

  Interview-ready                                 20 Architecture
  portfolio                                          documentation,
                                                     project walkthrough
                                                     and mock interview
  ------------------------------------------------------------------------

## Target application architecture

  -----------------------------------------------------------------------
  Component                           Technology / approach
  ----------------------------------- -----------------------------------
  Language                            Python

  API layer                           FastAPI

  Data validation                     Pydantic

  LLM providers                       OpenAI initially; understand
                                      Anthropic integration and provider
                                      abstraction

  LLM framework                       LangChain

  Agent orchestration                 LangGraph

  Vector storage                      PostgreSQL + pgvector

  Retrieval                           Dense search, BM25 hybrid search
                                      and reranking

  Evaluation                          Ragas and custom evaluation
                                      datasets

  Observability                       Langfuse and OpenTelemetry

  Persistence                         PostgreSQL and LangGraph
                                      checkpointing

  Background work                     Redis and background workers where
                                      appropriate

  Testing                             Pytest

  Packaging and deployment            Docker, GitHub Actions and AWS
  -----------------------------------------------------------------------

## Interview preparation checkpoints

  -----------------------------------------------------------------------
  Checkpoint              When                    Assessment
  ----------------------- ----------------------- -----------------------
  LLM fundamentals        End of Day 3            Explain LLMs,
                                                  prompting, structured
                                                  output and tool
                                                  calling; implement a
                                                  small function-calling
                                                  workflow

  RAG fundamentals        End of Day 8            Draw and explain
                                                  ingestion and query
                                                  pipelines; diagnose
                                                  retrieval and citation
                                                  issues

  Agent and orchestration End of Day 13           Explain LangChain and
  fundamentals                                    LangGraph; design and
                                                  debug supervisor,
                                                  specialist and
                                                  parallel-agent
                                                  workflows

  HITL and production     End of Day 17           Explain approval,
  reliability                                     persistence, recovery,
                                                  evaluation, tracing,
                                                  security and testing

  Cloud and system design Day 19                  Design a production AI
                                                  application and defend
                                                  reliability,
                                                  scalability, security
                                                  and cost decisions

  Full mock interview     Day 20                  Complete a simulated
                                                  Senior AI Engineer
                                                  interview and identify
                                                  any remaining gaps
  -----------------------------------------------------------------------

## Working principles

1.  Build one application incrementally rather than creating
    disconnected exercises.
2.  Understand the underlying concepts before relying on framework
    abstractions.
3.  Use LangChain for integrations and reusable components; use
    LangGraph for explicit stateful orchestration and multi-agent
    workflows.
4.  Practise debugging deliberately: introduce failures, inspect traces
    and state, and explain root causes.
5.  Use multiple agents only when the task benefits from specialization
    or parallelism; account for added latency, cost and failure modes.
6.  Treat Day 20 as the target for completing the planned preparation
    and mock interview, not as a guarantee of interview success. Use the
    mock assessment to decide whether further revision is needed.
