---
type: post
slug: rag1
title: "Model Context Protocol (Part 3)"
date: "2026-09-18"
part: 3
builds_on: ["ollamadeepsekr1applemacbookinstall"]
topics: ["retrieval-augmented-generation", "vector-embeddings", "model-context-protocol", "fastapi-backend", "docker-compose"]
tools: ["Ollama", "Postgres", "pgvector", "FastAPI", "React", "Claude Code"]
status: current
checked: "2026-12-20"
source_hash: "27adca7e5430"
generated_by: gemma4:12b
---

**Summary.** I build a Retrieval-Augmented Generation (RAG) stack to provide relevant context to a language model. I conclude by exposing the search functionality to Claude Code using the Model Context Protocol (MCP).

## What I did
- Verified that a local model can generate vector embeddings.
- Set up a Postgres database with the pgvector extension to store and query those embeddings.
- Built a FastAPI backend to manage the search logic.
- Created a React frontend to provide a user interface.
- Exposed the search function to Claude Code via an MCP server.

## Claims
- RAG provides context by finding relevant text before the model generates an answer.
  > "Retrieval-Augmented Generation, RAG for short, is the pattern behind most of the useful AI applications being built right now: instead of asking a language model to answer purely from what it happened to be trained on, you find the specific, real, relevant text first, hand that to the model as context, and ask it to answer from that."
- The project uses a five-phase approach where each step is verified before moving forward.
  > "Five phases, each one working and verified before moving to the next: Ollama answering from the command line, a real Postgres and pgvector container, a FastAPI backend that actually stores and searches real embeddings, a React frontend to use it from a browser, and finally exposing that same search function to Claude Code over MCP."
- Postgres requires the pgvector extension to support the vector data type.
  > "Postgres does not support the vector data type until the `pgvector` extension is enabled, and this needs a Postgres image that actually ships the extension's compiled binary — a plain `postgres` image is not enough."
- The FastAPI backend provides two endpoints for adding and searching text.
  > "Two endpoints: one to add a piece of text (embed it for real, store it), one to search (embed the query for real, ask Postgres which stored vectors are closest)."
- The React frontend provides a way to use the search function from a browser.
  > "Two inputs, two buttons, one list — enough to drive the two endpoints above from a browser instead of `curl`."
- MCP allows Claude Code to call a tool directly over a local process boundary.
  > "MCP (Model Context Protocol) is a third way in, specifically for AI coding agents: instead of a browser calling `GET /search`, Claude Code (or any MCP-compatible client) can call a named *tool* directly, over a local process boundary rather than a network request."
- The tool docstring is used by MCP clients to describe the function to the AI model.
  > "The function's docstring — the triple-quoted string directly below its definition — is not a comment for human readers only; MCP clients, including Claude Code, read it directly and show it to the AI model as the description of what this tool does and when to use it, which is why it is written as a clear, complete sentence rather than a terse label."
- The final architecture ensures the HTTP route and MCP tool share the same code.
  > "One function serves both the HTTP route and the MCP tool, so the two cannot drift apart."

## Outcome
I built a functional RAG stack that provides a search tool for Claude Code. This system ensures that the AI agent can access specific, relevant data through a unified search function.

## Caveats
The post does not show how Claude Code will choose to use the tool or how well it will perform with the results.
