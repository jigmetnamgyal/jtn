---
title: How a computer knows two sentences mean the same thing
date: 2027-05-08
kind: article
day: 128
figure: words
sample: true
summary: I thought search was about matching words. Then I placed a few hundred verses on a map and watched “I can’t sleep” land beside a line about letting go.
---
I typed “I can’t sleep” into a search box and got nothing back. There was a good verse for it. It just did not contain the word sleep.

That is how most search works. It looks for the same letters. If you and the writer chose different words, you never meet.

## Words as places

There is another way. Take a sentence and give it a place on a map. Sentences that mean similar things go close together. Sentences that have nothing in common go far apart.

{{words}}

Drag the dot around and watch which words light up. That is all the search does. It puts your words on the map and looks at who lives nearby.

A real map has hundreds of directions instead of two, which is hard to picture and easy to calculate. A model learns where to put things by reading a very large amount of text and noticing which words keep the same company.

## What went wrong

Short sentences were the first surprise. “I’m fine” sits in the middle of the map and pulls up whatever happens to be near. It does not say enough to have a real place.

The second surprise was opposites. **Love** and **hate** live close together, because people use them in the same kind of sentence. Near does not mean the same. It means about the same subject.

## What I kept

1. Ask for a whole sentence, not a word.
2. Show three answers, never one.
3. When the nearest answer is still far away, say so.

> A map is only useful if it also shows you where it is empty.

I built this into a small app in one evening. Making it say “I don’t know” took the rest of the week.
