# Workplan — Chitchat

This file is the master plan. The work is split into small parts. Each part is done
on its own, checked, and then the next part is started. Errors are fixed before
moving forward.

## Fixed Decisions

- Next.js App Router is used.
- JavaScript is used. TypeScript is not used.
- Tailwind CSS is used for styling.
- npm is used for packages.
- `socket.io-client` is used for real-time.
- Vercel is used for deployment.
- Three routes are used: `/`, `/app`, and `/app/login`.

## Fixed API Reference

- REST base: `https://frontend-task-chatapp.onrender.com/api`
- Socket base: `https://frontend-task-chatapp.onrender.com` (root, not `/api`)
- Auth header: `Authorization: Bearer <token>`
- Socket handshake: `io(SOCKET_URL, { auth: { token } })`

| Method | Path                           | Body / Params              | Purpose                            |
| ------ | ------------------------------ | -------------------------- | ---------------------------------- |
| POST   | `/auth/login`                  | `{ phone, name }`          | login or register, returns a token |
| GET    | `/auth/me`                     | —                          | get the current user               |
| GET    | `/users/search`                | `?q=`                      | search users                       |
| GET    | `/conversations`               | —                          | list conversations                 |
| POST   | `/conversations`               | `{ userId }`               | start a direct chat                |
| GET    | `/conversations/{id}/messages` | `?limit=&before=`          | message history                    |
| POST   | `/messages`                    | `{ conversationId, text }` | send a message                     |
| POST   | `/conversations/group`         | `{ name, participantIds }` | create a group                     |
| GET    | `/health`                      | —                          | health check                       |

Socket events: client to server `message:send`; server to client `message:new` and
`conversation:updated`.

---

## Part 1 — Create the project

The project is created with `create-next-app`. Then the `socket.io-client` package is
installed.

The following command is used:

```bash
npx create-next-app@latest . --js --eslint --tailwind --src-dir --app --no-import-alias --use-npm
npm install --include=dev socket.io-client
```

It is checked by running `npm run build`. The build must finish without errors.

## Part 2 — Environment variables

The API and socket URLs are kept in environment variables so they are not written in
many places.

Two files are made: `.env.local` and `.env.example`. Both contain:

```env
NEXT_PUBLIC_API_URL=https://frontend-task-chatapp.onrender.com/api
NEXT_PUBLIC_SOCKET_URL=https://frontend-task-chatapp.onrender.com
```

`.env.local` is not committed to git.

## Part 3 — API documentation

The API is documented in the `docs` folder before the implementation is started.
This is a standalone deliverable.

For each endpoint, these are written:

- method
- path
- parameters
- request body
- status codes
- response examples

The Socket.io connection and events are documented. Any issues found with the
API are noted.

## Part 4 — Basic folder layout

The main folders are set up so the code has a clear place to live.

- `lib` holds shared helpers.
- `hooks` holds custom React hooks.
- `components` holds the UI parts, split into chat, landing, and small shared parts.
- `docs` holds the API documentation.

The exact files are made as they are needed in the later parts. The app must still
start after this part.

## Part 5 — API client

One shared API helper is made. Every request goes through this helper.

The helper does this:

- The token is read from `localStorage`.
- The full URL is built from `NEXT_PUBLIC_API_URL`.
- The right headers are set.
- The request is sent with `fetch`.
- The response is read as JSON.
- If the response is not ok, an error is thrown.
- A friendly error is thrown for network failures and timeouts.

These functions are also made:

- `login({ phone, name })`
- `getMe()`
- `searchUsers(q)`
- `listConversations()`
- `startConversation(userId)`
- `getMessages(conversationId, { limit, before })`
- `sendMessage({ conversationId, text })`
- `createGroup({ name, participantIds })`

It is checked by calling `login()` once and confirming JSON is returned.

## Part 6 — Auth helpers

Small token helpers are made.

These functions are made:

- `getToken()`
- `setToken(token)`
- `clearToken()`
- `getStoredUser()`
- `setStoredUser(user)`
- `clearStoredUser()`

