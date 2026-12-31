---
title: "그래프 모형과 인과추론 한눈에 보기"
short: "그래프 모형 한눈에 보기"
date: "2026-12-31"
genre: study
tags: ["Graphical Model", "Causal Inference"]
series: ["Graphical Model"]
description: "우산을 보면 비가 온다고 짐작할 수 있다. 그럼 사람들이 우산을 펴면 비가 올까? 관측과 개입의 차이에서 출발해 그래프 모형의 네 가지 연구 주제를 살펴본다."
coverAlt: "격자, 점, 등고선과 반투명한 면으로 표현한 두 봉우리의 확률 곡면"
draft: false
toc: true
typora-copy-images-to: ./images
---



# 그래프 모형 연구의 네 가지 주제 {#four-aspects-of-graphical-model-research}

Graphical Model 이라는 하나의 거대한 연구 분야는 크게 *Modeling*, *Learning*, *Inference*, *Statistical Theory* 의 키워드의 카테고리로 이루어졌다고 볼 수 있다. 이 글에서는 Graphical Model 의 위 세부 분야에 대해 넓은 시각에서 알아보고자 한다.



***Graphical model*** 은 여러 확률변수의 결합분포가 어떤 구조를 갖는지 그래프로 표현한다. 

## Modeling

![Modeling](./images/Modeling.png)

### Probabilistic Modeling

***Probabilistic Modeling*** 은 변수들의 불확실성과 변수 간의 통계적 의존 관계를 확률분포로 표현하는 과정이다. Probabilistic Modeling 에서의 핵심 질문은 핵심 질문은 어떤 현상을 관찰했을 때 다른 현상이 발생할 확률은 얼마인가? 에 관한 것이다. 예를 들어 다음의 두 변수가 있다고 해보자.

- $X$ = 비가 오는지 여부
- $Y$ = 사람들이 우산을 쓰는지 여부

Probabilistic Modeling 에서는 이런 질문들에 답을 찾고자 한다.

- 비가 올 때 사람들이 우산을 쓸 확률은? → $P(Y\mid X)$ 
- 사람들이 우산을 쓰고 있을 때 비가 올 확률은? → $P(X\mid Y)$ 

여기에서 한 발 더 나아가, 확률변수들의 관계를 **그래프**로 표현하는 확률모형을 ***Probabilistic Graphical Model(PGM, 확률 그래프 모형)*** 이라고 한다. 그 중에서 ***Bayesian Network (BN)*** 은 조건부확률로 결합확률분포를 표현하는 모형이다. 예를 들어, 확률변수 $X$, $Y$, $Z$ 가 각각 공부 시간, 시험 점수, 합격 여부를 나타내는 확률변수라고 해보자. 일반적인 확률의 연쇄법칙(chain rule)에 따르면 $P(X,Y,Z)=P(X)P(Y\mid X)P(Z\mid X,Y)$ 이 성립한다. 하지만 우리가 어떠한 방법으로 이 변수들이 만족하는 그래프가 $X\longrightarrow Y\longrightarrow Z$ 임을 밝혔다면, 이는 해당 그래프와 대응되는 수식인 $P(X,Y,Z)=P(X)P(Y\mid X)P(Z\mid Y)$ 임을 밝힌 것과 같다. 이를 위의 연쇄법칙 결과와 연결하면 이는 곧, $P(Z\mid X,Y)=P(Z\mid Y)$ 을 밝힌 것과 같고, 달리 표현하면 $Z\perp\!\!\!\perp X\mid Y$ 임을 밝힌 것과 같다. 말로 표현하면 시험 점수를 이미 알고 있다면 공부 시간을 추가로 알아도 합격 여부에 관한 정보가 더 생기지 않는다는 뜻이다. 이 때 사용한 그래프 $X\longrightarrow Y\longrightarrow Z$ 처럼 방향 순환(directed cycle)이 존재하지 않는 유향 그래프를 ***DAG (Directed Acyclic Graph)*** 라고 한다. 

이를 일반화하면 Bayesian Network의 정의가 나온다. $P(X_1,\ldots,X_n) =\prod_{i=1}^{n}P(X_i\mid \mathrm{Pa}(X_i))$. 여기서 $\mathrm{Pa}(X_i)$는 $X_i$의 부모 노드들, 즉 $X_i$로 직접 화살표를 보내는 변수들이다.

여기서 다음 2가지의 질문이 생길 수 있다. 

- 하나의 확률분포 (변수들 간의 조건부 독립성)가 주어지면 이에 대응되는 DAG는 유일한가? 반대로 하나의 DAG가 주어지면 이에 대응되는 확률분포 (변수들 간의 조건부 독립성)는 유일한가?
- 그래프는 수식을 그림으로 옮긴 것에 지나지 않는 것 같은데 왜 사용하는가?

