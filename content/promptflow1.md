---
title: "Prompt Flow"
part: 1
description: "Setting up Azure Prompt Flow in VS Code to create and run sample AI applications — compared with LangChain-based alternatives"
date: "2024-06-11"
categories: ["AI"]
tags: "prompt-flow, azure-ai-studio, llmops, mlops"
slug: "promptflow1"
image: "/assets/images/promptflow1/poster.svg"
---



I used Prompt flow for Visual Studio Code to create and run sample AI applications.

The result is not very different from AI applications I have developed in the past using [langchain](/posts/llamacorp/).

![](assets/images/promptflow1/screenshot-2024-06-11-at-8.18.26am-1836x1055.webp)
*I downloaded Python from the python.org web site*

![](assets/images/promptflow1/screenshot-2024-06-11-at-8.19.03am-1236x886.webp)
*I installed Python 3.12.4 for macOS*

![](assets/images/promptflow1/screenshot-2024-06-11-at-8.21.51am-1836x993.webp)
*I ran the Install Certificates script*

![](assets/images/promptflow1/screenshot-2024-06-11-at-8.23.34am-1836x1046.webp)
*I downloaded Visual Studio Code (the Apple silicon build)*

![](assets/images/promptflow1/screenshot-2024-06-11-at-8.25.35am-1836x691.webp)
*I installed the Prompt flow VS Code extension*

![](assets/images/promptflow1/screenshot-2024-06-11-at-10.14.11am-1836x329.webp)
*I opened a folder and ran the Python: Create Environment command.*

![](assets/images/promptflow1/screenshot-2024-06-11-at-10.14.23am-1836x379.webp)
*I created a .venv environment in the project's folder*

![](assets/images/promptflow1/screenshot-2024-06-11-at-10.16.29am-1836x1286.webp)
*I selected the Prompt flow extension (the "P" logo) and clicked the QUICK ACCESS | Install dependencies menu item*

![](assets/images/promptflow1/screenshot-2024-06-11-at-10.18.32am-1836x1295.webp)
*I used source .venv/bin/activate to activate the environmentI used pip install promptflow to add the promptflow dependencies*

![](assets/images/promptflow1/screenshot-2024-06-11-at-10.19.42am-1836x1292.webp)
*I ran pf -v to see what version of Prompt flow was installed*

![](assets/images/promptflow1/screenshot-2024-06-11-at-10.20.50am-1836x1291.webp)
*I clicked on FLOWS and navigated to the included standard_flowI ensured that the .venv virtual environment was selected and entered a text default value "Hello World"*

![](assets/images/promptflow1/screenshot-2024-06-11-at-10.21.15am-1836x1289.webp)
*I clicked the Test menu item to run the standard_flowThe default text value was added to the "Prompt:" and "Write a simple {{text}} program that displays the greeting message." text*

![](assets/images/promptflow1/screenshot-2024-06-11-at-2.06.28pm-1836x1142.webp)
*The "Prompt: " text is included in the hello.py source code*

![](assets/images/promptflow1/screenshot-2024-06-11-at-2.07.46pm-1836x1145.webp)
*The flow.dag.yaml file describes the flow*

![](assets/images/promptflow1/screenshot-2024-06-11-at-2.07.54pm-1836x1135.webp)
*The hello.jinja2 template contains the "Write a simple {{text}}..." text*


## Creating a new flow

I used the **+Create new flow** menu item to create a new flow.

I used the **Open** menu item to view the flow.

I used the **Test** menu item to run the flow.

![](assets/images/promptflow1/screenshot-2024-06-11-at-11.43.33am-1836x1040.webp)
*I generated a new Open AI key and used it to create a Prompt flow connection*

![](assets/images/promptflow1/screenshot-2024-06-11-at-11.46.01am-1836x1145.webp)
*I created a chat flow*

![](assets/images/promptflow1/screenshot-2024-06-11-at-11.46.13am-1836x210.webp)
*I accepted the default flow name*

![](assets/images/promptflow1/screenshot-2024-06-11-at-11.47.11am-1836x1143.webp)
*I updated the flow to make use of the OpenAI (large language model) connection*

![](assets/images/promptflow1/screenshot-2024-06-11-at-11.48.52am-1836x631.webp)
*I updated the default question text*

![](assets/images/promptflow1/screenshot-2024-06-11-at-11.53.54am-1836x1152.webp)
*I used the Test menu item to run the flow with standard mode*

![](assets/images/promptflow1/screenshot-2024-06-11-at-2.41.16pm-1836x1393.webp)
*I ran the Prompt flow with interactive mode (multi-modal)*

![](assets/images/promptflow1/screenshot-2024-06-11-at-11.55.54am-1836x1144.webp)
*The new chat flow included a single llm tool (named "chat")*

![](assets/images/promptflow1/screenshot-2024-06-11-at-11.54.07am-1836x1145.webp)
*The chat.jinja2 file is used to compose the large language model prompt (with the chat history included)*

![](assets/images/promptflow1/screenshot-2024-06-11-at-3.00.40pm-1836x617.webp)
*I viewed the Prompt flow traces*

![](assets/images/promptflow1/screenshot-2024-06-11-at-2.58.43pm-1836x955.webp)
*I reviewed the OpenAI activity*

![](assets/images/promptflow1/screenshot-2024-06-11-at-2.58.52pm-1836x953.webp)
*I reviewed the OpenAI cost*