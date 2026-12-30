---
title: "LiNGAM에서 비가우스성이 하는 일"
short: "LiNGAM 논문"
date: 2026-12-03
genre: "review"
tags: ["LiNGAM","SCM","DAG","Non-Gaussianity"]
series: ["Causal discovery"]
description: "Shimizu 외(2006)가 방향을 식별하기 위해 둔 가정을 살펴봅니다."
example: true
draft: false
---

[Shimizu 외의 2006년 논문](https://www.jmlr.org/papers/v7/shimizu06a.html)은 관측 자료에서 선형 비순환 모형의 방향을 어디까지 알아낼 수 있는지 묻는다.

## 독립 성분으로 다시 쓰기

변수의 평균을 제거하고 모형을 $\mathbf x=B\mathbf x+\mathbf e$로 두자. 비순환성이 있으면 원인부터 순서대로 변수를 배열했을 때 $B$는 엄격한 하삼각행렬이 된다. 따라서

$$
\mathbf x=(I-B)^{-1}\mathbf e.
$$

관측값이 독립적인 오차 성분들의 선형 결합으로 표현된다. 이 형태가 독립 성분 분석과의 접점이다.

## 가정이 중요한 이유

오차가 모두 가우스라면 백색화한 자료의 분포가 직교 회전에 대해 변하지 않아 독립성만으로 축을 정하기 어렵다. 논문은 독립적인 비가우스 오차와 선형성, 비순환성, 숨은 공통 원인이 없다는 조건을 바탕으로 이 문제를 다룬다.

데이터에 적용하기 전에 먼저 측정하지 못한 공통 원인이 오차의 독립성을 깨뜨릴 수 있는지 검토해야 한다.
