---
title: "From Graphs to Distributions"
short: "From G to D"
date: "2026-12-31"
genre: study
tags: ["Graphical Model", "Probabilistic Modeling", "Graph Theory", "Independence Theory", "Probability Model"]
series: [Probabilistic Modeling]
description: "시험 점수를 알면 공부량이 언제 유용해질까? 같은 네 변수를 DAG와 무방향 그래프로 표현하고, 조건부 독립성과 결합분포가 어떻게 연결되는지 살펴본다."
coverAlt: "청록색 구슬이 이룬 격자에서 사선으로 잘린 단면의 구슬만 금빛으로 빛나는 모습"
draft: false
toc: true
typora-copy-images-to: ./images
---



# Conditional Independence in Graphical Models

[Graphical Models at a Glance](../graphical-model-01/index.ko.md)에서 공부 시간, 시험 점수, 합격 여부를 가지고 다음과 같은 이야기를 했다. 시험 점수를 이미 알고 있다면 공부 시간을 추가로 알아도 합격 여부에 관한 정보가 더 생기지 않는다고 하자. 이때 세 확률변수의 결합분포를 분해하는 과정에서 조건으로 들어가 있던 공부 시간을 하나 지울 수 있었다.

이번에는 시험지를 두 종류 만들어서 학생들에게 무작위로 나누어 주었다고 해 보자. 학생이 공부를 많이 했는지를 알고 싶은데, 이 학생이 쉬운 시험지를 받았다는 정보를 얻었다. 이게 무슨 도움이 될까? 공부를 다 하고 시험장에 들어와서 시험지를 뽑았으니 별 도움이 되지 않을 것 같다.

그런데 이 학생이 **시험을 잘 봤다는 사실을 이미 알고 있었다면** 어떨까? 어려운 시험지를 받고도 좋은 점수를 받은 학생과 쉬운 시험지를 받고 좋은 점수를 받은 학생에 대해 공부를 많이 했을 확률을 똑같이 계산해도 될까?

앞에서는 시험 점수를 알려 주었더니 다른 정보가 필요 없어졌다. 이번에는 시험 점수를 알려 주었더니 쓸모없던 정보가 유용해질 것 같다. 두 현상을 하나의 그래프에서 확인해 보자.

## Probabilistic Modeling

첫 글에서 Graphical Model 연구를 *Modeling*, *Learning*, *Inference*, *Statistical Theory*로 구분했다. 이 글에서 공부할 부분은 그중 **Modeling 안의 Probabilistic Modeling**이다. 앞 글의 분류도에서 이 아래에 나란히 놓았던 세 항목을 다시 가져오자.

| 구분 | 이 글에서 다룰 질문 |
| --- | --- |
| Graph Theory | 어느 노드들이 연결되어 있고, 어떤 조건에서 경로가 차단되는가? |
| Independence Theory | 경로가 차단된다는 사실과 확률변수들의 조건부 독립성은 어떻게 연결되는가? |
| Probability Models | 그래프가 요구하는 독립성을 만족하는 결합분포를 어떻게 구성하는가? |

가령 Bayesian Network 하나를 설명하는 데도 세 가지가 다 필요하다. DAG는 첫 번째, Markov Property는 두 번째, Bayesian Network는 세 번째에 해당한다. 어느 대상에 관해 이야기하고 있는지를 구분하면서 읽으면 좋겠다.

### Random Variables and Graphs

확률벡터 $X=(X_1,\ldots,X_p)$의 결합확률분포를 $P=\mathcal L(X)$라고 하자. $\mathcal L$은 확률변수의 분포(Law)를 나타낸다. 확률변수 하나에 노드 하나를 대응시켜 그래프 $G=(V,E)$를 그린다. $V=\{1,\ldots,p\}$는 노드의 집합이고 $E$는 간선의 집합이다.

노드의 부분집합 $S\subseteq V$에 대해 $X_S=(X_j)_{j\in S}$라고 쓰자. 예를 들어 $S=\{1,3\}$이면 $X_S=(X_1,X_3)$이고, $x_S=(x_1,x_3)$은 관측한 값이다. 예시에서는 매번 $X_A$라고 쓰는 대신 노드의 이름인 $A$를 그에 대응하는 확률변수의 이름으로도 사용하겠다.

![공부량 A와 시험지 B에서 점수 C로, 점수 C에서 합격 여부 D로 향하는 DAG](./images/exam-dag.svg)

앞의 예시에서 노드 네 개를 다음과 같이 정했다.

| 변수 | 의미 | 값이 1인 경우 |
| --- | --- | --- |
| $A$ | 공부량 | 공부를 많이 했다 |
| $B$ | 무작위로 배정받은 시험지 | 쉬운 시험지를 받았다 |
| $C$ | 시험 점수 구간 | 고득점을 했다 |
| $D$ | 최종 합격 여부 | 합격했다 |

계산을 간단히 하기 위해 점수를 두 구간으로 나눴다. 고득점 여부에 따라 합격할 확률이 달라지고, 같은 점수 구간 안에서는 공부량과 시험지 종류가 합격 확률에 추가로 영향을 주지 않는 가상의 전형을 생각하자.

$A\to C$에서 $A$를 $C$의 부모(Parent), $C$를 $A$의 자식(Child)이라고 한다. 화살표를 따라 한 번 이상 이동해서 도달할 수 있는 노드는 자손(Descendant), 거꾸로 거슬러 올라가 만나는 노드는 조상(Ancestor)이다. 예를 들어

$$
\begin{aligned}
\operatorname{pa}(C)&=\{A,B\},& \operatorname{ch}(C)&=\{D\},\\
\operatorname{pa}(D)&=\{C\},& \operatorname{de}(A)&=\{C,D\}.
\end{aligned}
$$

두 노드가 간선 하나로 연결되어 있으면 인접(Adjacent)한다고 한다. **경로(Path)**를 찾을 때는 화살표의 방향과 무관하게 인접한 노드를 따라가면 된다. $A,C,B$는 경로를 이룬다. 이 중 이동 방향과 화살표 방향이 매번 일치하는 경로를 Directed Path라고 한다. $A,C,D$는 Directed Path를 이룬다.

방향을 따라 출발한 노드로 돌아오는 Directed Cycle이 없는 유향 그래프가 ***Directed Acyclic Graph(DAG)***이다. 이 정의에 확률이나 인과관계에 관한 이야기가 있었는가? 아직은 Graph Theory에 해당하는 이야기를 했을 뿐이다.

### Conditional Independence

확률분포 쪽에서도 준비할 것이 있다. $p$를 확률질량함수(pmf) 또는 확률밀도함수(pdf)를 나타내는 기호로 사용하자. $p(a,b,c)$에서 관심 없는 $B$를 없애려면 이산형에서는 $b$에 대해 합하고 연속형에서는 적분한다. 이렇게 얻은 주변분포로부터 조건부분포를 구할 수 있다.

$$
p(a,c)=\sum_b p(a,b,c),\qquad p(a\mid c)=\frac{p(a,c)}{p(c)}.
$$

이하 조건부확률의 비를 쓸 때는 분모가 양수인 경우를 생각한다. 연속형에서 조건부분포에 관한 등식은 해당 분포에 대해 거의 모든 값에서 성립하는 것으로 이해하자.

> [!Definition] Conditional Independence
> $C$의 값이 주어졌을 때 $A,B$의 결합분포가 각각의 조건부분포의 곱으로 분해되면 $A$와 $B$는 $C$가 주어졌을 때 조건부 독립이라고 한다.
>
> $$
> A\perp\!\!\!\perp B\mid C
> \quad\Longleftrightarrow\quad
> p(a,b\mid c)=p(a\mid c)p(b\mid c).
> $$

