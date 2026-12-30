---
title: "How much does noise weaken a collider effect?"
short: "Measurement noise"
date: 2026-12-06
genre: "research"
tags: ["Collider","SCM","Conditional independence"]
series: ["Graphical models"]
description: "A conditional covariance calculation for a noisy sum."
example: true
draft: false
---

Take independent standard normal variables $X,Y$ and observe their noisy sum $W=X+Y+U$. The independent normal error $U$ has mean zero and variance $\tau^2$.

## Varying the error variance

The Gaussian conditional covariance formula gives

$$
\begin{aligned}
\operatorname{Cov}(X,Y\mid W)
 &=\operatorname{Cov}(X,Y)-\frac{\operatorname{Cov}(X,W)\operatorname{Cov}(W,Y)}{\operatorname{Var}(W)}\\
 &=-\frac{1}{2+\tau^2}.
\end{aligned}
$$

Increasing the error variance from zero to two halves the magnitude of the covariance from $1/2$ to $1/4$. The noisier observation carries less information about the original sum.

These numbers depend on the linear Gaussian model. A nonlinear measurement or dependent error requires a separate calculation.