첫 번째 질문에 대한 답은 *"둘다 No"* 이다. 확률분포와 DAG는 일반적으로 다대다(many-to-many) 관계이다. 우선, 어떤 결합확률분포 $P(X,Y,Z)$ 에 대해 조건부 독립성 $X\perp\!\!\!\perp Z\mid Y$ 가 주어졌다고 가정하자. 그러면 동일한 결합확률분포를 세 가지 방식으로 factorization할 수 있으며 이 때 각각에 대응되는 DAG는 아래와 같다. 

- $P(X)P(Y\mid X)P(Z\mid Y)$ : $X\rightarrow Y\rightarrow Z$ 
- $P(Y)P(X\mid Y)P(Z\mid Y)$ : $X\leftarrow Y\rightarrow Z$
- $P(Z)P(Y\mid Z)P(X\mid Y)$ : $X\leftarrow Y\leftarrow Z$

따라서, 동일한 확률분포라도 여러가지 DAG로 표현이 가능하다. 반대로, 하나의 DAG가 주어졌다고 해서 확률변수 간의 모든 조건부 독립성 관계가 유일하게 결정되지도 않는다. $X\rightarrow Y\rightarrow Z$ 라는 DAG에서 (d-separation으로 유도되는) 독립성은 $X\perp\!\!\!\perp Z\mid Y$ 뿐이다. 그런데 실제 확률분포에서는 이것 이외의 추가적인 독립성이 발생할 수도 있다. (물론 그렇지 않을수도 있으며 이와 관련된 keyword는 *Faithfulness* 이다.)

이제 두 번째 질문 — 그래프를 사용하는 것의 이점에 대해 알아보자. 그래프를 사용하는 첫 번째 이유는 추정해야 하는 모수의 수를 줄인다는 것이다. 이진 확률변수 30개가 있다고 하자. $X_1,\ldots,X_{30}\in\{0,1\}$. 아무런 독립성 가정 없이 결합확률분포를 추정하려면 필요한 자유모수의 개수는 $2^{30}-1=1,073,741,823$ , 약 10억 개다. 그런데 각 변수가 직전 변수에만 의존하는 Markov chain 구조를 가정한다면, $P(X_1,\ldots,X_{30}) =P(X_1)\prod_{i=2}^{30}P(X_i\mid X_{i-1})$ 가 되어  필요한 자유모수는 $X_1$의 확률에 1개와 나머지 변수는 부모가 0일 때와 1일 때 각각 1개씩을 더해 $1+29\times2=\boxed{59}$ 개로 줄어든다. 특정 그래프 구조를 가정함으로써 추정해야 하는 확률분포의 차원이 대폭 줄어들게 된다. 

두 번째 이유는 그래프를 이용하면 조건부 독립성을 일일이 계산할 필요가 없다는 점이다. 확률변수 100개가 있다고 하자. 두 변수 $X_1,X_2$ 사이의 조건부 독립성을 조사하고 싶다. 조건으로 줄 수 있는 변수는 나머지 98개이다. $X_1\perp\!\!\!\perp X_2\mid S$,  $S\subseteq\{X_3,\ldots,X_{100}\}$ 이 때, 고려해야 할 조건집합 $S$는 $2^{98}\approx3.17\times10^{29}$ 이다. 개별 조건부 독립성을 전부 나열하고 검정하는 접근은 현실적으로 불가능하다. 그런데 DAG 구조를 이미 알고 있다면 특정 조건부 독립성이 그래프로부터 성립하는지 **d-separation**을 이용해서 판정할 수 있다. (Faithfulness에 이어 d-separation 이라는 또 다른 생소한 키워드가 나왔다. 이에 대해서는 다른 글에서 다룬다.)

하지만 여전히 그래도 결국 수식을 편하게 표현한 것뿐 아닌가? 라는 생각을 할 수 있다. 엄밀하게 말하면 일정 부분 맞는 말이다. 그래프를 화면에 실제로 그리는 행위 자체는 시각화 뿐인 것이 맞다. 컴퓨터는 그래프를 그림으로 그릴 필요조차 없이, 인접행렬이나 인접 리스트로 저장해도 된다. 그런데 **그래프라는 수학적 객체를 도입하는 것**에는 큰 유용성이 있다. 예를 들어 선형대수학에서도 $\begin{aligned} 2x+3y&=5\\ 4x+7y&=9 \end{aligned}$ 의 해를 그냥 연립방정식으로 풀 수 있지만 굳이 $\begin{pmatrix} 2&3\\ 4&7 \end{pmatrix} \begin{pmatrix} x\\y \end{pmatrix} = \begin{pmatrix} 5\\9 \end{pmatrix}$ 로 표현한다. 그렇게 행렬이라는 객체를 도입하면 rank, eigenvalue, inverse, SVD 등의 이론과 알고리즘을 사용할 수 있게 되는 이점이 있기 때문이다. 그래프도 비슷하다. 그래프 이론을 이용하면 복잡한 확률론적 문제를 그래프의 연결성, 경로, 분리 문제로 변환할 수 있게 된다.