오른쪽을 $p(b\mid c)$로 나누어 보자. $p(a\mid b,c)=p(a\mid c)$가 된다. 이번에는 $p(a\mid c)$로 나누면 $p(b\mid a,c)=p(b\mid c)$가 된다. 따라서 *추가로 관측했을 때 정보가 더 생기는가?* 라는 질문은 조건부분포 전체가 달라지는지를 묻는 말이다. 평균만 같아서는 부족하다.

이제 두 질문을 구분할 수 있다. $A\perp\!\!\!\perp B$일 때 $A\perp\!\!\!\perp B\mid C$도 성립할까? 반대로 $A\perp\!\!\!\perp D\mid C$이면 $A\perp\!\!\!\perp D$도 성립할까? 어느 쪽도 일반적으로 보장되지 않는다. 위 그래프를 이용해 두 경우를 모두 살펴보자.

## Directed Graphical Models

### DAG Factorization

확률의 연쇄법칙(Chain Rule)에 의해 다음은 언제나 성립한다.

$$
p(a,b,c,d)=p(a)p(b\mid a)p(c\mid a,b)p(d\mid a,b,c).
$$

그런데 시험지를 무작위로 배정했고 점수 구간이 같으면 합격 확률도 같다고 가정했다. 따라서 다음 두 부분을 간단히 할 수 있다.

$$
\begin{aligned}
p(b\mid a)&=p(b),\\
p(d\mid a,b,c)&=p(d\mid c).
\end{aligned}
$$

대입하면

$$
\boxed{p(a,b,c,d)=p(a)p(b)p(c\mid a,b)p(d\mid c)}
$$

를 얻는다. 이제 그림과 비교해 보자. 각 확률변수에 대해 조건으로 남아 있는 변수들이 정확히 그 노드의 부모이다. $D$ 입장에서는 조상이 셋인데 부모인 $C$ 하나만 남았다.

> [!Definition] DAG Factorization
> 결합분포 $P$가 DAG $G$에 따라 다음과 같이 분해되면 $P$가 $G$에 따라 factorize된다고 한다.
>
> $$
> p(\mathbf x)=\prod_{j=1}^p p(x_j\mid x_{\operatorname{pa}_G(j)}).
> $$
>
> 부모가 없는 노드의 인자는 주변분포 $p(x_j)$이다. DAG와 이러한 국소 조건부분포(Local Conditional Distribution)들로 결합분포를 표현한 모형이 Bayesian Network이다.

여기서 한 번쯤 생각해 볼 만한 문제가 있다. 내가 마음대로 그래프를 그려 놓고 그에 맞춰 조건부분포들을 곱하면 되는데, 어떤 분포가 이 그래프에 따라 factorization된다는 걸 굳이 확인해야 할 일이 있을까?

**① 결합분포가 먼저 주어진 경우.** 이미 알고 있는 $p(a,c,d)$를 $A\to C\to D$로 표현해 보자. 연쇄법칙의 마지막 인자 $p(d\mid a,c)$에서 $a$를 지워도 되는지 확인해야 한다. 실제 분포에서 $A\perp\!\!\!\perp D\mid C$가 성립하지 않으면 이 DAG는 그 분포를 표현하지 못한다. 예를 들어 합격 전형에서 공부 시간을 따로 평가한다면 $A\to D$까지 들어간 모형을 고려할 수 있다.

**② DAG가 먼저 주어진 경우.** 이제 $p(a,c,d)$를 모른다고 하자. $A\to C\to D$를 그린 뒤 $p(a),p(c\mid a),p(d\mid c)$를 각각 정한다. 이때는 세 함수를 곱해서 새로운 결합분포를 만들고 있다. 오히려 궁금한 점은 *각각을 자유롭게 정하고 곱한 함수가 정말 적분해서 1이 되는가?* 이다.

### Topological Ordering and Normalization

DAG에는 모든 부모가 자신의 자식보다 앞서도록 노드들을 나열하는 순서가 존재한다. 이를 ***Topological Ordering(위상순서)***이라고 한다. 위 그래프에서는 $(A,B,C,D)$와 $(B,A,C,D)$ 모두 가능하다.

왜 이런 순서가 항상 존재할까? 유한한 DAG에서 부모가 없는 노드가 하나도 없다면, 아무 노드에서나 부모를 계속 찾아 올라갔을 때 언젠가 이미 만났던 노드를 다시 만나게 된다. 그러면 Directed Cycle이 생긴다. 따라서 부모가 없는 노드를 하나 골라 맨 앞에 두고 제거할 수 있다. 남은 그래프도 DAG이므로 같은 과정을 반복하면 된다.

> [!Theorem] 국소 조건부분포의 곱
> 유한한 DAG에서 각 노드에 대해 부모의 값이 주어졌을 때 유효한 조건부분포를 하나씩 지정하자. 이들의 곱은 별도의 정규화 상수 없이 결합확률분포가 된다.

> [!Proof]
> 각 인자가 음이 아니므로 전체 합 또는 적분이 1임을 보이면 충분하다. 앞의 예시에서 위상순서를 거꾸로 따라가 보자.
>
> $$
> \begin{aligned}
> &\sum_{a,b,c}p(a)p(b)p(c\mid a,b)
> \underbrace{\sum_d p(d\mid c)}_{1}\\
> &=\sum_{a,b}p(a)p(b)
> \underbrace{\sum_c p(c\mid a,b)}_{1}\\
> &=\sum_a p(a)\sum_b p(b)=1.
> \end{aligned}
> $$
>
> 일반적인 위상순서를 $(v_1,\ldots,v_p)$라고 하자. 마지막 노드 $v_p$는 자식이 없으므로 $x_{v_p}$가 등장하는 인자는 자신의 조건부분포 하나뿐이다. 그 변수를 적분하면 해당 인자가 사라지고 $v_p$를 제거한 DAG의 곱이 남는다. 같은 논리를 $v_{p-1}$부터 $v_1$까지 적용하면 마지막에 1이 남는다.

부모부터 적분하려고 하면 왜 불편할까? $a$가 $p(a)$에도 있고 $p(c\mid a,b)$에도 들어 있기 때문이다. 이때 $a$에 대해 $p(a)$만 적분해 버릴 수는 없다. **표본을 생성할 때는 부모부터, 전체 질량이 1인지 확인할 때는 자식부터** 처리하면 되는 이유다.

여기까지는 각 화살표에 인과적 의미를 부여하지 않아도 성립한다. 같은 분포를 다른 순서로 분해할 수도 있다. 화살표를 따라 실제로 어떤 인과 메커니즘이 작동하는가는 첫 글에서 구분했던 *Causal Modeling*의 문제이다.


### Chain, Fork, and Collider

앞에서는 변수가 네 개밖에 없어서 결합분포를 써 놓고 필요 없는 변수를 직접 합해 버릴 수 있었다. 변수가 100개라도 독립성을 하나 확인할 때마다 이 계산을 해야 할까? 첫 글에서 그래프라는 수학적 객체를 도입하는 이유로 들었던 것이 바로 이 문제다. 확률의 계산을 경로에 관한 문제로 바꿔 보자.

![세 노드의 경로에서 가운데 M이 각각 매개점, 공통 부모, 충돌점인 세 구조](./images/three-paths.svg)

경로에서 연속된 세 노드 $X,M,Y$를 보자. 가운데 노드 $M$을 기준으로 간선 두 개의 방향을 확인한다.

