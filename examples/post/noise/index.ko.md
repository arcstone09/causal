---
title: "측정 오차가 충돌점의 영향을 얼마나 줄일까?"
short: "측정 오차"
date: 2026-12-06
genre: "research"
tags: ["Collider","SCM","Conditional independence"]
series: ["Graphical models"]
description: "합에 독립적인 잡음을 더한 뒤 조건부 공분산이 변하는 양을 계산합니다."
example: true
draft: false
---

독립인 표준정규변수 $X,Y$의 합을 오차가 있는 관측값 $W=X+Y+U$로 기록하자. $U$는 두 변수와 독립이고 평균 0, 분산 $\tau^2$인 정규변수다.

## 오차의 크기를 바꾸기

결합정규분포의 조건부 공분산 공식을 적용하면

$$
\begin{aligned}
\operatorname{Cov}(X,Y\mid W)
 &=\operatorname{Cov}(X,Y)-\frac{\operatorname{Cov}(X,W)\operatorname{Cov}(W,Y)}{\operatorname{Var}(W)}\\
 &=-\frac{1}{2+\tau^2}.
\end{aligned}
$$

오차 분산을 0에서 2로 늘리면 음의 공분산의 절댓값이 $1/2$에서 $1/4$로 줄어든다. 잡음이 커지면서 관측값이 원래 합에 대해 알려 주는 정보가 줄어든 결과다.

이 수치는 선형 정규모형에서 계산한 값이다. 비선형 측정이나 종속된 오차에서는 별도의 계산이 필요하다.
