---
title: Credit Card Fraud Detection MLOps
summary: A containerized service for scoring credit card transactions, monitoring drift, and updating fraud models while the API is running.
technologies: [Python, FastAPI, XGBoost, SQLite, Docker, n8n]
order: 3
image:
  src: /assets/fraud-reload-preview.webp
  alt: Scatter plot of prediction latency during the model reload experiment.
  width: 512
  height: 254
---

## Problem and audience

Engineers operating a fraud model need to notice changes in transaction features and keep serving predictions when they deploy a new model. This project explores both tasks using simulated credit card traffic.

## What I built

I built a FastAPI service that returns fraud predictions and stores prediction logs and request metrics in SQLite. I added statistical checks for feature drift and changes in the predicted fraud rate. Docker Compose runs the API alongside n8n. The n8n workflows schedule monitoring and automate model downloads and reloads.

## Engineering decision

I validate each candidate model against the API’s feature contract and run a sample prediction before switching to it. If validation fails, the API retains the active model. The service can update a model without restarting the API process.

## Verification

In one recorded load test, all 960 prediction requests returned HTTP 200 while the API switched from one model version to another. The reload request took about 180 ms. In separate monitoring runs of 1,000 samples each, the normal simulation produced no alert and the drift simulation produced a critical alert for changes in three priority features.

<figure>
  <img src="/assets/fraud-reload.png" alt="Prediction latency before and after the model reload, with 960 successful requests and zero failures." width="2180" height="1080" loading="lazy">
  <figcaption>The recorded load test shows prediction latency in milliseconds over time. The dashed orange line marks the model reload.</figcaption>
</figure>

[View the source](https://github.com/Awee3/fraud_deploy) · [Run the local demo](https://github.com/Awee3/fraud_deploy#example-end-to-end-workflow) · [Browse the recorded test results](https://github.com/Awee3/fraud_deploy/tree/main/tests/results)
