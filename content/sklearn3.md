---
title: "Scikit-Learn"
part: 3
description: "Classification: recognising handwritten digits, and why accuracy alone can mislead, with confusion matrices, precision, and recall"
date: "2026-10-12"
categories: ["AI", "Python"]
tags: "machine-learning, scikit-learn, classification, mnist, precision-recall, sgd"
hidden: false
slug: "sklearn3"
image: "/assets/images/sklearn3/posts-meta.svg"
---

In [Part 2](/posts/sklearn2/), I predicted a number, the price of a house. This chapter of the Hands-On Machine Learning book predicts a category instead, and the task is to look at a small picture of a handwritten digit and decide whether it is a 5. Reading handwritten digits is a real job, for postcodes and cheques, and the pictures come from MNIST, the standard practice set: 70,000 of them, each 28 × 28 = 784 pixels. Asking only "is this a 5?" is the book's way of starting with the simplest version of the problem.

The lesson is how to tell whether an answer like this is any good, which is less obvious than it sounds. A program that says "not a 5" for every picture is right 91% of the time, because only about one picture in ten is a 5. The model that I trained was right 95% to 96% of the time, which sounds much better, but it found only 65% of the 5s.

## Key Points

**The lesson:** a high percentage of right answers can hide a poor model, when the answer I am looking for is rare. To see what is going on, I count four kinds of answer: 5s that it found, 5s that it missed, other digits it wrongly called 5s, and other digits that it rightly left alone. From those counts come two scores:

- **Of the pictures it called 5s, how many really were 5s.** For my model, 83.7%. This is called *precision*.
- **Of the real 5s, how many it found.** For my model, 65.1%. This is called *recall*.

The two pull against each other. If I make the model stricter about what it calls a 5, it is right more often when it says 5 (90.0%), but it misses more of them (it found only 48.0%). Which matters more depends on what the model is for.

**What I learned from it:**
- Compare any classifier with one that always gives the same answer, as the "not a 5" program does, before being impressed by its percentage.
- A count of every kind of right and wrong answer, called a confusion matrix, shows what the model gets wrong, which a single percentage cannot.
- The model here, a `SGDClassifier`, is the first in the series trained by *nudging*: its numbers start at zero and are moved a little, over and over, as I explain below. SGD stands for stochastic gradient descent.

The chapter also covers a third way to compare classifiers, the ROC curve, and how to classify all ten digits at once. I do not go into those here.

:::brain-power
Only about one image in ten is a 5. A classifier answers "is this a 5?" and is right 95% of the time. Before reading on, decide: is that a good classifier? What else would you want to know about it?
:::

## Quick Example

The "is this a 5?" classifier, trained on the 60,000 training images:

```python
from sklearn.linear_model import SGDClassifier

y_train_5 = (y_train == '5')  # True for all 5s, False for all other digits

sgd_clf = SGDClassifier(random_state=42)
sgd_clf.fit(X_train, y_train_5)
```

Here is how it did when I ran the notebook, scored on training images that were held back from it in each of three rounds, as in [Part 2](/posts/sklearn2/), next to a random forest and a "classifier" that always says "not a 5":

| Model | Accuracy | Precision | Recall |
|---|---|---|---|
| Always "not a 5" | 0.91 | — | 0 |
| SGD | 0.95 to 0.96 | 0.837 | 0.651 |
| SGD, stricter | — | 0.900 | 0.480 |
| Random forest | — | 0.990 | 0.872 |

"SGD" is the `SGDClassifier`; "stricter" is the same model with its threshold raised until 90% of the images it calls 5s really are 5s.

The confusion matrix of the `SGDClassifier`, the count of every kind of answer, tells the story behind its percentage: it called 3,530 of the 5s correctly, missed 1,891, and wrongly called 687 other digits 5s.

:::watch-it High accuracy can mean very little
A "classifier" that always says "not a 5" is right 91% of the time, because 5s are rare. The 5-detector's 95% to 96% is only a little better than doing nothing. Precision and recall show what accuracy hides: the 5-detector found only 65% of the real 5s.
:::

## What training means here

