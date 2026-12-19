---
title: "Machine Learning"
part: 4
description: "Using Google Colab (Jupyter Notebooks in the cloud) to run machine learning experiments with GPU access and no local setup required"
date: "2022-06-08"
categories: ["AI","Python"]
tags: "machine-learning, google-colab, jupyter-notebook"
hidden: false
slug: "machinelearning4"
image: "/assets/images/machinelearning4/poster.svg"
---



Colab is Google's implementation of [Jupyter Notebooks](https://jupyter.org).

 A Colab consists of [text comments and code](https://colab.research.google.com/github/google/eng-edu/blob/main/ml/cc/exercises/numpy_ultraquick_tutorial.ipynb?utm_source=mlcc&utm_campaign=colab-external&utm_medium=referral&utm_content=numpy_tf2-colab&hl=en#scrollTo=vO47lN3aDOAv)


## NumPy

[NumPy](https://colab.research.google.com/github/google/eng-edu/blob/main/ml/cc/exercises/numpy_ultraquick_tutorial.ipynb?utm_source=mlcc&utm_campaign=colab-external&utm_medium=referral&utm_content=numpy_tf2-colab&hl=en#scrollTo=HF-flFfs9r0q) is a Python library for creating and manipulating vectors and matrices.

![](assets/images/machinelearning4/screen-shot-2022-06-08-at-6.23.23-pm-757x144.webp)
*I imported numpy as np*

![](assets/images/machinelearning4/screen-shot-2022-06-08-at-6.24.04-pm-745x209.webp)
*I created an array with np.array([...])*

![](assets/images/machinelearning4/screen-shot-2022-06-08-at-6.25.18-pm-764x221.webp)
*I created a matrix with np.array([[...],[...],...,[...]])*

![](assets/images/machinelearning4/screen-shot-2022-06-08-at-6.27.05-pm-755x262.webp)
*I created a sequence from 5 to 11*

![](assets/images/machinelearning4/screen-shot-2022-06-08-at-6.28.11-pm-783x247.webp)
*I generated 6 random values between 50 and 100*

![](assets/images/machinelearning4/screen-shot-2022-06-08-at-6.29.30-pm-788x165.webp)
*I generated 5 random floating point values between 0 and 1*

![](assets/images/machinelearning4/screen-shot-2022-06-08-at-6.33.42-pm-788x475.webp)
*I created a feature and label*

![](assets/images/machinelearning4/screen-shot-2022-06-08-at-6.36.16-pm-788x402.webp)
*I added noise*


## Pandas

[Pandas DataFrames](https://colab.research.google.com/github/google/eng-edu/blob/main/ml/cc/exercises/pandas_dataframe_ultraquick_tutorial.ipynb?utm_source=mlcc&utm_campaign=colab-external&utm_medium=referral&utm_content=pandas_tf2-colab&hl=en) are similar to spreadsheets. DataFrames have columns and rows.

![](assets/images/machinelearning4/screen-shot-2022-06-08-at-6.49.03-pm-787x164.webp)
*I imported numpy and pandas*

![](assets/images/machinelearning4/screen-shot-2022-06-08-at-6.50.52-pm-789x650.webp)
*pd.DataFrame(data=<data cell values>, columns=<column names>)*

![](assets/images/machinelearning4/screen-shot-2022-06-08-at-6.54.36-pm-779x348.webp)
*<dataframe>["<new column name>"] = <dataframe>["<existing column name>"] + <constant>*

![](assets/images/machinelearning4/screen-shot-2022-06-08-at-6.58.28-pm-787x739.webp)
*<dataframe>[<start index>,<end index + 1>]*

![](assets/images/machinelearning4/screen-shot-2022-06-08-at-7.01.31-pm-786x991.webp)
*<dataframe>.copy()*