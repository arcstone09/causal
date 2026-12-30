---
title: "Reading paths with d-separation"
short: "Reading paths"
date: 2026-12-01
genre: "study"
tags: ["DAG","d-separation","Conditional independence"]
series: ["Graphical models"]
description: "How conditioning changes three paths with the same middle variable."
example: true
draft: false
---

What can $X$ tell us about $Y$ when we already know $Z$? The arrows at the middle variable change the answer.

## A mediator or a common cause

In $X\to Z\to Y$, $Z$ is a mediator. In $X\leftarrow Z\to Y$, it is a common cause. Conditioning on $Z$ blocks the only path in both graphs. If the distribution is Markov with respect to the corresponding DAG, then

$$
X\mathrel{\perp\!\!\!\perp}Y\mid Z.
$$

## Two arrows meet

In $X\to Z\leftarrow Y$, the middle variable is a collider. The path starts out blocked. Conditioning on the collider or a descendant opens it. An open path alone does not guarantee dependence.

In a larger graph, check **every path** between the variables. Blocking a single path may leave others open.

[Further reading · DAGitty, d-Separation Without Tears](https://www.dagitty.net/learn/dsep/index.html)
