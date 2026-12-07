---
title: Webcam Poker
summary: A two-player Texas Hold’em game that deals physical cards scanned by a webcam.
technologies: [Python, OpenCV, TensorFlow, Pygame]
order: 2
image:
  src: /assets/webcam-poker-preview.webp
  alt: The poker table and camera view during a replay of a sample hand.
  width: 480
  height: 270
---

## Problem and audience

Players with a physical deck and a webcam can use a digital table without typing each card’s rank and suit. The game reads the cards as players deal them and shows both hands and the community cards.

## What I built

I integrated an OpenCV card detector and a TensorFlow rank-and-suit classifier with a Pygame table. Players confirm a detected card with a keypress, and the game rejects duplicates. The table reveals the flop, turn, and river across successive rounds. At showdown, hands in the same category count as a draw.

## Engineering decision

I used a blue scanning surface to make the card’s outline easier to isolate. The detector finds four corners and corrects perspective before the classifier receives a 128 × 128 grayscale crop. The player confirms the label before it becomes part of the game state.

<figure>
  <img src="/assets/webcam-poker.jpg" alt="The poker table shows both players’ hands and the community cards beside the detector’s view of the queen of hearts." width="1600" height="900" loading="lazy">
  <figcaption>The sample hand replays bundled card images through the game’s camera input.</figcaption>
</figure>

## Verification

The recorded training run peaked at 74.30% accuracy on its validation split and ended at 72.84%. A repository test checks that all 52 labels match the training folders and the game’s artwork. The sample replay illustrates the camera-to-table flow.

[View the source and run the game](https://github.com/Awee3/video-image-processing) · [Read the training log](https://github.com/Awee3/video-image-processing/blob/main/training/history/grayscale.log)
