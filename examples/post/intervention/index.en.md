---
title: "When do conditional and interventional means differ?"
short: "Intervening"
date: 2026-12-02
genre: "study"
tags: ["SCM","DAG","Intervention","Confounding"]
series: ["Graphical models"]
description: "A linear example separates observation from intervention."
example: true
draft: false
---

Let $Z,U,V$ be independent standard normal variables. Consider this structural causal model.

$$
X=Z+U,\qquad Y=2X+Z+V.
$$

The common cause $Z$ affects both $X$ and $Y$. Observing a high value of $X$ gives us information about $Z$.

## Observation

By symmetry of $Z$ and $U$ and the equation $X=Z+U$, we have $\mathbb E[Z\mid X=x]=x/2$. Thus

$$
\mathbb E[Y\mid X=x]=2x+\tfrac{x}{2}.
$$

## Intervention

Replacing the first equation with $X:=x$ leaves $Z$ at its original mean of zero. The result is $\mathbb E[Y\mid\operatorname{do}(X=x)]=2x$.

The common cause contributes an extra $1/2$ to the observational slope. Writing down which equation changes under intervention makes the difference visible.