**Chain.** $X\to M\to Y$라면 $p(x,m,y)=p(x)p(m\mid x)p(y\mid m)$이다. $m$을 알고 나서 $x$를 추가로 알려 주어도 $Y$의 조건부분포는 달라지지 않는다. 화살표 두 개를 모두 뒤집어도 $X\perp\!\!\!\perp Y\mid M$은 똑같이 성립한다.

**Fork.** $X\leftarrow M\to Y$라면 $p(x,m,y)=p(m)p(x\mid m)p(y\mid m)$이다. 양변을 $p(m)$으로 나누면 곧바로 조건부 독립성의 정의가 나온다. Chain과 마찬가지로 $M$에 조건을 주면 이 경로가 차단된다.

**Collider.** $X\to M\leftarrow Y$라면 $p(x,m,y)=p(x)p(y)p(m\mid x,y)$이다. 이번에는 $m$에 대해 합해 보자.

$$
p(x,y)=p(x)p(y)\sum_m p(m\mid x,y)=p(x)p(y).
$$

아무 조건도 주지 않은 상태에서 이미 독립이다. 오히려 $M=m$을 고정하면

$$
p(x,y\mid m)=\frac{p(x)p(y)p(m\mid x,y)}{p(m)}
$$

이 되어 $x,y$가 함께 들어간 인자가 그대로 남는다. 이 인자가 두 변수 사이에 어떤 의존성을 만들어 내는지 계산해 보자.

### Explaining Away

처음에 설정한 전형으로 돌아오자. $A,B$는 독립이고 각각 $\operatorname{Bernoulli}(1/2)$를 따른다고 하자. 고득점 확률은 다음과 같이 정하겠다.

| 공부량 $A$ | 쉬운 시험지 $B$ | $P(C=1\mid A,B)$ |
| :---: | :---: | ---: |
| 0 | 0 | 0.1 |
| 0 | 1 | 0.7 |
| 1 | 0 | 0.7 |
| 1 | 1 | 0.9 |

$D$를 관측하지 않았으므로 $\sum_d p(d\mid c)=1$이고 앞의 세 변수만 가지고 계산하면 된다. 네 경우가 각각 $1/4$의 확률로 발생하므로 고득점자 안에서 네 집단의 상대적인 크기는 $1,7,7,9$이다.

> [!Example] 고득점자 24명이 있다면
> 네 집단의 비율이 위 가중치와 정확히 같은 고득점자 24명을 생각하자. 공부를 많이 한 학생은 $7+9=16$명이다. 이제 시험지가 쉬웠다는 정보를 추가로 받으면 비교 대상이 쉬운 시험지를 받은 $7+9=16$명으로 바뀌고, 그중 공부를 많이 한 학생은 9명이다.
>
> $$
> \begin{aligned}
> P(A=1\mid C=1)&=\frac{16}{24}=\frac23,\\
> P(A=1\mid B=1,C=1)&=\frac9{16}.
> \end{aligned}
> $$

고득점자라는 정보를 얻기 전에는 두 확률 $P(A=1)$과 $P(A=1\mid B=1)$이 모두 $1/2$이었다. 그런데 고득점자 중에서 쉬운 시험지를 받았음을 알게 되면 공부를 많이 했을 확률이 약 $66.7\%$에서 $56.3\%$로 낮아진다. 고득점을 설명할 수 있는 다른 이유를 하나 더 알게 되었기 때문이다. 이를 ***Explaining Away***라고 한다. Collider에 조건을 주어서 생긴 의존성을 해석할 때 주의해야 하는 이유이기도 하다.

그런데 누가 점수는 알려 주지 않고 합격했다는 사실만 알려 주었다고 하자. $C$를 직접 관측한 적이 없으니 다시 독립일까? 고득점자의 합격 확률이 $0.8$, 나머지 학생의 합격 확률이 $0.2$라면

$$
\begin{aligned}
P(D=1\mid a,b)
&=\sum_c P(D=1\mid c)p(c\mid a,b)\\
&=0.2+0.6\,P(C=1\mid a,b).
\end{aligned}
$$

따라서 합격자 안에서 네 집단의 상대적인 크기는 $26,62,62,74$이다. 합격자 전체와 합격자 중 쉬운 시험지를 받은 집단에서 공부를 많이 했을 확률을 비교하면

$$
\begin{aligned}
P(A=1\mid D=1)&=\frac{136}{224}=\frac{17}{28},\\
P(A=1\mid B=1,D=1)&=\frac{74}{136}=\frac{37}{68}.
\end{aligned}
$$

이번에도 두 값이 다르다. $C$의 자손인 $D$를 관측하는 것만으로도 $A$와 $B$ 사이에 의존성이 생겼다.

### Active Path and d-Separation

이제 세 노드에서 관찰한 규칙을 임의의 길이의 경로로 확장할 수 있다. 경로상에서 양쪽 화살표의 머리가 한 노드에서 만나면 그 노드를 Collider, 그 외의 중간 노드를 Non-collider라고 한다.

처음 그림을 다시 보면 $A\to C\to D$에서 $C$는 Non-collider이고, $A\to C\leftarrow B$에서 $C$는 Collider이다. **한 노드가 Collider인지는 어떤 경로를 보고 있는가에 따라 달라진다.** $C$를 관측했을 때 공부량과 합격 여부 사이의 경로는 닫히고, 공부량과 시험지 사이의 경로는 열리는 이유이다.

> [!Definition] Active Path
> 양 끝점을 포함하지 않는 조건집합 $S$를 주었을 때 경로 $\pi$가 다음 두 조건을 모두 만족하면 active하다고 한다.
>
> 1. $\pi$ 위의 모든 Non-collider $j$에 대해 $j\notin S$이다.
> 2. $\pi$ 위의 모든 Collider $j$에 대해 $(\{j\}\cup\operatorname{de}(j))\cap S\ne\varnothing$이다.
>
> 하나라도 만족하지 못하면 그 경로는 blocked되었다고 한다.

가령 $A\to B\to C\leftarrow D$라는 경로가 있고 $C\to E$가 추가로 있다고 하자. 이 경로가 열리려면 $B\notin S$이고 $C,E$ 중 적어도 하나가 $S$에 속해야 한다. $E$만 관측하면 열리고 $B,E$를 같이 관측하면 다시 닫힌다. 경로 위에 없는 노드도 이 판단에 관여한다.

> [!Definition] d-Separation
> DAG $G$의 서로소인 세 노드 집합 $U,W,S$에 대하여 $U$에서 $W$로 가는 **모든 경로**가 $S$에 의해 차단되면 $U\perp_G^d W\mid S$라고 쓴다. 경로가 하나라도 열려 있으면 d-connected라고 한다.

특히 $U\perp_G^d W\mid S$에는 확률변수가 등장하지 않는다. 그래프 하나와 집합 세 개만 주어지면 참인지 거짓인지 판정할 수 있다. 이 사실로부터 $X_U\perp\!\!\!\perp X_W\mid X_S$라는 확률분포의 성질을 결론 내려도 되는 근거가 다음에 나올 Markov Property이다.

### Directed Markov Properties

부모를 알려 주면 그 노드에 관한 다른 정보는 모두 필요 없어질까? $C$의 부모인 공부량과 시험지 종류를 안다고 하자. 여기에 합격 여부를 추가로 알려 주면 고득점 확률은 달라질 수 있다. 합격 여부는 $C$의 자손이다. 따라서 부모를 관측했을 때 무시할 수 있는 변수들의 범위를 정확히 써야 한다.