| 확률론적 문제                      | 그래프 이론으로 변환 |
| ---------------------------------- | -------------------- |
| 조건부 독립성 판정                 | d-separation         |
| 동일한 독립성 구조를 갖는 DAG 판정 | Markov equivalence   |
| 교란변수 조정집합 탐색             | Backdoor criterion   |
| 개입 효과 식별                     | do-calculus          |
| 주변확률 계산                      | Variable elimination |
| 효율적인 확률 추론                 | Belief propagation   |



***MRF (Markov Random Field)*** 는 BN과 달리 방향성이 없는 그래프를 이용해 확률분포를 나타낸다. $X\;—\;Y\;—\;Z$ 와 같은 식이다. 더 자세한 설명은 이후의 글에서 다룬다.



### Causal Modeling

***Causal Modeling*** 은 변수들 사이의 인과관계와 데이터가 생성되는 메커니즘을 수학적으로 표현하는 과정이다. 핵심 질문은 특정 변수를 인위적으로 변화시켰을 때 다른 변수는 어떻게 변화하는가? 에 관한 것이다. 다시 비와 우산의 예시로 돌아가서 이런 질문을 한다고 해보자. *"내가 사람들에게 강제로 우산을 쓰게 하면 비가 올 확률이 높아질까?"* 당연히 아닐 것이다. 이것을 수식으로 쓰면, $\underbrace{P(X=1\mid Y=1)}_{\text{우산을 쓰는 것을 관찰}} \quad\neq\quad \underbrace{P(X=1\mid do(Y=1))}_{\text{강제로 우산을 쓰게 함}}$ 이다. 즉, 우리는 우산이 비의 원인이 아니라 비가 우산의 원인이라는 인과관계를 밝히고 싶은 것이다. 이러한 인과관계를 모델링하는 개념 자체가 Causal Modeling이고, 그 구체적인 수학적 방법이 ***SCM (Structural Causal Model, 구조적 인과모형)*** 이다. 인과관계를 찾는 것은 조건부 독립성을 찾는 것보다 훨씬 더 강한 문제이다.

수면 시간, 공부 시간, 시험 점수의 예시로 돌아와서 SCM을 이용하여 위의 인과관계를 수학적으로 표현하면 다음과 같다. 

$\begin{aligned} X &:= U_X \\ Y &:= 0.5X+U_Y \\ Z &:= 2X+3Y+U_Z \end{aligned}$ 

여기서 $=$ 이 아니라, $:=$ 이 사용되었음에 주목하라. 수학적으로 $Y=aX+U_Y$ 이고 $a\neq 0$ 이면 당연히 $X=\frac{1}{a}Y-\frac{1}{a}U_Y$ 로 변형할 수 있다. 그러나 SCM 에서는 $Y:=aX+U_Y$ 과 $X:=\frac{1}{a}Y-\frac{1}{a}U_Y$ 이 엄연히 구분되고 (전자는 $X$를 원인으로 하여 $Y$가 생성, 후자는 $Y$를 원인으로 하여 $X$가 생성) 둘 중 무엇이 맞는지는 적절한 가정과 함께, 관측된 데이터로부터 Independence test, Gaussianity test 등을 통해 밝혀낸다. 더 구체적인 방법에 대해선 이후의 글에서 다룬다.

SCM에서도 계수와 구체적인 함수 형태를 제외하고, 어떤 변수가 어떤 변수의 직접적인 원인인지만 추출하여 DAG를 그리고 이를 **Causal DAG** 라고 한다. Probabilistic Modeling 과는 달리, 비순환 SCM이 주어지면 Causal DAG가 유일하게 정해지고 (순환 SCM은 DAG로 표현 불가능하다), 반대로 Causal DAG가 주어지면, 구체적인 SCM은 여러가지가 있을 수 있지만, 변수들 간의 인과구조는 유일하게 결정된다. 예를 들어, $Y:=2X+U_Y$ 라는 SCM과 $Y:=X^2+U_Y$ 라는 SCM은 동일한 Causal DAG는 $X\longrightarrow Y$ 를 같지만 구체적인 인과 메커니즘은 다르다. 즉, DAG는 인과구조(Structure)를 표현하고, SCM은 인과구조와 인과 메커니즘(Mechanism)을 함께 표현한다. 



## Learning

![Learning](./images/Learning.png)

