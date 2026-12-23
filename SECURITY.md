# Security

This repository is the code for my portfolio site, https://www.macdmrk.dev.
It has no releases or versions: only the live site and the `main` branch are
kept up to date.

## Reporting a problem

If you find a security issue in the site, please report it privately instead
of opening a public issue:

- through GitHub: the **Security** tab of this repository, then
  **Report a vulnerability**, or
- by email, to the address on https://www.macdmrk.dev/contact.

It helps to include the page or request involved, the steps to reproduce it,
and what you were able to see or do. I'll reply as soon as I can and let you
know when it's fixed.

## What's covered

- the site's pages, including the demos under `/demos`
- the chat assistant's endpoint, `/api/pingu`
- the code and history of this repository

Getting the chat assistant to say something odd in your own chat isn't a
security issue on its own, since only you see your chat. It is one if it
shows information it shouldn't have, or affects other visitors.

Please don't run load tests or send large numbers of requests to
`/api/pingu`. Each question can cost money.
