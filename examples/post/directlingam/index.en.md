---
title: "Why DirectLiNGAM compares residuals"
short: "DirectLiNGAM"
date: 2026-12-05
genre: "review"
tags: ["LiNGAM","Non-Gaussianity","Residual independence"]
series: ["Causal discovery"]
description: "Why correlations alone cannot distinguish the two regression directions."
example: true
draft: false
---

Center $X$ and $Y$. The population residual from regressing $Y$ on $X$ is

$$
r_Y^{(X)}=Y-\frac{\operatorname{Cov}(X,Y)}{\operatorname{Var}(X)}X.
$$

For a positive predictor variance, the residual has zero covariance with the predictor by construction. Reversing the regression preserves this property.

## Beyond zero correlation

If $Y=aX+\epsilon_Y$ and $X$ is independent of the disturbance, the population residual $r_Y^{(X)}$ equals $\epsilon_Y$. In the reverse direction the same independence need not hold.

[The DirectLiNGAM paper](https://www.jmlr.org/papers/v12/shimizu11a.html) uses this distinction to find exogenous variables and remove their effects in sequence. This argument relies on the linear acyclic structure and assumptions about the disturbances.