The token key is `chitchat_token`. A check for `typeof window` is added so the code is
safe in Next.js server rendering.

## Part 7 — Login page

A login page is made.

The page has:

- a phone field
- a name field

On submit, the `login()` function is called. The token and user are stored. The user
is then sent to `/app`.

The name must not be empty. The phone must not be empty. Loading and error states are
shown.

It is checked by entering a new phone number and confirming the redirect and the
stored token.

## Part 8 — Auth guard

A layout is made to protect the chat area.

This is done:

- If there is no token, the user is sent to `/app/login`.
- If there is a token, `getMe()` is called to check it.
- On a 401 error, the token is cleared and the user is sent to login.
- The chat is shown only after the check passes.

## Part 9 — Chat layout

A two-pane layout is made.

The layout has:

- a sidebar on the left
- a main area with a header, message list, and composer

Tailwind is used for the layout. On mobile, the sidebar is hidden behind a toggle.
Placeholder text is used for now.

It is checked by viewing `/app` on desktop and mobile widths.

## Part 10 — Conversation list

The conversation list is built.

The list is loaded from `GET /conversations`. It returns the conversations, a loading
state, an error state, and a refresh action.

The sidebar shows each conversation with:

- the display name (other user for direct, group name for group)
- a last-message preview
- a timestamp
- a group or direct label

Loading, empty, and error states are shown.

## Part 11 — User search and start conversation

A search modal is made.

The modal has:

- a search input
- a delayed call to `searchUsers(q)` (about 300ms)
- a list of results with name and phone

When a user is selected, `startConversation(userId)` is called. The conversation list
is refreshed and the conversation is opened.

## Part 12 — Message history

Message history is built.

The messages are loaded and put in order.

Own messages are shown on the right. Other messages are shown on the left. Each
message shows its sender and timestamp. An empty state is shown when there are no
messages.

## Part 13 — Send message

The message composer is built.

The composer has:

- a text input
- a send button

Empty and whitespace-only messages are rejected. On send, the message is added with a
`pending` state, then `sendMessage()` is called. On success it is marked delivered. On
failure it is marked failed with a retry button.

## Part 14 — Socket and real-time

A socket connection is made.

One socket is connected after login using `io(SOCKET_URL, { auth: { token } })`.

The `message:new` event is listened to. If the message is for the open conversation,
it is added. Otherwise, the sidebar preview is updated.

The `conversation:updated` event is listened to and the conversation list is refreshed.

It is checked with two browser profiles. A message sent in one must appear in the
other without a refresh.

## Part 15 — Auto-scroll and new-message jump

Auto-scroll is handled in the message list.

The scroll position is tracked. When a new message arrives:

- if the user is near the bottom, the view scrolls to the bottom
- if the user has scrolled up, the view is not forced to scroll

A button that shows the count of new messages is displayed. Clicking it scrolls to the
bottom. When a conversation is opened, the view scrolls to the bottom.

## Part 16 — Group creation

A group modal is made.

The modal has:

- a group name field
- a delayed user search
- multi-select of participants

When the group is created, `createGroup({ name, participantIds })` is called. The list
is refreshed and the group is opened.

It is checked by creating a group with two or more participants and sending a message.

## Part 17 — Loading, empty, and error states

Shared small components are made for loading, empty, and error states.

Every async action shows a loading, success, empty, or error state. A 401 error clears
the session and sends the user to login. A friendly message is shown for timeouts.

## Part 18 — Landing page

A landing page is made.

The page has:

- a navbar
- a hero
- an interactive chat preview
- a features section
- a how-it-works section
- a real-time section
- a call-to-action

The CTA links to `/app`. The page is responsive and has no horizontal overflow.

## Part 19 — README and write-up

The README is completed with:

- overview
- features
- tech stack
- setup
- environment variables
- API documentation
- live demo
- AI usage
- design decisions
- API issues
- future improvements

The write-up covers:

- why the architecture, libraries, and approach were chosen, with trade-offs
- the reasoning behind the landing page design choices
- how AI tools were used, what they were used for, and what was changed, rejected,
  or written by hand
