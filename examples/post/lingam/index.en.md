---
title: "The role of non-Gaussianity in LiNGAM"
short: "LiNGAM paper"
date: 2026-12-03
genre: "review"
tags: ["LiNGAM","SCM","DAG","Non-Gaussianity"]
series: ["Causal discovery"]
description: "A short reading of the identification assumptions in Shimizu et al. (2006)."
example: true
draft: false
---

[Shimizu et al. (2006)](https://www.jmlr.org/papers/v7/shimizu06a.html) ask how much of a linear acyclic model can be recovered from observational data.

## A mixture of independent components

Center the variables and write $\mathbf x=B\mathbf x+\mathbf e$. Acyclicity means that in a causal ordering, $B$ is strictly lower triangular. We can therefore write

$$
\mathbf x=(I-B)^{-1}\mathbf e.
$$

Each observation is a linear mixture of independent disturbances. This is the connection to independent component analysis.

## Why the assumptions matter

If all disturbances are Gaussian, orthogonal rotations of whitened data preserve the distribution. Independence alone cannot determine the axes. The paper works with independent non-Gaussian disturbances, linearity, acyclicity, and no hidden common causes.

Before applying the model, ask whether an unmeasured common cause could make the disturbances dependent.