Modeling이 현실의 현상을 어떻게 수학적으로 표현할 것인가에 대한 방법론이었다면, *Learning은 주어진 데이터로부터 그 모델을 어떻게 알아낼 것인가* 에 대한 이야기다. 예를 들어 세 변수 $X,Y,Z$ 사이에 다음과 같은 SCM이 있다고 하자. 

$\begin{aligned} X &:= U_X\\ Y &:= 2X+U_Y\\ Z &:= 3X+4Y+U_Z \end{aligned}$ 

이 모델에는 크게 두 가지 정보가 들어 있다. 

- **Structure (구조)** : $X\to Y,\ X\to Z,\ Y\to Z$ 
- **Parameter (모수)** : 각 인과관계의 계수 $2,3,4$와 오차분포의 모수 등

그런데 현실에서 우리가 받는 건 보통 이런 데이터뿐이다. 

| 관측치 | X    | Y    | Z    |
| ------ | ---- | ---- | ---- |
| 1      | 1.0  | 2.1  | 11.2 |
| 2      | 2.0  | 3.8  | 21.5 |
| 3      | 3.0  | 6.2  | 33.6 |
| ⋮      | ⋮    | ⋮    | ⋮    |

이 가상의 데이터만 가지고 다음과 같은 질문에 답해야 하는 거지.

- 어떤 변수끼리 연결되어 있을까?
- 어느 변수가 원인이고 결과일까?
- 각 변수의 영향력은 얼마나 될까?
- 여러 후보 모델 중 어떤 모델이 적절할까?

이러한 문제들을 다루는 것이 **Learning**이다. 딥러닝에 익숙한 사람이라면 Learning을 gradient descent와 back propagation을 기반으로 한 신경망 학습 과정으로 오해할 수 있지만 여기서의 Learning은 '알아낸다'는 의미이다. 물론 수치적으로 해를 구하는 과정에서 여러 알고리즘들이 사용되긴 할 것이다. Modeling과 Learning의 비교는 다음과 같다. 

| 구분      | Modeling                     | Learning                      |
| --------- | ---------------------------- | ----------------------------- |
| 핵심 질문 | 어떻게 표현할 것인가?        | 어떻게 알아낼 것인가?         |
| 주요 작업 | 모델의 형태와 가정 설정      | 데이터로부터 구조와 모수 추정 |
| 예시      | Linear SCM, Bayesian Network | MLE, PC, DirectLiNGAM         |

Learning의 두 가지 큰 갈래에는 Statistical Learning 과 Causal Discovery 가 있다. Statistical Learning 은 *X를 알면 Y를 얼마나 잘 예측할 수 있는가?* 라는 질문 하에 확률분포, 의존관계, 예측함수 등에 관심을 가진다. 대표적인 방법에는 MLE, MAP, Graphical Lasso 등이 있다. 반면 Causal Discovery는 *X가 Y의 원인인가?* 라는 질문 하에 인과구조에 관심이 있다. PC, GES, LiNGAM 등이 대표적이다. 이러한 구분은 위에서의 Probabilistic Modeling과 Causal Modeling의 구분과도 자연스럽게 대응된다. 다만 두 영역은 상당히 겹친다. Causal Discovery에서도 Statistical Learning 을 적극적으로 사용한다. 

Statistical Learning 은 무엇을 알아내는가에 따라 Parameter Learning, Structure Learning, Model Selection 으로 구분된다. 예를 들어 $Y=aX+\epsilon_Y$ 라는 모형에서 다음과 같이 구분할 수 있다. 

- $a$의 값을 알아내는 것 → Parameter Learning (계수, 분산, 확률 등)
- $X\to Y$인지 $Y\to X$인지 알아내는 것 → Causal Structure Learning (변수 간 연결 및 방향)
- 선형모형과 비선형모형 중 선택하는 것 → Model Selection (어떤 후보 모형이 적절한가)



### Parameter Learning

Parameter Learning 은 모델의 구조가 주어졌을 때, 그 안의 모수를 추정하는 문제이다. MLE, MAP, Bayesian Estimation, EM 등 수리통계학에서 다루는 많은 방법론이 Parameter Learning에 속한다. 

### Structure Learning

Structure Learning은 모델의 구조 자체를 데이터로부터 알아내는 문제이다. Parameter Learning 에서는 어떤 변수가 모델에 포함되는지 알고 있었다. 그런데 다음 세 가지 모델 중 어느 것이 적절한지 모른다고 하자.

$\begin{aligned} M_1 &: Z=\beta_1X+\epsilon\\ M_2 &: Z=\beta_2Y+\epsilon\\ M_3 &: Z=\beta_1X+\beta_2Y+\epsilon \end{aligned}$ 

