# Chitchat

A real-time chat app built with Next.js. This project is for the Senior Frontend
Engineer take-home assignment.

## Overview

Chitchat is a chat application where a user can log in with a phone number and a
name, find other people, and talk with them in real time. There is no separate
sign-up flow: a new phone number is registered automatically, and an existing
number logs the user back in.

The app supports two kinds of conversations:

- One-to-one chats with another person.
- Group chats with multiple participants.

Users can search for people, send messages, read full message history, and see
new messages arrive without refreshing the page. The chat view auto-scrolls to
the newest message, but it does not force the user down if they have scrolled up
to read earlier messages.

## Features

- Login with phone number and name; new users are registered automatically.
- Search users by name or phone number.
- Start a one-to-one conversation.
- Create a group conversation with multiple participants.
- Read full message history with sender, receiver, and timestamps distinguished.
- Send messages with optimistic updates, pending, delivered, and failed states.
- Retry a failed message.
- Real-time updates through Socket.io, with no page refresh.
- The chat with the newest message jumps to the top of the list.
- Total message counts shown per conversation.
- Unread message badges with a count tooltip for chats that are not open.
- Search covers people, group names, and phone numbers, including already-open chats.
- Auto-scroll to the newest message, with no forced scrolling while reading.
- A "new messages" jump button when the user has scrolled up.
- Loading, empty, and error states handled throughout.
- Responsive layout with a mobile sidebar drawer.
- A polished landing page with feature and how-it-works sections.

## Tech Stack

- Next.js (App Router)
- React
- Tailwind CSS
- Socket.io Client
- npm

## Why These Choices

I chose Next.js because it gives a clean, production-ready structure and is easy
to deploy to Vercel. The App Router keeps pages and layouts well organized.

I used React because it is the natural fit for an interactive chat UI with
frequent state updates.

I used Tailwind CSS because it lets me build a consistent, responsive interface
quickly without maintaining many separate CSS files.

I used Socket.io Client because the provided API already exposes a Socket.io
server, so it is the simplest way to get real-time message and conversation
updates.

I kept the code split into `lib`, `hooks`, and `components` folders so the API
client, data-fetching hooks, and UI stay separated and maintainable.

## Setup

```bash
npm install --include=dev
npm run dev
```

Then open http://localhost:3000.

## Environment Variables

The API and socket URLs are kept in environment variables so they are not
written in many places.

Create a `.env.local` file with:

```env
NEXT_PUBLIC_API_URL=https://frontend-task-chatapp.onrender.com/api
NEXT_PUBLIC_SOCKET_URL=https://frontend-task-chatapp.onrender.com
```

A `.env.example` file with the same values is also included.

## API Documentation

The full API documentation is in [docs/API.md](./docs/API.md). It includes:

- Base URLs and authentication setup.
- A step-by-step testing checklist for every endpoint.
- Request and response examples.
- A clean API design proposal.
- Issues found in the live API and how the frontend handles them.

## Project Structure

- `src/app` — pages and layouts for the landing, chat, and login routes.
- `src/components/chat` — chat UI parts.
- `src/components/landing` — landing page sections.
- `src/components/shared` — shared UI and the auth guard.
- `src/hooks` — custom hooks for data and real-time.
- `src/lib` — API client, auth helpers, socket utilities, and local stores for unread and message counts.
- `docs` — API documentation.

## Design Decisions

- **Route groups.** I used `(chat)` and `(auth)` route groups so `/app` can be
  protected while `/app/login` stays public, without polluting the URL.
- **Shared state at the chat shell.** Conversation and message state live in a
  single shell component so the sidebar, message list, composer, and socket can
  all stay in sync.
- **Optimistic sending.** A message is added locally first, then marked as
  delivered or failed when the server responds. This makes sending feel instant.
- **Socket callbacks via refs.** The socket hook stores its callbacks in a ref so
  listeners always call the latest handlers without reconnecting.
- **Auth errors as an event.** When the API detects a missing or expired token,
  it clears the session and dispatches an event that the auth guard listens to
  and redirects with the router.

## API Issues Found

These observations came from testing the live API and inform the frontend:

- A missing token returns `400` with `code: NO_TOKEN`, not `401`.
- Empty and whitespace-only messages are accepted by the server.
- `GET /conversations` wraps its list in a `data` property.
- Direct and group conversations use different shapes.
- `POST /conversations` returns a shortened shape, not a full list entry.
- The health check is at the root URL, not under `/api`.

The frontend handles each of these explicitly. The details are recorded in
[docs/API.md](./docs/API.md).

## AI Usage

I read the assignment first, then studied the API before writing code.

I used a few AI tools during the process:

- **ChatGPT** — for understanding the requirements and brainstorming features.
- **Claude** — for structuring the plan and breaking the work into small steps.
- **DeepSeek** — for reviewing the API and checking my approach.

The AI tools helped me plan and explore ideas, but the actual implementation
decisions were made by hand. The plan was written down in [WORKPLAN.md](./WORKPLAN.md)
and followed part by part, so each part could be built and checked on its own.

## Future Improvements

With more time, I would:

- Add message pagination for long conversations.
- Add typing indicators.
- Add read receipts and delivery status.
- Add group rename and member management.
- Add persistent message drafts.
- Add a dark/light theme toggle.
- Improve the landing page with animations and more interactivity.

## Live Demo

The app is deployed on Vercel. The landing page is at the root URL and the chat
app is at the `/app` route.

- [Landing Page](https://chitchat-weld-seven.vercel.app)
- [Chat App](https://chitchat-weld-seven.vercel.app/app)

## Credits

Created and maintained by [Pradipta Sarker](https://github.com/axiomshuvo) ✨
