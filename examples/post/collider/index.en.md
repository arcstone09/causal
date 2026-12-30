---
title: "Does observing a sum destroy independence?"
short: "Collider test"
date: 2026-12-04
genre: "research"
tags: ["Collider","DAG","Conditional independence","d-separation"]
series: ["Graphical models"]
description: "Computing conditional covariance at a collider."
example: true
draft: false
---

Let $X,Y$ be independent standard normal variables and $S=X+Y$. The sum is a collider. Once the sum is fixed, an increase in one component requires an equal decrease in the other.

## Calculation

Define $D=X-Y$. The pair $(S,D)$ is jointly normal with zero covariance, so its components are independent. Substituting $X=(S+D)/2$ and $Y=(S-D)/2$ gives

$$
\operatorname{Cov}(X,Y\mid S)
=-\frac{1}{4}\operatorname{Var}(D)
=-\frac{1}{2}.
$$

## Reproduction

Subtract the conditional mean $S/2$ from each component and compute the sample covariance of the residuals. The conditional covariance is constant in $S$ here, so the estimate approaches $-0.5$.

```python
import numpy as np
rng = np.random.default_rng(42)
x, y = rng.standard_normal((2, 100_000))
s = x + y
print(np.cov(x - s/2, y - s/2)[0, 1])
```

A follow-up question is how much independent measurement noise in $S$ attenuates the negative covariance.
