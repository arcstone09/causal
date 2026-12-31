---
title: "Graphical Models at a Glance"
short: "A Bird's-Eye View"
date: "2026-12-31"
genre: study
tags: ["Graphical Model", "Causal Inference"]
series: ["Graphical Model"]
description: "When does an arrow in a DAG mean causation? Explore modeling, learning, inference and statistical theory through Bayesian networks and LiNGAM."
coverAlt: "A two-peaked probability surface shown as a grid, a point cloud, contours and a translucent sheet"
draft: false
toc: true
typora-copy-images-to: ./images
---



# Four Aspects of Graphical Model research

Research on graphical models spans four broad areas of study. In this post, I’ll take a bird’s-eye view of *modeling*, *learning*, *inference*, and *statistical theory*.



A ***graphical model*** uses a graph to represent the structure of the joint distribution of several random variables.

## Modeling

![Modeling](./images/Modeling.png)

### Probabilistic Modeling

***Probabilistic modeling*** uses probability distributions to describe uncertainty about variables and the statistical dependencies between them. The central question is how likely one event is once we’ve observed another. Consider two variables.

- $X$ = whether it rains
- $Y$ = whether people use umbrellas

Probabilistic modeling helps us answer questions like these.

- Given that it’s raining, how likely are people to use umbrellas? → $P(Y\mid X)$
- Given that people are using umbrellas, how likely is it to be raining? → $P(X\mid Y)$

Now take this one step further. When we use a **graph** to represent relationships among the random variables in a probability model, we get a ***probabilistic graphical model (PGM)***. One such model, a ***Bayesian network (BN)***, expresses a joint distribution in terms of conditional probabilities. Suppose the random variables $X$, $Y$, and $Z$ represent time spent studying, exam score, and whether a student passes, respectively. By the chain rule of probability, $P(X,Y,Z)=P(X)P(Y\mid X)P(Z\mid X,Y)$. Now suppose we establish that the distribution factors according to the graph $X\longrightarrow Y\longrightarrow Z$. In mathematical terms, this gives us $P(X,Y,Z)=P(X)P(Y\mid X)P(Z\mid Y)$. Comparing this factorization with the chain rule shows that $P(Z\mid X,Y)=P(Z\mid Y)$, or equivalently, $Z\perp\!\!\!\perp X\mid Y$. In words, once we know a student’s exam score, knowing how long the student studied tells us nothing more about whether they passed. A directed graph with no directed cycles, like $X\longrightarrow Y\longrightarrow Z$, is called a ***directed acyclic graph (DAG)***.

Generalizing this example gives us the definition of a Bayesian network. The joint distribution factors as $P(X_1,\ldots,X_n) =\prod_{i=1}^{n}P(X_i\mid \mathrm{Pa}(X_i))$. Here, $\mathrm{Pa}(X_i)$ denotes the parents of $X_i$, the variables with arrows pointing directly to $X_i$.

Two questions come to mind.

- Given a probability distribution and the conditional independences among its variables, is there a unique DAG that represents it? Conversely, does a DAG uniquely determine the distribution or the conditional independences among the variables?
- If a graph is just a picture of an equation, why use one?

The answer to the first question is *no in both directions*. In general, probability distributions and DAGs have a many-to-many relationship. Suppose a joint distribution $P(X,Y,Z)$ satisfies the conditional independence $X\perp\!\!\!\perp Z\mid Y$. We can factor the same joint distribution in three ways, each corresponding to a different DAG.

- $P(X)P(Y\mid X)P(Z\mid Y)$ : $X\rightarrow Y\rightarrow Z$
- $P(Y)P(X\mid Y)P(Z\mid Y)$ : $X\leftarrow Y\rightarrow Z$
- $P(Z)P(Y\mid Z)P(X\mid Y)$ : $X\leftarrow Y\leftarrow Z$

So several DAGs can represent the same probability distribution. Going the other way, a DAG alone may leave some of the distribution’s conditional independences unspecified. In the DAG $X\rightarrow Y\rightarrow Z$, the only conditional independence implied by d-separation is $X\perp\!\!\!\perp Z\mid Y$. The actual distribution may or may not have additional independences. The term to remember here is *faithfulness*.