이번에는 계수의 값뿐만 아니라 어떤 변수가 연결되어 있어야 하는지도 알아내야 한다. 그래프 모델에서는 어떤 노드 사이에 간선이 존재하는지 학습하는 문제가 되는 것이다. Graphical Lasso, Chow–Liu 등이 이러한 문제를 다루는 방법론이다. 

### Model Selection 

 Model Selection 은 여러 후보 모델 중 어떤 모델을 채택할지 결정하는 문제이다. 예를 들어 다음과 같은 두 모델이 있다고 하자.

$M_1:Y=\beta_0+\beta_1X+\epsilon$,  $M_2:Y=\beta_0+\beta_1X+\cdots+\beta_{10}X^{10}+\epsilon$ 

일반적으로 복잡한 모델일수록 학습 데이터를 더 잘 설명할 수 있다. 그렇다고 항상 복잡한 모델을 선택하면 과적합 문제가 발생한다. 그래서 적합도와 복잡도 또는 새로운 데이터에 대한 예측 성능을 고려해 모델을 선택해야 한다. AIC, BIC, Cross-Validation 등의 평가 지표들이 있다. 

참고로 Structure Learning과 Model Selection은 서로 겹치는 부분이 많다. 여러 그래프 구조를 후보 모델로 놓고 BIC를 이용해 선택하는 방식도 가능하다. [Stanford의 Bayesian Network 구조 학습 강의](https://ermongroup.github.io/cs228-notes/learning/structure/)

### Causal Discovery

Causal Discovery 는 데이터와 인과적 가정을 이용하여 변수 사이의 인과구조를 알아내는 과정이다. 비와 우산 예시를 다시 가져오자. 100일 동안 다음과 같은 가상의 데이터를 수집했다고 하자.

|            | 우산 사용 | 우산 미사용 | 합계 |
| ---------- | --------- | ----------- | ---- |
| 비가 옴    | 16        | 4           | 20   |
| 비가 안 옴 | 8         | 72          | 80   |
| 합계       | 24        | 76          | 100  |

Statistical Learning을 통해 다음을 추정할 수 있다.  $\hat P(Y=1\mid X=1)=\frac{16}{20}=0.8$, $\hat P(X=1\mid Y=1)=\frac{16}{24}\approx0.667$ 

이제 두 가지 Bayesian Network를 생각해 보자.

- **모델 A** : $X\rightarrow Y$, $P(X,Y)=P(X)P(Y\mid X)$ 

- **모델 B** : $X\leftarrow Y$, $P(X,Y)=P(Y)P(X\mid Y)$ 

두 모델에서 비가 오면서 우산을 쓸 확률을 계산해 보면 아래와 같이 동일하다. 나머지 세 가지 경우도 전부 동일한 확률을 얻는다.

 $\begin{aligned} A &: 0.2\times0.8=0.16\\ B &: 0.24\times\frac{2}{3}=0.16 \end{aligned}$ 

심지어 이 경우에는 두 모델의 최대우도와 자유모수 개수도 같아서 AIC와 BIC까지 동일하다. 그러면 어떤 방향이 실제 인과방향인지 어떻게 알 수 있을까? 바로 이 문제를 다루는 것이 Causal Discovery 이다. 관측분포만으로 구별할 수 없는 경우에는 추가적인 가정이나 개입 데이터, 배경지식 등이 필요하게 된다.

그림의 오른쪽에 있는 네 가지 분류가 바로 이 문제를 해결하기 위한 접근법들이다.

- ① Constraint-Based (제약 기반) : 데이터에서 발견한 조건부 독립관계를 이용하여 가능한 인과그래프를 좁혀가는 방법이다. 데이터에서 $X\not\!\perp\!\!\!\perp Y$, $X\perp\!\!\!\perp Y\mid Z$ 라는 관계가 발견됐다고 하자. Markov 조건과 Faithfulness 등 적절한 가정하에 다음과 같은 구조들이 후보가 될 수 있다.  $X\rightarrow Z\rightarrow Y$, $X\leftarrow Z\rightarrow Y$, $X\leftarrow Z\leftarrow Y$ 하지만 이 세 가지 구조는 동일한 조건부 독립관계를 가지기 때문에 이것만으로는 구별하기 어렵다. (이런 그래프들의 집합을 **Markov Equivalence Class(MEC)**라고 한다. 역시 이후에 다룰 키워드이다.)
  - PC : 숨겨진 공통원인이 없다고 가정하고 인과구조 추론
  - FCI : 관측되지 않은 공통원인이 존재할 가능성까지 고려
  - RFCI : FCI의 계산 효율성을 개선한 방법
- ② Score-Based (점수 기반) : 후보 그래프마다 점수를 부여하고 가장 좋은 구조를 탐색하는 방법이다.
  - GES : Markov 동치류 공간에서 탐욕적으로 탐색
  - FGES : GES의 계산 효율성을 개선
  - GIES : 개입 데이터까지 활용하여 구조 탐색

- ③ Hybrid (혼합 기반) : Constraint-Based와 Score-Based를 결합하는 방법이다. **MMHC, GFCI** 등이 있다. 이 세 가지 접근법의 가정과 출력 그래프는 [Causal Discovery 방법론 리뷰](https://www.frontiersin.org/journals/genetics/articles/10.3389/fgene.2019.00524/full)에서도 비교하고 있다.

- ④ Functional Models (함수 모형 기반) : 구조방정식의 함수 형태와 오차분포에 대한 가정을 활용하여 인과방향을 알아내는 방법이다. 앞으로 많이 다룰 LiNGAM이 여기에 해당한다. 연속형 변수 $X,Y$ 에 대해 다음 두 방향을 생각해 보자. $X\rightarrow Y$ : $Y=aX+\epsilon_Y$. 그리고 반대 방향도 생각할 수 있다. $Y\rightarrow X$ : $X=bY+\epsilon_X$. 일반적인 선형회귀에서는 양쪽 방향 모두 회귀식을 구할 수 있다. 그런데 LiNGAM의 가정이 성립하고 실제 인과방향이 $X\to Y$ 라면, 모집단에서 양방향으로 회귀했을 때 잔차의 독립성에 차이가 발생하게 된다. 

  | 회귀 방향  | 설명변수와 잔차의 무상관 | 설명변수와 잔차의 독립 |
  | ---------- | ------------------------ | ---------------------- |
  | \(X\to Y\) | O                        | O                      |
  | \(Y\to X\) | O                        | X                      |

​	이러한 **비대칭성(Asymmetry)**을 이용하여 인과방향을 식별한다. ICA-LiNGAM, DirectLiNGAM, RESIT 등이 있다. 



## Inference

![Inference](./images/Inference.png)

*Inference는 모형을 이용해 우리가 관심 있는 질문에 어떻게 답할 것인가?* 에 관한 방법론이다. SCM을 만들고, 데이터로부터 인과구조와 계수까지 알아냈다고 하자. 이제 그 모델을 이용해서 실제로 궁금한 것을 계산하는 과정이 Inference 이다. 

마찬가지로 Inference도 Probabilistic Inference 와 Causal Inference 크게 두 가지로 구분된다. Probabilistic Inference는 *관찰하면 어떻게 될까?* 라는 질문 하에 $P(Y\mid X=x)$ 를 추정한다. Causal Inference는 *개입하면 어떻게 될까?* 라는 질문 하에 $P(Y\mid do(X=x))$ 를 추정한다. "강의를 수강한 학생의 합격률은?" 이라는 질문은 전자에 해당할 것이고 "학생들에게 강의를 수강시키면 합격률은?" 이라는 질문은 후자에 해당할 것이다. 

Probabilistic Inference 에 대해 먼저 알아보자. Bayesian Network를 통해 결합확률분포 $P(X,Y,Z)$ 를 알고 있다고 하자. 이제 이 분포를 이용해서 다양한 질문에 답할 수 있다.

### Query Types

질문의 종류와 의미를 나타낸다. 

| 종류        | 수식                      | 의미                                  |
| ----------- | ------------------------- | ------------------------------------- |
| Marginal    | $P(Y)$                    | Y의 확률분포는?                       |
| Conditional | $P(Y\mid X=x)$            | X를 관측했을 때 Y의 확률분포는?       |
| MAP         | $\arg\max_y P(y\mid X=x)$ | X를 관측했을 때 가장 가능성 높은 Y는? |

### Exact Inference와 Approximate Inference

그런데 변수가 수백, 수천 개가 되면 확률을 정확하게 계산하는 데 엄청난 연산량이 필요할 수 있다. 그래서 계산 방법이 두 가지로 나뉜다. 

|           | Exact Inference                              | Approximate Inference                           |
| --------- | -------------------------------------------- | ----------------------------------------------- |
| 의미      | 정확한 추론                                  | 근사 추론                                       |
| 목적      | 모델이 정의한 정확한 답 계산                 | 계산 비용을 줄이면서 근삿값 계산                |
| 대표 방법 | Variable Elimination, Junction Tree, Viterbi | MCMC, Variational Inference, Particle Filtering |



이제 Causal Inference 에 대해 알아보자. Causal Inference 는 인과적 가정과 데이터를 이용하여 개입의 효과나 반사실적 결과를 추론하는 과정이다. 

### Causal Queries

먼저 무엇을 알고 싶은지 정의하는 단계이다. 강의 수강 여부를 $X$, 시험 합격 여부를 $Y$라고 하자.

- **Intervention** : 모든 학생에게 강의를 수강시키면 합격률은 얼마일까?
- **ATE** : 강의를 수강시키는 것이 평균적으로 합격률을 얼마나 변화시킬까?
- **Counterfactual** : 실제로 강의를 듣고 합격한 이 학생이 강의를 듣지 않았다면 어떻게 됐을까?

여기서 ATE(Average Treatment Effect)는 다음과 같이 표현한다. $\mathrm{ATE} = E[Y\mid do(X=1)] - E[Y\mid do(X=0)]$ 

### Identification

우리가 알고 싶은 인과적 효과를 주어진 가정과 관측분포만으로 결정할 수 있는지 알아내는 단계이다. 예를 들어 우리가 알고 싶은 건 $P(Y\mid do(X=x))$ 인데, 실제로 가지고 있는 데이터는 $P(X,Y,Z)$ 뿐이다.

만약 $Z$가 적절한 교란변수 조정 집합이라면 다음과 같이 변환할 수 있다. $P(Y\mid do(X=x)) = \sum_z P(Y\mid X=x,Z=z)P(Z=z)$

왼쪽에는 개입을 의미하는 $do$가 있지만, 오른쪽은 전부 관측분포로 구성되어 있다. 이렇게 인과적 질문을 관측분포로 표현할 수 있게 만드는 것이 Identification이다. 대표적인 방법이 Backdoor Criterion, Frontdoor Criterion, do-Calculus, ID Algorithm이다.

### Estimation

식별된 인과효과를 실제 유한한 데이터로부터 수치적으로 추정하는 단계이다. 예를 들어 앞에서 구한 식에 실제 데이터를 적용했더니 다음과 같은 추정 결과가 나왔다고 하자.

| 개입               | 추정 합격률 |
| ------------------ | ----------- |
| 모든 학생이 수강   | 65%         |
| 모든 학생이 미수강 | 55%         |

그러면 $\widehat{\mathrm{ATE}}=0.65-0.55=0.10$, 강의 수강이 평균적으로 합격률을 10%p 증가시킨다고 추정할 수 있다. 대표적인 방법이 Standardization, IPW, AIPW, DML, TMLE 이다. [인과추론의 식별과 추정에 관한 Pearl의 개관 논문](https://ftp.cs.ucla.edu/pub/stat_ser/r350.pdf)

### Identification vs Estimation

식별되지 않는 인과효과는 동일한 종류의 관측 데이터를 아무리 많이 모아도 일반적으로 알아낼 수 없다.

|             | Identification                  | Estimation            |
| ----------- | ------------------------------- | --------------------- |
| 한국어      | 식별                            | 추정                  |
| 핵심 질문   | 이론적으로 알아낼 수 있는가?    | 실제로 값이 얼마인가? |
| 다루는 대상 | 모집단의 확률분포와 인과적 가정 | 유한한 표본 데이터    |
| 주요 문제   | 정보 및 가정의 충분성           | 편향, 분산, 표본 크기 |
| 대표 방법   | Backdoor, do-Calculus           | IPW, DML, TMLE        |



## Statistical Theory

앞에서 배운 Modeling, Learning, Inference가 각각 모델을 만들고, 학습하고, 질문에 답하는 과정이라면, Statistical Theory는 ***그 과정이 수학적으로 언제 타당하며, 그 결과를 얼마나 신뢰할 수 있는지 연구하는 분야*** 이다.

![statistical-theory-en](./images/statistical-theory-en.png)



### Identifiability, Sample Complexity

*애초에 우리가 원하는 것을 데이터로부터 알아낼 수 있는가?* 라는 근본적인 질문을 다룬다. 

- Identifiability (식별 가능성) : 모집단 분포를 완벽하게 알면 관심 대상을 유일하게 결정할 수 있는가?
- Sample Complexity (표본 복잡도) : 원하는 정확도와 신뢰도를 달성하려면 표본이 얼마나 필요한가?

LiNGAM이 대표적인 예시이다. 선형 Gaussian SCM에서는 관측분포를 완벽하게 알아도 인과방향을 구분하지 못하는 경우가 있다. LiNGAM은 비정규성 등의 추가적인 가정을 통해 인과구조의 **Identifiability**를 확보한 모델이다. 

그렇다면 실제로 인과구조를 정확하게 복원하려면 데이터가 100개면 충분한지, 10,000개가 필요한지를 연구하는 것이 Sample Complexity 이다. 



### Asymptotic Properties

*표본의 크기가 증가할 때 학습 결과가 어떻게 변하는가?* 라는 질문을 다룬다. 참모수를 $\theta$, 표본 크기 $n$에서 얻은 추정량을 $\hat\theta_n$이라고 하자.

- Consistency (일치성) : $\hat\theta_n\xrightarrow{p}\theta$, 참값으로 수렴하는가?
- Convergence Rate (수렴 속도) : $\hat\theta_n-\theta=O_p(n^{-1/2})$, 얼마나 빠르게 수렴하는가?
- Asymptotic Normality (점근적 정규성) : $\sqrt n(\hat\theta_n-\theta)\xrightarrow{d}N(0,V)$, 적절히 스케일링한 추정 오차가 정규분포로 수렴하는가?



### Reliability of Results

*우리가 얻은 결과를 얼마나 믿을 수 있는가?* 에 대한 답을 한다.

- Uncertainty Quantification (불확실성 정량화) : 추정 결과에 어느 정도의 불확실성이 존재하는가?
- Robustness (강건성) : 모델의 가정이 위반되면 결과가 얼마나 달라지는가?

예를 들어 강의 수강의 인과효과를 추정했더니 합격률이 10%p 증가한다는 결과를 얻었다고 하자. 다음과 같은 두 가상의 결과는 의미가 상당히 다를 것이다.

|        | 추정 효과 | 95% 신뢰구간 |
| ------ | --------- | ------------ |
| 연구 A | +10%p     | [8, 12]%p    |
| 연구 B | +10%p     | [-4, 24]%p   |

이런 불확실성을 수치로 표현하는 것이 Uncertainty Quantification이다. 반면 관측하지 못한 교란변수가 존재하거나 모델의 선형성 가정이 위반됐을 때 결과가 얼마나 달라지는지를 살펴보는 것이 Robustness와 관련된다.



### Summary

이제 지금까지 공부한 네 가지 영역을 하나의 그림으로 나타내자.

![four-areas-en](./images/four-areas-en.png)

Statistical Theory가 나머지 세 영역 전체를 뒷받침하는 이론적 기반이 된다. 

| 영역                   | 핵심 질문                              |
| ---------------------- | -------------------------------------- |
| **Modeling**           | 어떻게 표현할 것인가?                  |
| **Learning**           | 데이터로부터 어떻게 알아낼 것인가?     |
| **Inference**          | 모델을 이용해 어떤 질문에 답할 것인가? |
| **Statistical Theory** | 이러한 방법은 어떤 조건에서 타당한가?  |

그림의 가로 방향은 대표적인 연구 흐름을 나타낸다. 실제 연구에서는 인과구조를 이미 알고 있다면 Causal Discovery를 생략할 수도 있다.



앞으로 다룰 LiNGAM을 예시로 네 영역을 구분해보자. 다음과 같은 SCM을 생각해 보자.

 $\begin{aligned} X&:=U_X\\ Y&:=aX+U_Y\\ Z&:=bX+cY+U_Z \end{aligned}$ 

- ① Modeling : 데이터 생성 과정을 어떻게 표현할까?

  - 선형 구조방정식을 사용한다.

  - 비순환성을 가정한다.

  - 외생변수의 독립성과 비정규성을 가정한다.

  - 이렇게 LiNGAM이라는 모델을 설정한다.

- ② Learning : 실제 데이터로부터 모델을 어떻게 알아낼까?

  - DirectLiNGAM 등을 사용하여 인과구조와 계수를 추정한다.

  - 가령 다음과 같은 추정 결과를 얻었다고 하자. $\hat a=2$, $\hat b=3$, $\hat c=4$

- ③ Inference : X에 개입하면 Z가 얼마나 달라질까?

  - X가 Z에 미치는 효과에는 두 가지 경로가 존재한다. 

  - 직접효과 $X\to Z$는 $b=3$

  - 간접효과 $X\to Y\to Z$는 $ac=2\times4=8$

  - 따라서 추정된 총인과효과는 $\hat b+\hat a\hat c=11$

  - X를 한 단위 증가시키면 Z의 기댓값이 11만큼 증가한다고 추정하는 것이다. 

- ④ Statistical Theory : 위에서 얻은 결과를 얼마나 신뢰할 수 있을까?

  - **Identifiability** — 인과방향을 유일하게 알아낼 수 있는가?

  - **Consistency** — 표본이 증가하면 실제 인과구조와 계수를 복원하는가?

  - **Convergence Rate** — 추정 오차가 얼마나 빨리 감소하는가?

  - **Asymptotic Normality** — 계수 추정량의 점근분포는 어떠한가?

  - **Sample Complexity** — 인과구조 복원에 필요한 표본은 얼마나 되는가?

  - **Uncertainty Quantification** — 총인과효과 11의 신뢰구간은 얼마인가?

  - **Robustness** — 오차가 정규분포에 가까워지거나 숨은 교란변수가 존재하면 어떻게 되는가?