The `SGDClassifier` is the first model in this series that learns by nudging. It starts with all its numbers at zero, one weight for each of the 784 pixels plus one more, and then goes through the training images one at a time, nudging the 785 numbers a little after each image in the direction that would have made it less wrong. It passes over the 60,000 images again and again, up to 1,000 times, until the nudges stop helping. When I trained it on all ten digits with scaled pixels, it warned that it had used up those 1,000 passes before settling down: a reminder that nudging can run out of steps.

[Part 4](/posts/sklearn4/) shows this kind of training in detail. It is the same kind of step my [MiniGPT](/posts/minigpt-grown/) model takes, but MiniGPT needs [backpropagation](/posts/sklearn10/) to find its slopes, because it has many layers; a linear classifier like this one has only one, so its slope comes from a simple formula.

The chapter's other models learn as before: the [random forest](/posts/sklearn7/) is grown split by split, the support vector machine ([SVM](/posts/sklearn5/)) is solved directly, and [k-nearest neighbors](/posts/sklearn1/) just remembers all 60,000 images.

:::no-dumb-questions
**Q: What is the threshold?**

A: The `SGDClassifier` gives every image a score, and calls it a 5 when the score is above a threshold. Raising the threshold makes it more careful: its precision rose to 0.900, but its recall fell to 0.480, so it missed more than half of the 5s.

**Q: Which matters more, precision or recall?**

A: It depends on what the model is for. A filter that must never let a bad video through to children needs high precision about what it calls safe; a detector for shoplifters on camera can accept false alarms, if it catches most of them.

**Q: Why does the `SGDClassifier` start from zeros, when MiniGPT starts from random numbers?**

A: A linear model has one layer, so starting every weight at zero does no harm. In a network with many layers, neurons that start identical would get identical nudges and stay identical, so their starting numbers must be random.
:::

## Running the notebook in Jupyter

The chapter is in the notebook that goes with the book, [03_classification.ipynb](https://github.com/ageron/handson-ml3/blob/main/03_classification.ipynb). I ran everything before the exercise solutions, which took about 31 minutes on my Mac Studio, almost all of it in the cells that train on all 60,000 images three times over for cross-validation. Then I looked through the results in JupyterLab.

![](assets/images/sklearn3/jupyter-first-digit.webp)
*The first image in MNIST: 784 pixels, drawn as a 28 × 28 grid, and labelled as a 5*

![](assets/images/sklearn3/jupyter-hundred-digits.webp)
*The first 100 images: some digits are clear, and some would trouble a person*

![](assets/images/sklearn3/jupyter-accuracy-dummy.webp)
*The 5-detector scored 0.95 to 0.96 accuracy, but a classifier that always says "not a 5" scored 0.91*

![](assets/images/sklearn3/jupyter-confusion-matrix.webp)
*The confusion matrix: 3,530 5s found, 1,891 missed, and 687 other digits wrongly called 5s, which gives a precision of 0.837 and a recall of 0.651*

![](assets/images/sklearn3/jupyter-precision-recall-threshold.webp)
*Moving the threshold trades precision against recall: as one goes up, the other comes down*

![](assets/images/sklearn3/jupyter-forest-vs-sgd.webp)
*The random forest's precision/recall curve stays near the top right corner, well above the SGDClassifier's*

![](assets/images/sklearn3/jupyter-error-analysis.webp)
*The confusion matrix for all ten digits: the bright diagonal is right answers, and the column for 8 collects many of the mistakes*

:::bullet-points Classification, in short
- Accuracy can mislead when one class is rare; compare against a classifier that always gives the same answer.
- The confusion matrix counts every kind of right and wrong answer.
- Precision and recall pull against each other, and the threshold sets the balance.
- The `SGDClassifier` is the first model in this series trained by nudging.
:::

Next, [Scikit-Learn (Part 4)](/posts/sklearn4/) works through chapter 4: how linear models are trained, including gradient descent.

## References

- [Aurélien Géron's chapter 3 notebook](https://github.com/ageron/handson-ml3/blob/main/03_classification.ipynb) - for Hands-On Machine Learning with Scikit-Learn, Keras, and TensorFlow (third edition)
- [Scikit-Learn (Part 2)](/posts/sklearn2/) - an end-to-end project
- [scikit-learn](https://scikit-learn.org/) - the library's documentation
