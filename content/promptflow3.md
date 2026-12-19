---
title: "Prompt Flow"
part: 3
description: "Using Microsoft Semantic Kernel to build a plugin-based AI agent that generates jokes, called from an Azure Prompt Flow node"
date: "2024-08-24"
categories: ["AI"]
tags: "prompt-flow, semantic-kernel, azure, llm"
slug: "promptflow3"
image: "/assets/images/promptflow3/poster.svg"
---


I used [Semantic Kernel](https://learn.microsoft.com/en-us/semantic-kernel/overview/), an open-source development kit for building AI agents, to call a plugin that generates jokes.

![](assets/images/promptflow3/screenshot-2024-08-24-at-8.31.26am-1000x596.webp)
*I cloned https://github.com/microsoft/semantic-kernel.git*

![](assets/images/promptflow3/screenshot-2024-08-24-at-8.37.04am-1831x1057.webp)
*I selected Python Environments...*

![](assets/images/promptflow3/screenshot-2024-08-24-at-8.37.43am-1831x376.webp)
*I clicked the + Create Python Environment option*

![](assets/images/promptflow3/screenshot-2024-08-24-at-8.38.13am-1831x222.webp)
*I clicked the Venv option*

![](assets/images/promptflow3/screenshot-2024-08-24-at-8.38.34am-1831x229.webp)
*I selected Python 3.12.4*

![](assets/images/promptflow3/screenshot-2024-08-24-at-8.39.19am-1831x309.webp)
*I did not select a requirements file*

![](assets/images/promptflow3/screenshot-2024-08-24-at-8.41.57am-1831x1057.webp)
*I reviewed the workbook*

![](assets/images/promptflow3/screenshot-2024-08-24-at-8.42.59am-1831x589.webp)
*I ran the pip install*

![](assets/images/promptflow3/screenshot-2024-08-24-at-8.43.51am-1831x480.webp)
*I set the variables*

![](assets/images/promptflow3/screenshot-2024-08-24-at-8.46.51am-1831x935.webp)
*I reviewed the .env file documentation*

![](assets/images/promptflow3/screenshot-2024-08-24-at-8.47.56am-1831x498.webp)
*I created an .env file*

![](assets/images/promptflow3/screenshot-2024-08-24-at-8.52.33am-1831x1012.webp)
*I created an api key https://platform.openai.com/api-keys*

![](assets/images/promptflow3/screenshot-2024-08-24-at-8.53.43am-1831x950.webp)
*I named the key Semantic Kernel*

![](assets/images/promptflow3/screenshot-2024-08-24-at-8.54.32am-1831x1016.webp)
*I copied the key*

![](assets/images/promptflow3/screenshot-2024-08-24-at-8.55.12am-1754x732.webp)
*I pasted the key into the .env file*

![](assets/images/promptflow3/screenshot-2024-08-24-at-9.10.10am-1831x1057.webp)
*I moved the .env file to the root of the repository and checked that I could retrieve values from it*

![](assets/images/promptflow3/screenshot-2024-08-24-at-8.57.03am-1831x288.webp)
*I created a kernel variable*

![](assets/images/promptflow3/screenshot-2024-08-24-at-8.57.52am-1831x650.webp)
*I created a selectedService variable*

![](assets/images/promptflow3/screenshot-2024-08-24-at-9.26.53am-1831x320.webp)
*I ensured that the .env file included an OPENAI_CHAT_MODEL_ID set to gpt-3.5-turbo*

![](assets/images/promptflow3/screenshot-2024-08-24-at-9.23.22am-1831x838.webp)
*I called the kernel.add_service method*

![](assets/images/promptflow3/screenshot-2024-08-24-at-9.28.25am-1831x622.webp)
*I added a Semantic Kernel pluginI invoked the joke_function with an input and a style*

![](assets/images/promptflow3/screenshot-2024-08-24-at-9.30.37am-1831x916.webp)
*This is the joke plugin's (optional) config.json*

![](assets/images/promptflow3/screenshot-2024-08-24-at-9.30.46am-1831x916.webp)
*This is the joke plugin's Semantic Kernel prompt template*