> [!Definition] Directed Local Markov Property
> $\operatorname{nd}(i)=V\setminus(\{i\}\cup\operatorname{de}(i))$를 노드 $i$ 자신을 제외한 비자손 노드 집합이라고 하자. 모든 $i$에 대해 다음이 성립한다.
>
> $$
> X_i\perp\!\!\!\perp X_{\operatorname{nd}(i)\setminus\operatorname{pa}(i)}
> \mid X_{\operatorname{pa}(i)}.
> $$

예를 들어 $D$의 비자손은 $\{A,B,C\}$이고 부모가 $\{C\}$이므로 $D\perp\!\!\!\perp(A,B)\mid C$이다. Local은 개별 노드를 기준으로 한 성질이라는 뜻이다.

> [!Definition] Directed Global Markov Property
> 모든 서로소인 $U,W,S$에 대해 그래프에서 d-separation이 성립하면 분포에서 해당 조건부 독립성이 성립한다.
>
> $$
> U\perp_G^d W\mid S
> \quad\Longrightarrow\quad X_U\perp\!\!\!\perp X_W\mid X_S.
> $$

> [!Theorem] Equivalence of Markov Properties for DAGs
> 주어진 DAG $G$와 분포 $P$에 대해 다음 세 조건은 동치이다.
>
> $$
> \begin{aligned}
> &\text{DAG Factorization}\\
> \iff{}&\text{Local Markov Property}\\
> \iff{}&\text{Global Markov Property}.
> \end{aligned}
> $$

세 조건이 어떻게 연결되는지 확인해 보자.

**Global에서 Local로.** 노드 $i$와 부모가 아닌 비자손 $j$를 잇는 경로를 보자. $i$의 부모를 통해 출발하면 그 부모가 Non-collider이고 이미 조건으로 주어져 있으므로 경로가 차단된다. $i$의 자식을 통해 출발하면 어떨까? 화살표를 계속 따라가기만 해서는 비자손인 $j$에 도달할 수 없다. 처음으로 화살표가 마주치는 지점에 $i$의 자손인 Collider가 생긴다. 이 노드와 그 자손 중 $i$의 부모인 노드가 있다면 순환이 생긴다. 따라서 이 경로도 차단된다. 이제 Global Markov Property를 적용하면 된다.

**Local에서 Factorization으로.** 위상순서를 $(v_1,\ldots,v_p)$로 고정하고 연쇄법칙을 적용한다. $v_k$보다 앞에 있는 노드들은 모두 $v_k$의 비자손이고, 부모들은 전부 그 앞에 있다. 따라서 Local Markov Property로

$$
p(x_{v_k}\mid x_{v_1},\ldots,x_{v_{k-1}})
=p(x_{v_k}\mid x_{\operatorname{pa}(v_k)})
$$

를 얻는다. 이 등식을 모든 인자에 대입하면 DAG Factorization이다.

**Factorization에서 Global로.** 이 방향이 d-separation으로 읽은 독립성을 신뢰할 수 있다는 성질, 즉 Soundness에 해당한다. 증명의 핵심은 질문에 필요한 조상만 남기고, 한 인자 안에 함께 등장하는 변수들을 무방향 간선으로 연결하는 것이다. 왜 이런 작업을 하는지 이해하기 위해 무방향 그래프를 먼저 공부하고 글 뒤에서 이 방향을 마저 보이겠다.


## Undirected Graphical Models

### What If We Remove the Arrows?

$A\to C\to D$에서 방향을 지우면 $A-C-D$가 된다. $C$를 제거하면 $A,D$를 연결하는 경로가 사라진다. $C$가 주어졌을 때 $A$와 $D$가 조건부 독립이라는 사실을 이런 식으로도 표현할 수 있을 것 같다.

무방향 그래프 $H$에서 $S$와 그에 붙은 간선들을 제거했을 때 $U$와 $W$를 연결하는 경로가 하나도 남지 않으면 $S$가 $U,W$를 분리(Separate)한다고 정의한다. 이를 $U\perp_H W\mid S$라고 쓰자. Collider의 유무를 따질 필요가 없어졌다.

그렇다면 DAG에서도 처음부터 화살표를 다 지우고 이 규칙을 사용하면 되지 않을까?

![Chain은 방향을 지워도 가운데 노드가 양 끝을 분리하지만 Collider는 방향을 지우면 분리 관계가 달라진다](./images/drop-arrows.svg)

두 번째 줄에서 문제가 발생한다. $A\to C\leftarrow B$에서는 조건을 주지 않아도 $A,B$가 d-separated되어 있다. 방향을 지워 버리면 $A-C-B$가 되어 오히려 $C$를 조건으로 주었을 때 두 노드가 분리된다. 앞에서 $2/3$과 $9/16$을 비교해 본 분포는 이 무방향 그래프가 요구하는 조건부 독립성을 만족하지 않는다.

이번에는 무방향 그래프 자체를 이용해 확률분포를 표현해 보자. 첫 글의 *Probability Models*에 등장했던 ***Markov Random Field(MRF)***이다.

### Clique and Potential

무방향 그래프에는 부모라는 개념이 없다. 그렇다면 결합분포를 분해할 때 어느 변수들끼리 묶어야 할까?

![세 변수 A, B, C가 이루는 삼각형과 C, D가 이루는 간선이 C를 공유하는 무방향 그래프](./images/cliques.svg)

노드 집합 안의 모든 쌍이 서로 인접하면 그 집합을 ***Clique***라고 한다. 다른 더 큰 Clique에 포함되지 않는 Clique를 ***Maximal Clique***라고 한다. 위의 $\{A,B\}$는 Clique이지만 여기에 $C$를 추가할 수 있다. $\{C,D\}$에는 $A,B$ 어느 것도 추가할 수 없다. 따라서 Maximal Clique들을 모으면

$$
\mathcal C(H)=\big\{\{A,B,C\},\{C,D\}\big\}.
$$

크기가 2인 $\{C,D\}$도 Maximal Clique이다. Maximal이라는 말은 더 이상 확장할 수 없다는 뜻이다.

각 Maximal Clique $K$에 그 안의 변수들만을 입력으로 받는 음이 아닌 함수 $\psi_K(x_K)$를 하나씩 정의하자. 이를 ***Potential***이라고 한다. 해당 값의 조합에 상대적으로 얼마나 큰 가중치를 줄지를 결정하는 함수다.

> [!Definition] Clique Factorization
> 모든 Potential을 곱한 함수를 $\tilde p$라고 하고, 가능한 값 전체에 대해 이를 합하거나 적분한 값을 $Z$라고 하자.
>
> $$
> \tilde p(x)=\prod_{K\in\mathcal C(H)}\psi_K(x_K),\qquad
> Z=\sum_x\tilde p(x).
> $$
>
> $0<Z<\infty$이면 $p(x)=Z^{-1}\tilde p(x)$로 결합분포를 정의할 수 있다. $\tilde p$는 정규화 전의 Joint Kernel, $Z$는 정규화 상수(Normalizing Constant) 또는 Partition Function이다.

예를 들어 이진변수 네 개에 대해 $\psi_{ABC}$는 셋이 모두 같으면 5, 나머지는 1을 주자. $\psi_{CD}$는 둘이 같으면 3, 다르면 1을 준다. $\psi_{CD}$의 네 값을 더하면 8이다. Potential 하나가 확률분포일 필요는 없다.

열여섯 가지 경우를 전부 나열하는 대신 $c$를 고정해 보자. $a,b$에 대해 첫 번째 Potential을 합하면 $5+1+1+1=8$, $d$에 대해 두 번째 Potential을 합하면 $3+1=4$이다. 따라서

$$
\begin{aligned}
Z&=\sum_c\left(\sum_{a,b}\psi_{ABC}(a,b,c)\right)
\left(\sum_d\psi_{CD}(c,d)\right)\\
&=2\times8\times4=64.
\end{aligned}
$$

