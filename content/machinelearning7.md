---
title: "Machine Learning"
part: 7
description: "Google Cloud Platform"
date: "2022-06-11"
categories: ["AI"]
tags: "machine-learning, google-cloud, automl, gcp"
hidden: false
slug: "machinelearning7"
image: "/assets/images/machinelearning7/poster.svg"
---



AutoML enables developers to train high-quality models specific to their business needs.

I used AutoML to build and use the diabetes binary classification model I described [here](/posts/machinelearning6/).

![](assets/images/machinelearning7/screen-shot-2022-06-12-at-4.05.35-pm-1240x869.webp)
*I created a new dataset*

![](assets/images/machinelearning7/screen-shot-2022-06-12-at-4.06.45-pm-1244x866.webp)
*I uploaded the csv file (minimum size is 1000 rows)*

![](assets/images/machinelearning7/screen-shot-2022-06-12-at-4.06.57-pm-1244x866.webp)
*I confirmed the data was imported*

![](assets/images/machinelearning7/screen-shot-2022-06-12-at-4.10.36-pm-1241x864.webp)
*I confirmed AutoML detected 9 columns*

![](assets/images/machinelearning7/screen-shot-2022-06-12-at-4.11.19-pm-1247x860.webp)
*I selected "Outcome" as the Target column*

![](assets/images/machinelearning7/screen-shot-2022-06-12-at-4.11.54-pm-1241x862.webp)
*I trained the AutoML model*

![](assets/images/machinelearning7/screen-shot-2022-06-12-at-4.12.20-pm-1238x916.webp)
*I specified a budget of one hour*

![](assets/images/machinelearning7/screen-shot-2022-06-12-at-4.12.31-pm-1241x858.webp)
*I confirmed training had started*

![](assets/images/machinelearning7/screen-shot-2022-06-12-at-4.58.14-pm-1241x904.webp)
*I monitored training progress*

![](assets/images/machinelearning7/screen-shot-2022-06-12-at-5.00.00-pm-1243x910.webp)
*I confirmed training completed*

![](assets/images/machinelearning7/screen-shot-2022-06-12-at-5.01.25-pm-1354x1310.webp)
*I reviewed the Confusion matrix (the true positives. false positives, true negatives and false negatives)*

![](assets/images/machinelearning7/screen-shot-2022-06-12-at-5.02.29-pm-1351x1325.webp)
*I reviewed the Feature importance summary*

![](assets/images/machinelearning7/screen-shot-2022-06-12-at-5.03.32-pm-1367x330.webp)
*I deployed the model to the cloud*

![](assets/images/machinelearning7/screen-shot-2022-06-12-at-5.03.43-pm-1061x363.webp)
*I clicked the DEPLOY button*

![](assets/images/machinelearning7/screen-shot-2022-06-12-at-5.01.25-pm-1354x1310.webp)
*I confirmed the deployment completed*

![](assets/images/machinelearning7/screen-shot-2022-06-12-at-5.34.27-pm-1366x1319.webp)
*I entered test data and asked the model to predict the "Outcome" value*