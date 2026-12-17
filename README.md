# Lex

A personal vocabulary library: save the words and phrases you come across, with a definition, an example sentence and tags, then find them again with fuzzy search. A word of the day keeps old entries coming back.

**Live:** https://lex-six-lilac.vercel.app

<!-- Screenshot placeholder: home screen, library and add-entry form -->

## Features

- **Add and edit entries:** a word or phrase, its definition, an example sentence and any number of tags.
- **Library:** fuzzy search (MiniSearch) that ignores accents and case, plus filtering by tag.
- **Word of the day:** a different saved entry each day, with a greeting that changes with the time of day.
- **Per-user data:** each visitor gets an anonymous Firebase account. Firestore security rules restrict every document to its owner, and the rules have their own tests.
- **Mobile-first design:** a single-column layout with bottom navigation.

## Tech stack

Next.js 14 (App Router) · React · TypeScript · Tailwind CSS · Firebase (Auth, Firestore) · MiniSearch · Vercel

## Run it locally

Requires Node.js 18+ and a Firebase project with **Anonymous** sign-in and **Firestore** enabled.

```bash
npm install
cp .env.local.example .env.local   # fill in your Firebase web app config
npm run dev
```

Then open http://localhost:3000.

To run the Firestore security rules tests against the local emulator:

```bash
npm run test:rules
```

## Project structure

```
app/            pages: home, library, add, entry view and edit
components/     forms, navigation, UI building blocks
lib/            Firebase setup, Firestore queries, search, word of the day
types/          shared TypeScript types
firestore.rules security rules (tested in test/firestore.rules.test.mjs)
```