예를 들어 $p(1,1,1,1)=15/64$이다. 큰 합을 작은 합의 곱으로 바꿀 수 있었던 이유가 바로 인자에 등장하는 변수들의 범위가 제한되어 있었기 때문이다. 이미 정한 모형에서 이런 계산을 효율적으로 수행하는 문제로 넘어가면 첫 글의 *Inference* 중 *Probabilistic Inference*에 해당한다.

### Undirected Markov Properties

위 분포에서 $C=c$가 주어졌다고 하자. 그러면 두 Potential이 공유하는 변수가 고정된다.

$$
p(a,b,d\mid c)=
\frac{\psi_{ABC}(a,b,c)}{\sum_{a',b'}\psi_{ABC}(a',b',c)}
\frac{\psi_{CD}(c,d)}{\sum_{d'}\psi_{CD}(c,d')}.
$$

첫 번째 항은 $p(a,b\mid c)$이고 두 번째 항은 $p(d\mid c)$이다. 따라서 $(A,B)\perp\!\!\!\perp D\mid C$이다. 그림에서도 $C$를 지우면 $\{A,B\}$와 $\{D\}$가 서로 다른 연결성분에 속한다.

이것을 일반화하는 방법이 세 가지 있다. $N(i)$를 $i$에 인접한 노드들의 집합이라고 하자.

- **Pairwise Markov Property.** 인접하지 않은 두 노드는 나머지 모든 노드가 주어졌을 때 조건부 독립이다. 즉 $i,j$가 비인접이면 $X_i\perp\!\!\!\perp X_j\mid X_{V\setminus\{i,j\}}$이다.
- **Local Markov Property.** 자신의 이웃이 주어졌을 때 나머지와 조건부 독립이다. 즉 $X_i\perp\!\!\!\perp X_{V\setminus(\{i\}\cup N(i))}\mid X_{N(i)}$이다.
- **Global Markov Property.** $U\perp_H W\mid S$이면 $X_U\perp\!\!\!\perp X_W\mid X_S$이다.

일반적으로 다음 방향의 함의가 성립한다.

$$
\begin{aligned}
&\text{Clique Factorization}\\
\implies{}&\text{Global Markov Property}\\
\implies{}&\text{Local Markov Property}\\
\implies{}&\text{Pairwise Markov Property}.
\end{aligned}
$$

첫 번째 함의를 확인해 보자. $S$를 제거한 그래프에서 서로 다른 연결성분에 있는 두 노드는 한 Clique에 같이 들어갈 수 없다. 그랬다면 직접 연결되어 있었을 것이다. 따라서 $x_S$를 고정하면 각 인자는 많아야 하나의 연결성분에 속한 변수들에만 의존한다. 연결성분별로 인자를 모아 위에서처럼 각각 정규화하면 조건부분포가 곱으로 분해된다.

나머지 두 방향도 확인할 수 있다. 이웃 전체를 지우면 해당 노드가 고립되므로 Global에서 Local이 나온다. Local에서 서로 인접하지 않은 $i,j$를 택하자. 이웃을 알고 나면 다른 변수들을 **모두** 알려 주어도 $X_i$의 분포가 그대로이다. 그중 $X_j$만 빼고 나머지를 알려 줘도 마찬가지이므로 Pairwise가 나온다.

### Hammersley–Clifford Theorem

생각해 보면 한 그래프에 대응되는 확률모형을 정의하는 방법이 두 가지 생겼다.

1. 그래프가 요구하는 모든 조건부 독립성을 만족하는 분포를 모은다. 이 집합을 $\mathcal M(H)$라고 하자.
2. Clique Potential들의 곱으로 표현할 수 있는 모든 분포를 모은다. 이 집합을 $\mathcal F(H)$라고 하자.

방금 보인 것이 $\mathcal F(H)\subseteq\mathcal M(H)$이다. 그렇다면 조건부 독립성만 알려 줘도 그에 맞는 Potential들을 항상 찾아낼 수 있을까?

> [!Theorem] Hammersley–Clifford
> 전체 곱 공간 $\mathcal X=\prod_i\mathcal X_i$에서 결합확률질량함수 또는 결합밀도가 엄밀히 양수인 분포를 생각하자. 이때 무방향 그래프 $H$에 관한 Clique Factorization, Global, Local, Pairwise Markov Property는 모두 동치이다. 양수인 분포로 제한했다는 뜻으로 $+$를 붙이면 $\mathcal F_+(H)=\mathcal M_+(H)$이다.

가장 간단한 $A-C-D$에서 역방향을 직접 확인해 보자. $A\perp\!\!\!\perp D\mid C$를 안다면

$$
p(a,c,d)=\underbrace{p(a,c)}_{\psi_{AC}(a,c)}
\underbrace{p(d\mid c)}_{\psi_{CD}(c,d)}
$$

로 놓으면 된다. 이 경우에는 $Z=1$이다. 두 Clique의 주변분포를 그냥 곱하면 $p(c)$가 두 번 들어간다. 두 번째 인자로 $p(d\mid c)$를 사용한 이유다.

양수성 조건은 어디서 중요해질까? 서로 간선이 하나도 없는 세 노드에 $X=Y=Z$이고 공통값이 공정한 동전인 분포를 대응시켜 보자. 한 변수를 알면 나머지 두 변수의 값도 이미 고정되므로 $X\perp\!\!\!\perp Y\mid Z$를 비롯한 Pairwise Markov Property는 전부 만족한다. 그런데 $X$와 $Y$는 주변적으로 독립이 아니다. 빈 그래프에서 요구하는 Global Markov Property가 깨진다. 가능한 여덟 가지 값 중 질량을 갖는 값은 두 개뿐이다.

양수성이 없을 때에도 앞의 Chain처럼 분해할 수 있는 경우가 있다. 양수성 가정을 떼고 무조건 네 조건을 서로 바꾸어 쓸 수는 없다는 이야기다.


## Constructing a Valid Joint Distribution

지금까지는 $P$가 이미 주어져 있고 그 분포가 어느 그래프에 따라 분해되는가를 주로 살펴봤다. 이제 두 번째 관점으로 돌아가 보자. DAG에서는 부모가 주어졌을 때의 조건부분포를 하나씩 정하면 됐다. 무방향 그래프에서는 이웃이 주어졌을 때의 조건부분포를 하나씩 정하면 되지 않을까?

### Full Conditionals and Compatibility

$X_i$를 제외한 모든 확률변수를 $X_{-i}$라고 쓰고 $p(x_i\mid x_{-i})$를 ***Full Conditional Distribution***이라고 한다. 예를 들어 $A-C-D$에서 $C$의 Full Conditional은 $p(c\mid a,d)$이다. $A\to C\to D$를 구성할 때 지정한 $p(c\mid a)$와 비교해 보면 차이를 알 수 있다.

무방향 그래프에서 Potential이 먼저 주어졌다면 $x_i$가 등장하는 인자만 골라내면 된다.

$$
p(x_i\mid x_{-i})\propto
\prod_{K\in\mathcal C(H):\,i\in K}\psi_K(x_K).
$$

여기서 비례한다는 것은 $x_{-i}$를 고정하고 $x_i$의 함수로 보았을 때의 이야기이다. 전체 분포의 $Z$도, $i$가 들어 있지 않은 Clique의 Potential도 분자와 분모에서 약분된다. 이 식에 $i$의 이웃 외의 변수가 등장할 수 없는 이유도 알 수 있다.

