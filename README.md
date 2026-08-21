# Chitchat

A real-time chat app built with Next.js. This project is for the Senior Frontend
Engineer take-home assignment.

## What It Does

A user can log in with a phone number and name. Then they can find people and chat
with them in real time. It supports two types of chats:

- One-to-one chats with another person.
- Group chats with multiple people.

A user can send messages, see the message history, and get new messages without
refreshing the page. The chat view scrolls to the newest message by itself, but it
does not force the user down if they are reading older messages.

## Features

- Login with phone number and name. New users are registered automatically.
- Search people by name or phone number.
- Start a one-to-one chat.
- Create a group chat with multiple participants.
- See the full message history.
- Send messages in real time.
- New messages appear without refreshing.
- Loading, empty, and error states are handled.
- Auto-scroll to the newest message.
- A "new messages" button when the user has scrolled up.

## Tech Stack

- Next.js (App Router)
- React
- Tailwind CSS
- Socket.io Client
- npm

I chose Next.js because it gives a clean structure and is easy to deploy. I used
Tailwind because it makes the UI fast to build and keep consistent. I used Socket.io
for real-time updates because the provided API already uses it.

## How I Made It

First I read the assignment. Then I studied the API from the Swagger docs before I
wrote any code.

I used a few AI tools to plan the work.

- I used ChatGPT for the requirements and to think about the features.
- I used Claude to structure the plan and break it into small steps.
- I used DeepSeek to review the API and check my approach.

After that I wrote the full plan in [WORKPLAN.md](./WORKPLAN.md). I followed the plan
part by part, so each part could be built and checked on its own.

## API

The API is provided by the assignment. The REST API and the Socket.io server are
documented in the docs folder.

The main endpoints are:

- Login or register with a phone number and name.
- Get the current user.
- Search users.
- List conversations.
- Start a direct conversation.
- Get message history.
- Send a message.
- Create a group.

## Project Structure

The code is split into a few clear parts.

- `src/app` holds the pages and layouts.
- `src/components` holds the UI parts, split into chat, landing, and small shared parts.
- `src/hooks` holds the custom React hooks for data and real-time.
- `src/lib` holds the API client, auth helpers, socket, and utilities.
- `docs` holds the API documentation.

## Run Locally

```bash
npm install --include=dev
npm run dev
```

Then open http://localhost:3000.

## Environment Variables

I used environment variables so the API URLs are not written in many places.

Make a `.env.local` file with:

```env
NEXT_PUBLIC_API_URL=https://frontend-task-chatapp.onrender.com/api
NEXT_PUBLIC_SOCKET_URL=https://frontend-task-chatapp.onrender.com
```

## Build

```bash
npm run build
```

## Live Demo

The app is deployed on Vercel. The landing page is at the root URL and the chat app
is at the `/app` route.

## Credits

Created and maintained by [Pradipta Sarker](https://github.com/axiomshuvo) ✨