Now let’s turn to the second question. What do we gain by using a graph? First, we can reduce the number of parameters we need to estimate. Consider 30 binary random variables, $X_1,\ldots,X_{30}\in\{0,1\}$. Without any independence assumptions, their joint distribution has $2^{30}-1=1,073,741,823$ free parameters, roughly a billion. Suppose instead that the variables form a Markov chain in which each variable depends only on its immediate predecessor. The joint distribution then factors as $P(X_1,\ldots,X_{30}) =P(X_1)\prod_{i=2}^{30}P(X_i\mid X_{i-1})$. We need one parameter for the distribution of $X_1$ and two for each remaining variable, one for each possible value of its parent, 0 or 1. That brings the total down to $1+29\times2=\boxed{59}$ free parameters. Assuming a particular graph structure can dramatically reduce the dimension of the distribution we need to estimate.

Second, a graph saves us from checking conditional independences one by one. Suppose we have 100 random variables and want to investigate the conditional independence of two of them, $X_1,X_2$. We can condition on any subset of the other 98 variables. In the statement $X_1\perp\!\!\!\perp X_2\mid S$, we can choose any $S\subseteq\{X_3,\ldots,X_{100}\}$. The number of possible conditioning sets $S$ is $2^{98}\approx3.17\times10^{29}$. Listing and testing every such conditional independence would be impractical. If we already know the DAG, however, we can use **d-separation** to check whether a particular conditional independence follows from the graph. (That’s another unfamiliar term, along with faithfulness. I’ll cover it in a later post.)

You might still wonder whether a graph is just a convenient way to write down equations. Strictly speaking, there’s some truth to that. Drawing a graph on a screen is an act of visualization. A computer can store the graph as an adjacency matrix or an adjacency list without ever drawing it. The real advantage comes from **introducing the graph as a mathematical object**. Think of linear algebra. We could solve the simultaneous equations $\begin{aligned} 2x+3y&=5\\ 4x+7y&=9 \end{aligned}$ directly. Why go to the trouble of writing them as $\begin{pmatrix} 2&3\\ 4&7 \end{pmatrix} \begin{pmatrix} x\\y \end{pmatrix} = \begin{pmatrix} 5\\9 \end{pmatrix}$? Introducing matrices gives us access to the theory and algorithms behind rank, eigenvalues, inverses, singular value decomposition (SVD), and more. Graphs work much the same way. Graph theory lets us turn complex probability problems into questions about connectivity, paths, and separation.

| Problem in probability | Graph-theoretic approach |
| ---------------------------------- | -------------------- |
| Checking conditional independence | d-separation |
| Determining whether DAGs imply the same independences | Markov equivalence |
| Finding a set of variables to adjust for confounding | Backdoor criterion |
| Identifying the effect of an intervention | do-calculus |
| Computing marginal probabilities | Variable elimination |
| Performing probabilistic inference efficiently | Belief propagation |



A ***Markov random field (MRF)*** differs from a BN in that it uses an undirected graph, such as $X\;—\;Y\;—\;Z$, to represent a probability distribution. I’ll go into more detail in a later post.



### Causal Modeling

***Causal modeling*** gives a mathematical description of causal relationships among variables and the mechanisms that generate the data. Its central question is how one variable would change if we deliberately changed another. Let’s go back to the rain and umbrella example. *“If I made people use umbrellas, would that make it more likely to rain?”* Of course not. In mathematical terms, $\underbrace{P(X=1\mid Y=1)}_{\text{Observing umbrella use}} \quad\neq\quad \underbrace{P(X=1\mid do(Y=1))}_{\text{Making people use umbrellas}}$. What we want to establish is the direction of causation. Rain causes people to use umbrellas, and the reverse doesn’t hold. Representing these relationships is the aim of causal modeling. A ***structural causal model (SCM)*** gives us a concrete mathematical way to do that. Identifying causal relationships is a much more demanding task than finding conditional independences.

Consider the example of hours of sleep, time spent studying, and exam score. We can use an SCM to write down the causal relationships among these variables.

$\begin{aligned} X &:= U_X \\ Y &:= 0.5X+U_Y \\ Z &:= 2X+3Y+U_Z \end{aligned}$

Notice the change from $=$ to $:=$. In ordinary algebra, if $Y=aX+U_Y$ and $a\neq 0$, we can rearrange the equation to get $X=\frac{1}{a}Y-\frac{1}{a}U_Y$. In an SCM, however, $Y:=aX+U_Y$ and $X:=\frac{1}{a}Y-\frac{1}{a}U_Y$ describe two distinct mechanisms. In the first, $X$ is a cause of $Y$. In the second, $Y$ is a cause of $X$. Under suitable assumptions, we can use tests of independence, tests of Gaussianity, and other tools to determine which mechanism is consistent with the observed data. I’ll discuss the details in a later post.