방향을 바꿔 보자. $p(x\mid y)$와 $p(y\mid x)$라는 두 Full Conditional을 먼저 정했다. 이 둘을 곱하면 $p(x,y)$가 되는가? 연쇄법칙에 들어가는 두 인자를 떠올려 보면 하나는 주변분포여야 했다. 더 근본적으로는 이 조건부분포 두 개를 동시에 유도하는 결합분포가 존재하는지부터 살펴야 한다.

> [!Definition] Compatibility
> 주어진 Full Conditional들을 모두 자신의 조건부분포로 갖는 하나의 결합확률분포가 존재하면 이 Full Conditional들이 compatible하다고 한다.

아래에서 다룰 양수인 밀도함수와 확률질량함수의 경우에는 두 단계로 확인할 수 있다. 먼저 같은 Joint Kernel에서 주어진 조건부분포들이 나오는지 확인한다. 그다음 그 Kernel의 전체 질량이 양수이고 유한한지, 즉 정규화 가능성(Normalizability)을 확인한다. 두 단계 중 어느 쪽에서든 문제가 생길 수 있다.

### Gaussian Model

다음 두 조건부분포는 $a,b$에 어떤 실수를 넣어도 각각은 유효한 정규분포이다.

$$
X\mid Y=y\sim N(ay,1),\qquad
Y\mid X=x\sim N(bx,1).
$$

만약 공통 결합밀도가 존재한다면 $p(x,y)=p(x\mid y)p_Y(y)=p(y\mid x)p_X(x)$여야 한다. 양변에 로그를 취하고 $x$에 무관한 항은 $f(y)$, $y$에 무관한 항은 $g(x)$로 묶자.

$$
\begin{aligned}
\log p(x,y)&=-\tfrac12 x^2+axy+f(y)\\
&=-\tfrac12 y^2+bxy+g(x).
\end{aligned}
$$

$x$만의 함수와 $y$만의 함수를 어떻게 정하더라도 $xy$의 계수 차이를 흡수할 수 없다. 예를 들어 위 식에서 서로 다른 $x_1,x_2$를 대입해 뺀 뒤 $y$에 관한 기울기를 비교하면 $a(x_1-x_2)=b(x_1-x_2)$이다. 따라서 $a=b$가 필요하다.

공통값을 $s$로 두고 다시 정리하면 상수배를 제외한 Joint Kernel이 결정된다.

$$
\tilde p_s(x,y)=
\exp\left[-\frac12(x^2+y^2-2sxy)\right].
$$

$x$에 관해 완전제곱을 만들면 $(x-sy)^2+(1-s^2)y^2$이므로 $y$를 고정했을 때 $X$의 분포는 원하는 $N(sy,1)$이 맞다. $x,y$가 대칭이므로 나머지 조건부분포도 맞다. 이제 전체 적분을 보자.

$$
\begin{aligned}
Z(s)&=\iint\tilde p_s(x,y)\,dx\,dy\\
&=\sqrt{2\pi}\int_{\mathbb R}
\exp\left[-\tfrac12(1-s^2)y^2\right]dy.
\end{aligned}
$$

$1-s^2>0$이면 $Z(s)=2\pi/\sqrt{1-s^2}$이다. $s=\pm1$이면 마지막 적분의 피적분함수가 1이고, $|s|>1$이면 무한대로 갈수록 오히려 커진다. 결국

$$
\boxed{\text{Compatibility}\iff a=b,\quad |a|<1}
$$

이다. 이 조건을 행렬로 해석할 수도 있다. 위 이차형식에 해당하는 행렬은

$$
K=\begin{pmatrix}1&-s\\-s&1\end{pmatrix}
$$

이고 두 고유값은 $1-s,1+s$이다. $|s|<1$은 $K$가 양의 정부호(Positive Definite)라는 조건과 정확히 일치한다. 이때 $K$는 공분산행렬의 역행렬인 Precision Matrix가 된다.

| $(a,b)$ | 각 조건부분포 | 공통 Joint Kernel | 결합분포 |
| --- | --- | --- | --- |
| $(1/2,1/2)$ | 유효 | 존재 | 존재 |
| $(1/2,1/5)$ | 유효 | 없음 | 없음 |
| $(2,2)$ | 유효 | 존재 | 정규화 불가능 |

첫 글의 분류도에서 MRF 옆에 있던 Gaussian Graphical Model(GGM)에서는 이 조건이 고차원으로 확장된다. 평균이 0인 경우 $p(x)\propto \exp(-x^\top Kx/2)$이고 $K\succ0$이어야 한다. $x_i$가 등장하는 항만 남겨 완전제곱을 해 보면

$$
X_i\mid X_{-i}=x_{-i}
\sim N\left(-\frac{1}{K_{ii}}\sum_{j\ne i}K_{ij}x_j,\ \frac{1}{K_{ii}}\right).
$$

따라서 $K_{ij}=0$이면 나머지를 알고 있을 때 $x_j$를 더 알아도 $X_i$의 조건부분포는 바뀌지 않는다. 비퇴화 정규분포에서는 역도 성립한다. 나중에 *Learning*에서 Graphical Lasso로 Precision Matrix의 0인 원소를 찾는 것이 왜 Structure Learning에 해당하는지 여기서 알 수 있다.

### Ising Model

이번에는 $X,Y\in\{-1,+1\}$이고 $\tilde p_b(x,y)=e^{bxy}$라고 하자. 두 값이 같으면 $e^b$, 다르면 $e^{-b}$의 가중치를 받는다.

$$
Z(b)=2e^b+2e^{-b}=4\cosh b.
$$

아무리 큰 실수 $b$를 넣어도 유한한 네 항의 합이다. 일반적으로 유한 상태공간에서 모든 가중치가 유한한 비음수이고 하나 이상이 양수라면 정규화가 가능하다. 여기서 중요한 단어는 **유한**이다. 이산확률변수여도 상태공간이 무한하면 어떨까?

### Pairwise Poisson Model

$X,Y\in\mathbb N_0$에 대해 다음 Full Conditional들을 생각하자.

$$
\begin{aligned}
X\mid Y=y&\sim\operatorname{Pois}(e^{\theta_1+cy}),\\
Y\mid X=x&\sim\operatorname{Pois}(e^{\theta_2+cx}).
\end{aligned}
$$

$Y$가 1 증가하면 $X$의 조건부평균은 $e^c$배가 된다. $c>0$으로 두면 한쪽이 클 때 다른 쪽도 큰 값을 갖는 모형을 만들 수 있을 것 같다. 실제로 각각의 조건부평균은 고정된 유한한 $x,y$에서 항상 양수이고 유한하다.

공통 Kernel을 구할 때 Poisson 확률질량함수의 이웃한 두 항의 비를 사용해 보자.

$$
\begin{aligned}
\frac{p(x+1,y)}{p(x,y)}
&=\frac{p(x+1\mid y)}{p(x\mid y)}
=\frac{e^{\theta_1+cy}}{x+1},\\
\frac{p(0,y+1)}{p(0,y)}
&=\frac{e^{\theta_2}}{y+1}.
\end{aligned}
$$

$(0,0)$에서 $(0,y)$까지 이동한 뒤 $(x,y)$까지 위 비율을 곱하면 $p(0,0)$을 제외한 부분이 다음과 같이 결정된다.

$$
\tilde p(x,y)=
\frac{\exp(\theta_1x+\theta_2y+cxy)}{x!\,y!}.
$$

$y$를 고정하면 $x$에 관한 항은 $(e^{\theta_1+cy})^x/x!$이므로 첫 번째 Poisson 조건부분포를 얻는다. $x$를 고정하면 두 번째 조건부분포가 나온다. 여기까지는 $c$의 부호에 아무런 제약이 없다.