- what would be improved or done differently with more time

An "Any Issues You Ran Into" section is included. It describes any odd,
inconsistent, or broken API behavior that was noticed and how it was handled or
worked around. If none was found, that is stated plainly.

The README includes both live demo links:

- the implemented chat screens at `/app`
- the landing page at `/`

AI usage is written honestly and specifically.

## Part 20 — Build, deploy, and final check

The production build is run:

```bash
npm run build
```

All build errors are fixed. The app is deployed to Vercel. The environment variables
are set in Vercel.

A final check is done for the full flow: landing, login, chat, search, real-time,
group, auto-scroll, error handling, and mobile.

Both `/` and `/app` are confirmed to work on the live URLs.

Before submission, these are done:

- the complete code is pushed to a GitHub repository
- the README has setup/run instructions, the tech stack, and the write-up
- two working live demo links are provided: `/app` for Part 1 and `/` for Part 2
- the repository link and both demo links are sent before the deadline

A bonus is optional. An original extra element is encouraged for both the chat
panel and the landing page, but it must be genuinely original. Generic additions
do not count.

## Part 21 — Design polish and group improvements

A final polish pass is made after the main parts are finished.

### Design polish

One accent color is used so the interface has a clear identity. The primary
buttons, active conversation, and own message bubbles use the accent color.
Avatars use a small set of colors instead of one gray. Hover and focus states are
made consistent. The header, message list, and composer spacing are improved so
the chat panel feels less flat.

### Group improvements

The live API only supports creating, listing, and messaging groups. There is no
rename, add-member, or remove-member endpoint. Group improvements use data the
API already returns.

- The sender name is shown on group messages by looking up the sender id in the
  conversation participants.
- The group header and sidebar show the member count.
- Group avatars look different from direct chat avatars.

### Final requirements check

The assignment requirements are checked against the implementation one more time.
Anything missing is fixed.

## Part 22 — Unified search, unread badges, and one color palette

Three usability improvements are made after the polish pass.

### Search everywhere

The search modal is extended. Besides the people search from `GET /users/search`,
the current conversation list is searched locally so these are also found:

- group names
- direct chat participant names
- phone numbers, both in direct chats and in group members

The results are split into two sections: **Chats** (already-open conversations,
opened with one click) and **People** (API search results with Message and
Add-to-group actions).

### Unread messages

A small unread-count store is added in `lib`. It persists counts per conversation
in `localStorage`.

- A `message:new` event for a conversation that is not open increases its count.
- Opening a conversation clears its count.
- Own messages never count as unread.
- The sidebar shows a badge per conversation and a total badge on the mobile
  menu button.
- A tooltip on the badge and row tells how many messages are unread.

The conversation list is already sorted by `updatedAt`, so a conversation with a
new message moves to the top on refresh.

### Message counts and latest-first ordering

A small message-count store is added in `lib` and kept in `localStorage`. The
live API does not return a message count for conversations, so the frontend
tracks it.

- When the message history of a conversation is loaded, the loaded count is
  recorded.
- Every new incoming or sent message increases the count by one.
- Each conversation row shows the total message count as a small badge with a
  tooltip.

For ordering, each conversation is "touched" with the current time when its last
message changes, and the sidebar sorts by the newer of the API `updatedAt` and
the local touch time. This makes the chat with the newest message jump to the
top immediately, without waiting for the API refresh.

### One color palette

The indigo accent is applied consistently so the whole app has one identity:

- All primary buttons use `bg-indigo-600` with an indigo hover, on the landing
  page, the login page, and the chat panel.
- The landing page primary buttons were zinc; the login submit button was
  fuchsia. Both are changed to indigo.
- Focus rings on inputs use indigo everywhere.
- The logo mark, step numbers, own-message bubbles, the jump button, and the
  unread badges all use the same indigo accent.

The page metadata is also corrected (it still said "Create Next App") and the
Geist font is applied to the body text.

### Check

It is checked by running `npm run build` and `npm run lint`. Both must pass.

---