If we set aside the coefficients and specific functional forms in an SCM and draw arrows only from direct causes to their effects, we obtain a **causal DAG** for an acyclic model. Here the relationship between the model and its graph differs from what we saw in probabilistic modeling. An acyclic SCM determines a unique causal DAG. (A cyclic SCM cannot be represented by a DAG.) Conversely, a causal DAG specifies a unique causal structure, even though many SCMs can share that structure. For example, the SCMs $Y:=2X+U_Y$ and $Y:=X^2+U_Y$ have the same causal DAG, $X\longrightarrow Y$, but different causal mechanisms. The DAG represents the causal structure. The SCM represents both the structure and the mechanisms.



## Learning

![Learning](./images/Learning.png)

Modeling asks how we can represent a real-world phenomenon mathematically. *Learning asks how we can recover the model from the available data.* For example, suppose the following SCM describes the relationships among three variables $X,Y,Z$.

$\begin{aligned} X &:= U_X\\ Y &:= 2X+U_Y\\ Z &:= 3X+4Y+U_Z \end{aligned}$

This model contains two kinds of information.

- The **structure** consists of the arrows $X\to Y,\ X\to Z,\ Y\to Z$.
- The **parameters** include the coefficients $2,3,4$ for the causal relationships, along with the parameters of the error distributions.

In practice, though, we usually get only a table of observations like this one.

| Observation | X | Y | Z |
| ------ | ---- | ---- | ---- |
| 1      | 1.0  | 2.1  | 11.2 |
| 2      | 2.0  | 3.8  | 21.5 |
| 3      | 3.0  | 6.2  | 33.6 |
| ⋮      | ⋮    | ⋮    | ⋮    |

With just these hypothetical data, we have to answer questions like the following.

- Which variables are connected?
- Which variable is the cause and which is the effect?
- How much influence does each variable have?
- Which of several candidate models should we choose?

These are the questions we tackle in **learning**. If you’re familiar with deep learning, you might think of training a neural network with gradient descent and backpropagation. Here, “learning” has the broader sense of figuring something out from data. Of course, we may use a variety of algorithms to find numerical solutions. Here’s how modeling and learning compare.

| Aspect | Modeling | Learning |
| --------- | ---------------------------- | ----------------------------- |
| Central question | How do we represent the phenomenon? | How do we learn the model? |
| Main task | Specify the model’s form and assumptions | Estimate the structure and parameters from data |
| Examples | Linear SCM, Bayesian network | MLE, PC, DirectLiNGAM |

Two major branches of learning are statistical learning and causal discovery. Statistical learning asks, *How well can we predict Y if we know X?* It focuses on probability distributions, dependencies, and prediction functions. Common methods include MLE, MAP, and the graphical lasso. Causal discovery asks, *Does X cause Y?* Its focus is the causal structure. Examples include PC, GES, and LiNGAM. This distinction corresponds naturally to the one we drew earlier between probabilistic and causal modeling. The two areas overlap considerably, though. Causal discovery makes extensive use of statistical learning.

We can divide statistical learning into parameter learning, structure learning, and model selection according to what we want to learn. Consider the model $Y=aX+\epsilon_Y$.

- Estimating $a$ → Parameter learning (coefficients, variances, probabilities, and so on)
- Determining whether $X\to Y$ or $Y\to X$ → Causal structure learning (which variables are connected and in which direction)
- Choosing between a linear and a nonlinear model → Model selection (which candidate model is appropriate)



### Parameter Learning

Parameter learning is the problem of estimating the parameters of a model whose structure we already know. Many methods from mathematical statistics fall into this category, including maximum likelihood estimation (MLE), maximum a posteriori (MAP) estimation, Bayesian estimation, and the expectation-maximization (EM) algorithm.

### Structure Learning

In structure learning, we use the data to determine the model’s structure. Recall that in parameter learning, we already knew which variables belonged in the model. Now suppose we don’t know which of the following three models is appropriate.

$\begin{aligned} M_1 &: Z=\beta_1X+\epsilon\\ M_2 &: Z=\beta_2Y+\epsilon\\ M_3 &: Z=\beta_1X+\beta_2Y+\epsilon \end{aligned}$

This time, we need to determine both the values of the coefficients and which variables should be connected. In a graphical model, that means learning which pairs of nodes have an edge between them. The graphical lasso and the Chow–Liu algorithm are two methods for tackling this problem.

### Model Selection

Model selection asks which of several candidate models to use. Suppose we have two candidates.