**$c>0$인 경우.** 전체 합에서 대각선 $x=y=n$에 해당하는 항 $u_n$만 뽑아 보자.

$$
u_n=\frac{e^{(\theta_1+\theta_2)n+cn^2}}{(n!)^2},
\qquad
\frac{u_{n+1}}{u_n}=
\frac{e^{\theta_1+\theta_2+c(2n+1)}}{(n+1)^2}.
$$

이 비율이 무한대로 발산한다. 대각선에 있는 항들조차 0으로 수렴하지 못하므로 전체 합은 발산한다.

**$c\leq0$인 경우.** $x,y$가 음이 아니므로 $e^{cxy}\leq1$이다. 따라서

$$
\begin{aligned}
0<Z
&\leq\left(\sum_{x=0}^{\infty}\frac{e^{\theta_1 x}}{x!}\right)
\left(\sum_{y=0}^{\infty}\frac{e^{\theta_2 y}}{y!}\right)\\
&=\exp(e^{\theta_1}+e^{\theta_2})<\infty.
\end{aligned}
$$

결국 위 두 Full Conditional이 compatible하기 위한 필요충분조건은 $c\leq0$이다. $c=0$에서는 독립인 두 Poisson 분포의 곱이 된다. 이 제약은 우리가 채택한 로그선형 Full Conditional의 형태에서 나온다. 모든 이변량 카운트 자료에서 양의 연관성이 불가능하다는 뜻으로 해석하면 안 된다.

### Directed and Undirected Models

| 위에서 살펴본 모형 | 상태공간 | 정규화 가능한 상호작용 모수 |
| --- | --- | --- |
| Gaussian | $\mathbb R^2$ | $-1<s<1$ |
| Ising | $\{-1,+1\}^2$ | $b\in\mathbb R$ |
| Pairwise Poisson | $\mathbb N_0^2$ | $c\leq0$ |

DAG에서 $p(x\mid y)$를 하나 정한다고 해서 동시에 $p(y\mid x)$까지 내 마음대로 정할 수 있었던가? $Y\to X$를 그리면 내가 정할 항은 $p(y)$와 $p(x\mid y)$였다. 나머지 $p(y\mid x)$는 이 둘로부터 계산된다. 이 차이를 기억하면 앞의 정규화 증명과 방금 본 반례들이 모순되지 않는다.

| | Bayesian Network | Markov Random Field |
| --- | --- | --- |
| 국소 인자 | 부모가 주어졌을 때의 조건부분포 | Clique Potential |
| 정규화 | 역위상순서로 합하면 1 | 전체 가중치의 합 $Z$ 확인 |
| 독립성 판별 | d-Separation | Separation |
| 개별 노드에 대한 Local Markov Property | 부모를 알면 나머지 비자손과 독립 | 이웃을 알면 나머지와 독립 |

마지막 행을 보면 DAG에 대해서도 이런 질문이 생긴다. 비자손이라는 제한을 없애고, 이웃처럼 **그것만 알면 나머지 모든 변수를 무시해도 되는 집합**을 찾을 수 있을까?


## Connecting Directed and Undirected Graphs

### Markov Blanket

처음 그림에서 합격 여부, 점수, 시험지의 종류를 모두 아는 상태로 학생의 공부량 $A$를 추론해 보자. $a$에 관한 항만 남기면

$$
\begin{aligned}
p(a\mid b,c,d)&\propto p(a)p(b)p(c\mid a,b)p(d\mid c)\\
&\propto p(a)p(c\mid a,b).
\end{aligned}
$$

$D$의 값은 필요 없어졌다. 당연히 직접 연결된 자식 $C$는 남는다. 그런데 직접 연결된 적도 없는 $B$가 왜 남아 있을까? 앞에서 고득점자 중 쉬운 시험지를 받은 학생을 따로 골라 본 것이 바로 이 계산이다. $C$에 조건을 걸었으므로 $C$의 또 다른 부모 $B$가 $A$에 대한 정보를 줄 수 있다. 이때 $A$와 $B$처럼 자식을 공유하는 두 노드를 서로의 Spouse라고 한다.

> [!Definition] Markov Blanket
> 노드 $i$에 대해 $M\subseteq V\setminus\{i\}$가 다음 조건을 만족하면 $M$을 $X_i$의 Markov Blanket이라고 한다.
>
> $$
> X_i\perp\!\!\!\perp X_{V\setminus(\{i\}\cup M)}\mid X_M.
> $$
>
> 즉 $p(x_i\mid x_{-i})=p(x_i\mid x_M)$이다.

DAG에서 부모, 자식, 그리고 자식들의 다른 부모를 모으면 이러한 집합을 얻는다.

$$
\operatorname{mb}_G(i)=
\left(\operatorname{pa}(i)\cup\operatorname{ch}(i)
\cup\bigcup_{j\in\operatorname{ch}(i)}\operatorname{pa}(j)\right)\setminus\{i\}.
$$

> [!Proof]
> 전체 결합분포를 DAG에 따라 분해한 뒤 $x_{-i}$를 고정하자. $x_i$가 등장할 수 있는 인자는 자기 자신의 조건부분포와 자신을 부모로 갖는 자식들의 조건부분포뿐이다.
>
> $$
> p(x_i\mid x_{-i})\propto
> p(x_i\mid x_{\operatorname{pa}(i)})
> \prod_{j\in\operatorname{ch}(i)}p(x_j\mid x_{\operatorname{pa}(j)}).
> $$
>
> 우변을 $x_i$에 대해 정규화할 때에도 부모, 자식, Spouse 외의 변수가 새로 들어올 일이 없다.

이로써 위 집합이 충분하다는 사실을 보였다. 그렇다면 이 집합에서 노드를 하나라도 빼면 안 되는가? 그런데 특정 분포에서 $p(c\mid a,b)$가 실제로는 $b$에 의존하지 않는다면 위 예제에서 $B$를 빼도 된다. 그래프가 표현하는 독립성과 실제 분포의 독립성이 정확히 일치한다는 Faithfulness까지 가정하면 이 집합의 최소성도 설명할 수 있다. 부모와 자식은 직접 연결되어 있고, Spouse와의 길이 2인 경로는 남아 있는 공통 자식을 관측함으로써 열리기 때문이다.

### Moral Graph

앞에서 $A$의 Full Conditional을 계산한 결과와 MRF에서 이웃을 찾는 과정을 비교해 보자. DAG에서 $A$에 인접한 노드는 $C$뿐인데 $A$의 Markov Blanket은 $\{B,C\}$이다. 그렇다면 자식을 공유하는 부모들을 미리 연결하고 화살표의 방향을 지워 버리면 어떨까?

![DAG에서 C의 부모 A와 B를 이어 주고 방향을 지우면 두 개의 Maximal Clique를 갖는 Moral Graph가 된다](./images/moralization.svg)

DAG에서 자식을 공유하는 모든 부모 쌍을 연결한 뒤 모든 간선의 방향을 지우는 과정을 ***Moralization***이라고 한다. 이렇게 얻은 무방향 그래프 $G^m$에서 $i$의 이웃은 $G$에서의 부모, 자식, Spouse가 된다. 즉

$$
N_{G^m}(i)=\operatorname{mb}_G(i).
$$

그런데 이 무방향 그래프를 어디서 본 것 같지 않은가? Clique를 처음 설명할 때 사용한 그래프이다. 실제로 시험 예제의 결합분포를 다음처럼 묶을 수 있다.

$$
p(a,b,c,d)=
\underbrace{p(a)p(b)p(c\mid a,b)}_{\psi_{ABC}(a,b,c)}
\underbrace{p(d\mid c)}_{\psi_{CD}(c,d)}.
$$

부모끼리 연결한 덕분에 $p(c\mid a,b)$에 동시에 등장하는 세 노드가 하나의 Clique에 들어갔다. 이 식에서 $Z=1$이다. 앞에서 5와 3 등의 가중치로 만든 분포와는 Potential의 값이 다르지만 같은 무방향 그래프를 사용했다.

한 가지 문제가 남았다. 원래 DAG에서는 $A\perp\!\!\!\perp B$를 읽을 수 있었다. 그런데 지금 그린 Moral Graph에서는 $A,B$가 바로 옆에 붙어 있다. **동일한 결합분포를 표현할 수 있다는 것과 그래프에서 동일한 독립성을 읽을 수 있다는 것은 서로 다른 이야기다.**

### Ancestral Set and Induced DAG

$A$와 $B$가 주변적으로 독립인지 알아볼 때는 결합분포로부터 $D$와 $C$를 차례로 합해서 없앴다. 그랬더니 $p(c\mid a,b)$라는 인자 자체가 사라졌다. 없어진 인자 때문에 $A$와 $B$를 연결할 필요가 있을까?

이 관찰을 그래프에 적용해 보자. $T\subseteq V$에 대하여 $T$에 속한 노드들과 그들의 모든 조상을 모은 집합을 $\operatorname{An}_G(T)$라고 쓰겠다. 여기에서는 $T$ 자신도 포함시킨다. $L\subseteq V$의 노드들만 남기고 양 끝점이 모두 $L$에 속하는 기존 간선들을 그대로 유지한 그래프를 Induced DAG $G_L$이라고 한다.

- $A,B$만 관심 있는 경우에는 $\operatorname{An}_G(\{A,B\})=\{A,B\}$이다.
- $A,B,C$에 관심이 있으면 $\operatorname{An}_G(\{A,B,C\})=\{A,B,C\}$이다.
- $A,B,D$에 관심이 있으면 $C$도 $D$의 조상이므로 네 노드가 모두 남는다.

세 경우에 각각 남아 있는 그래프를 Moralize하면 서로 다른 결과를 얻는다.

### d-Separation via Moralization

> [!Theorem] Ancestral Moral Graph Criterion
> $L=\operatorname{An}_G(U\cup W\cup S)$라고 하자. 그러면
>
> $$
> U\perp_G^d W\mid S
> \quad\Longleftrightarrow\quad
> U\perp_{(G_L)^m} W\mid S.
> $$
>
> 오른쪽은 무방향 그래프에서의 일반적인 Separation이다.

실제로는 다음 순서대로 계산한다.

1. 양 끝의 노드 집합과 조건집합, 그리고 그 조상들을 남긴다.
2. 남은 DAG에서 공통 자식을 가진 부모들을 연결하고 간선의 방향을 지운다.
3. 조건집합 $S$에 속한 노드들을 제거하고 양쪽을 잇는 경로가 남는지 확인한다.

![A와 B에 대하여 조건이 없을 때, C를 관측할 때, D를 관측할 때 조상 그래프와 조건 노드 제거 결과의 비교](./images/ancestral.svg)

첫 번째 행에서 $C$가 사라지는 시점은 부모를 연결하기 전이다. 두 번째 행에서 $C$가 사라지는 시점은 부모를 연결한 후이다. 결과적으로 $C$가 사라진 것은 같은데 $A-B$라는 간선이 남는지는 다르다. 세 번째 행에서는 $D$를 관측하기 때문에 그 조상인 $C$를 남겨 두어야 한다. 이 차이가 Collider 또는 그 자손을 관측하는 규칙에 대응한다.

이제 Directed Markov Property에서 미뤄 두었던 증명을 마무리할 수 있다.

> [!Proof] DAG Factorization이 Global Markov Property를 함의하는 이유
> $U\perp_G^d W\mid S$라고 하자. 위 정리의 $L$에 속하지 않는 노드를 역위상순서로 적분해서 없앤다. $L$ 밖에 있는 노드가 $L$ 안에 자식을 가질 수는 없다. 그런 자식이 있다면 자신도 조상으로서 $L$에 들어갔을 것이다. 따라서 정규화를 증명할 때와 같이 해당 인자가 하나씩 사라진다.
>
> $$
> p(x_L)=\prod_{i\in L}p(x_i\mid x_{\operatorname{pa}_G(i)}).
> $$
>
> 각 인자에 동시에 등장하는 $i$와 그 부모들은 $(G_L)^m$에서 Clique를 이룬다. 그러므로 $p(x_L)$은 이 무방향 그래프에 따라 Clique Factorization된다. 위 정리에 의해 $S$가 이 그래프에서 $U,W$를 분리한다. Clique Factorization에서 Global Markov Property가 따라오므로 $X_U\perp\!\!\!\perp X_W\mid X_S$이다.

여기서 Hammersley–Clifford 정리의 양수성 조건이 필요했을까? 실제로 사용한 쪽은 Clique Factorization으로부터 독립성을 얻는 방향이다. 따라서 필요하지 않았다.

## What Can a Graph Tell Us?

첫 글의 질문으로 돌아가자. 하나의 DAG를 그렸을 때 정확히 무엇이 정해지는가? 시험 예제에서 고득점 확률 표의 네 숫자를 바꾸어도 똑같은 인수분해를 사용할 수 있다. 그러나 $A\perp\!\!\!\perp B$와 $(A,B)\perp\!\!\!\perp D\mid C$는 그 숫자를 어떻게 정해도 성립해야 한다.

이를 집합으로 써 두면 다음 글의 출발점이 된다. 서로소인 세 노드 집합을 순서대로 묶어 $(U,W,S)$라고 쓰자.

$$
\begin{aligned}
\mathcal I(G)&=\{(U,W,S):U\perp_G^d W\mid S\},\\
\mathcal I(P)&=\{(U,W,S):X_U\perp\!\!\!\perp X_W\mid X_S\}.
\end{aligned}
$$

첫 번째는 그림만 보고도 구할 수 있다. 두 번째는 실제로 어떤 분포를 가지고 있는가에 따라 달라진다. Global Markov Property를 집합의 포함 관계로 쓰면

$$
\boxed{\mathcal I(G)\subseteq\mathcal I(P)}
$$

이다. 이때 $G$를 $P$의 ***Independence Map(I-map)***이라고 한다.

잠깐 극단적인 경우를 생각해 보자. 순서를 하나 정하고 앞의 모든 노드에서 뒤의 모든 노드로 화살표를 그린다. 이 완전 DAG는 어떤 독립성도 요구하지 않는다. 따라서 연쇄법칙만으로 모든 분포를 표현할 수 있고, 어느 분포의 I-map으로도 사용할 수 있다. 모든 분포를 표현할 수 있는 그래프가 정작 독립성에 관해서는 아무것도 알려 주지 않는다는 점이 재미있다.

여기까지가 *Modeling*에서 한 일이다. 이번에는 시험 점수와 합격 여부가 기록된 데이터만 주어졌다고 하자. 시험지를 무작위로 배정했다는 배경지식도, 처음에 그려 놓았던 화살표도 잠시 잊어버리자. 표본이 무한히 많아서 $\mathcal I(P)$를 정확히 알 수 있다면 **처음 그림의 어느 부분까지 다시 그릴 수 있을까?**

[From Distributions to Graphs](../probabilistic-modeling-02/index.ko.md)에서는 이 문제를 공부한다.

---

이 글은 2026년 다변량자료분석 및 실습(Multivariate Data Analysis and Lab) 강의에서 공부한 내용을 바탕으로 작성했다.