$M_1:Y=\beta_0+\beta_1X+\epsilon$,  $M_2:Y=\beta_0+\beta_1X+\cdots+\beta_{10}X^{10}+\epsilon$

In general, a more complex model can fit the training data better. Always choosing the most complex model, though, can lead to overfitting. We therefore need to weigh goodness of fit against complexity or consider how well a model predicts new data. AIC, BIC, and cross-validation are common ways to evaluate candidate models.

Structure learning and model selection overlap considerably. For instance, we can treat several graph structures as candidate models and use BIC to choose among them. See [Stanford’s lecture notes on learning the structure of Bayesian networks](https://ermongroup.github.io/cs228-notes/learning/structure/).

### Causal Discovery

Causal discovery uses data and causal assumptions to learn the causal structure among variables. Let’s return to our example of rain and umbrellas. Suppose we collected the following hypothetical data over 100 days.

| | Umbrella used | No umbrella | Total |
| ---------- | --------- | ----------- | ---- |
| Rain | 16 | 4 | 20 |
| No rain | 8 | 72 | 80 |
| Total | 24 | 76 | 100 |

Statistical learning gives us the estimates $\hat P(Y=1\mid X=1)=\frac{16}{20}=0.8$ and $\hat P(X=1\mid Y=1)=\frac{16}{24}\approx0.667$.

Now consider two Bayesian networks.

- **Model A** has $X\rightarrow Y$, with $P(X,Y)=P(X)P(Y\mid X)$.

- **Model B** has $X\leftarrow Y$, with $P(X,Y)=P(Y)P(X\mid Y)$.

Both models give the same probability that it rains and people use umbrellas. They also agree on the probabilities of the other three outcomes.

 $\begin{aligned} A &: 0.2\times0.8=0.16\\ B &: 0.24\times\frac{2}{3}=0.16 \end{aligned}$

In this case, the two models even have the same maximum likelihood and the same number of free parameters, so their AIC and BIC values are identical. How, then, can we tell which direction is the true causal direction? This is precisely the problem of causal discovery. When the observational distribution alone cannot distinguish between the two directions, we need additional assumptions, interventional data, or background knowledge.

The four categories on the right side of the figure represent different approaches to this problem.

- ① Constraint-based methods use conditional independences found in the data to narrow down the set of possible causal graphs. Suppose we find that $X\not\!\perp\!\!\!\perp Y$ and $X\perp\!\!\!\perp Y\mid Z$. Under appropriate assumptions, including the causal Markov condition and faithfulness, the candidate structures include $X\rightarrow Z\rightarrow Y$, $X\leftarrow Z\rightarrow Y$, and $X\leftarrow Z\leftarrow Y$. These three structures imply the same conditional independences, so those independences alone cannot tell them apart. (A set of graphs like this is called a **Markov equivalence class (MEC)**. I’ll return to this term in a later post.)
  - PC infers causal structure under the assumption that there are no hidden common causes.
  - FCI allows for the possibility of unobserved common causes.
  - RFCI improves the computational efficiency of FCI.
- ② Score-based methods assign a score to each candidate graph and search for the best-scoring structure.
  - GES carries out a greedy search over Markov equivalence classes.
  - FGES improves the computational efficiency of GES.
  - GIES incorporates interventional data into the search for a structure.

- ③ Hybrid methods combine constraint-based and score-based approaches. Examples include **MMHC and GFCI**. This [review of causal discovery methods](https://www.frontiersin.org/journals/genetics/articles/10.3389/fgene.2019.00524/full) compares the assumptions these three approaches make and the kinds of graphs they return.

- ④ Functional models use assumptions about the functional form of the structural equations and the distributions of the errors to determine the direction of causation. LiNGAM, which I’ll be covering in depth, belongs to this category. Consider two continuous variables $X,Y$. In the direction $X\rightarrow Y$, we have $Y=aX+\epsilon_Y$. In the opposite direction, $Y\rightarrow X$, we have $X=bY+\epsilon_X$. With ordinary linear regression, we can fit either equation. But suppose the LiNGAM assumptions hold and the true causal direction is $X\to Y$. If we fit both regressions at the population level, the independence of the predictor and the residual depends on the direction of regression.

  | Regression direction | Predictor and residual uncorrelated? | Predictor and residual independent? |
  | ---------- | ------------------------ | ---------------------- |
  | \(X\to Y\) | O                        | O                      |
  | \(Y\to X\) | O                        | X                      |

  We can use this **asymmetry** to identify the direction of causation. Examples of methods in this family include ICA-LiNGAM, DirectLiNGAM, and RESIT.



## Inference

![Inference](./images/Inference.png)

*How can we use a model to answer the questions we care about?* That’s the focus of inference. Suppose we’ve specified an SCM and learned the causal structure and the coefficients from data. Inference is where we use that model to calculate what we actually want to know.

Here again, we can distinguish two broad categories. Probabilistic inference asks, *What happens when we observe something?* It estimates $P(Y\mid X=x)$. Causal inference asks, *What happens when we intervene?* It estimates $P(Y\mid do(X=x))$. “What’s the pass rate among students who took the course?” is a question of the first kind. “What would the pass rate be if we made students take the course?” is a question of the second kind.

Let’s look at probabilistic inference first. Suppose a Bayesian network gives us the joint distribution $P(X,Y,Z)$. We can now use this distribution to answer a range of questions.

### Query Types

Here are three types of queries and what each one asks.

| Query type | Expression | Question |
| ----------- | ------------------------- | ------------------------------------- |
| Marginal | $P(Y)$ | What is the distribution of Y? |
| Conditional | $P(Y\mid X=x)$ | What is the distribution of Y given that we observed X = x? |
| MAP | $\arg\max_y P(y\mid X=x)$ | Which value of Y is most likely given that we observed X = x? |

### Exact Inference and Approximate Inference

With hundreds or thousands of variables, computing probabilities exactly can be extremely expensive. This leads to two broad approaches to computation.

|           | Exact Inference                              | Approximate Inference                           |
| --------- | -------------------------------------------- | ----------------------------------------------- |
| Meaning | Exact inference | Approximate inference |
| Goal | Compute the exact answer implied by the model | Approximate the answer at a lower computational cost |
| Common methods | Variable elimination, junction tree, Viterbi | MCMC, variational inference, particle filtering |



Now let’s turn to causal inference. We use causal assumptions and data to infer the effects of interventions or to reason about counterfactual outcomes.

### Causal Queries

The first step is to define what we want to know. Let $X$ indicate whether a student takes the course and $Y$ whether the student passes the exam.

- **Intervention** — What would the pass rate be if we had every student take the course?
- **ATE** — On average, how much would taking the course change the pass rate?
- **Counterfactual** — This student took the course and passed. What would have happened if they hadn’t taken it?

We can write the average treatment effect (ATE) as $\mathrm{ATE} = E[Y\mid do(X=1)] - E[Y\mid do(X=0)]$.

### Identification

At this stage, we ask whether our assumptions and the observational distribution are enough to determine the causal effect of interest. For example, we want to know $P(Y\mid do(X=x))$, but the data give us only $P(X,Y,Z)$.

If $Z$ is a valid adjustment set for confounding, we can rewrite the quantity of interest as $P(Y\mid do(X=x)) = \sum_z P(Y\mid X=x,Z=z)P(Z=z)$.

The left-hand side contains the intervention operator $do$. Every quantity on the right-hand side comes from the observational distribution. Expressing a causal quantity in terms of the observational distribution in this way is what we mean by identification. Common tools include the backdoor criterion, the front-door criterion, do-calculus, and the ID algorithm.

### Estimation

Once we’ve identified the causal effect, we need to estimate its numerical value from a finite sample. Suppose we plug our data into the expression above and obtain the following estimates.

| Intervention | Estimated pass rate |
| ------------------ | ----------- |
| All students take the course | 65% |
| No students take the course | 55% |

We then have $\widehat{\mathrm{ATE}}=0.65-0.55=0.10$. We estimate that, on average, taking the course raises the pass rate by 10 percentage points. Common methods include standardization, IPW, AIPW, DML, and TMLE. See [Pearl’s overview of identification and estimation in causal inference](https://ftp.cs.ucla.edu/pub/stat_ser/r350.pdf).

### Identification vs Estimation

If a causal effect is unidentified, collecting more observational data of the same kind generally won’t tell us what the effect is.

|             | Identification                  | Estimation            |
| ----------- | ------------------------------- | --------------------- |
| Korean term | 식별 | 추정 |
| Central question | Can we determine the effect in principle? | What is its numerical value? |
| What we work with | The population distribution and causal assumptions | A finite sample |
| Main concerns | Whether the available information and assumptions suffice | Bias, variance, sample size |
| Common methods | Backdoor adjustment, do-calculus | IPW, DML, TMLE |



## Statistical Theory

We’ve seen how to specify a model, learn it from data, and use it to answer questions. Statistical theory studies ***when these procedures are mathematically justified and how much we can trust their results***.

![statistical-theory-en](./images/statistical-theory-en.png)



### Identifiability, Sample Complexity

*Can we learn what we want to know from the data in the first place?* This is the fundamental question here.

- Identifiability — If we knew the population distribution perfectly, could we uniquely determine the quantity or structure of interest?
- Sample complexity — How many observations would we need to achieve the desired accuracy and confidence?

LiNGAM is a good example. In a linear Gaussian SCM, even perfect knowledge of the observational distribution may leave us unable to distinguish between causal directions. LiNGAM establishes the **identifiability** of the causal structure through additional assumptions, including non-Gaussianity.

How much data would we actually need to recover the causal structure correctly? Would 100 observations be enough, or would we need 10,000? That’s a question of sample complexity.



### Asymptotic Properties

*How does what we learn change as the sample size grows?* Let $\theta$ be the true parameter. For a sample of size $n$, denote the estimator by $\hat\theta_n$.

- Consistency — $\hat\theta_n\xrightarrow{p}\theta$. Does the estimator converge to the true value?
- Convergence rate — $\hat\theta_n-\theta=O_p(n^{-1/2})$. How quickly does it converge?
- Asymptotic normality — $\sqrt n(\hat\theta_n-\theta)\xrightarrow{d}N(0,V)$. Does the suitably scaled estimation error converge in distribution to a normal random variable?



### Reliability of Results

*How much can we trust the results we obtain?*

- Uncertainty quantification — How much uncertainty is there in our estimate?
- Robustness — How much do the results change when the model’s assumptions fail?

Suppose we estimate that taking the course raises the pass rate by 10 percentage points. The two hypothetical results below would have quite different implications.

| | Estimated effect | 95% confidence interval |
| ------ | --------- | ------------ |
| Study A | +10%p | [8, 12]%p |
| Study B | +10%p | [-4, 24]%p |

Putting a number on this uncertainty is the goal of uncertainty quantification. To assess robustness, we might ask how much the results would change if there were an unobserved confounder or if the model’s linearity assumption failed.



### Summary

Let’s put the four areas we’ve covered together in a single figure.

![four-areas-en](./images/four-areas-en.png)

Statistical theory provides the mathematical foundation for the other three areas.

| Area | Central question |
| ---------------------- | -------------------------------------- |
| **Modeling** | How do we represent the phenomenon? |
| **Learning** | How do we learn the model from data? |
| **Inference** | What questions can we answer with the model? |
| **Statistical Theory** | Under what conditions are these methods valid? |

The figure reads from left to right, following the typical progression of a research project. In practice, if we already know the causal structure, we can skip causal discovery.



LiNGAM illustrates how these four areas fit together. I’ll be returning to it in future posts. Consider the following SCM.

 $\begin{aligned} X&:=U_X\\ Y&:=aX+U_Y\\ Z&:=bX+cY+U_Z \end{aligned}$

- ① Modeling — How should we represent the data-generating process?

  - We use linear structural equations.

  - We assume acyclicity.

  - We assume that the exogenous variables are mutually independent and non-Gaussian.

  - Together, these choices define the LiNGAM model.

- ② Learning — How do we learn the model from actual data?

  - We use a method such as DirectLiNGAM to estimate the causal structure and the coefficients.

  - Suppose our estimates are $\hat a=2$, $\hat b=3$, and $\hat c=4$.

- ③ Inference — How much does Z change if we intervene on X?

  - There are two paths along which X affects Z.

  - The direct effect along $X\to Z$ is $b=3$.

  - The indirect effect along $X\to Y\to Z$ is $ac=2\times4=8$.

  - The estimated total causal effect is therefore $\hat b+\hat a\hat c=11$.

  - In other words, we estimate that increasing X by one unit raises the expected value of Z by 11 units.

- ④ Statistical Theory — How much can we trust these results?

  - **Identifiability** — Can we uniquely determine the direction of causation?

  - **Consistency** — As the sample size grows, do we recover the true causal structure and coefficients?

  - **Convergence rate** — How quickly does the estimation error decrease?

  - **Asymptotic normality** — What is the asymptotic distribution of the coefficient estimators?

  - **Sample complexity** — How many observations do we need to recover the causal structure?

  - **Uncertainty quantification** — What is the confidence interval for our estimated total causal effect of 11?

  - **Robustness** — What happens if the errors are nearly Gaussian or there is a hidden confounder?
