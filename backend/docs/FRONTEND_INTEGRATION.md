# Frontend Integration Guide (`StudyCircleContext.tsx` → Backend REST API)

This guide explains how to connect the existing **StudyCircle** React + TypeScript + Vite frontend (`/src`) to this Node.js + Express + MongoDB backend without changing the frontend's TypeScript types (`src/types/studyCircle.ts`).

---

## 1. Environment Configuration

Add the API base URL to your frontend `.env` (or `.env.local`) file:

```env
VITE_API_URL=http://localhost:5000/api
```

And ensure `backend/.env` allows your frontend origin:

```env
CLIENT_URL=http://localhost:3000
```

---

## 2. Recommended API Client Helper (`src/lib/api.ts`)

Store the JWT in memory (and optionally restore session via `/api/auth/me` if you persist a session token), and attach `Authorization: Bearer <token>` on authenticated requests:

```ts
const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

let authToken: string | null = localStorage.getItem('studycircle_jwt');

export function setAuthToken(token: string | null) {
  authToken = token;
  if (token) {
    localStorage.setItem('studycircle_jwt', token);
  } else {
    localStorage.removeItem('studycircle_jwt');
  }
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const headers = new Headers(options.headers);
  if (authToken) {
    headers.set('Authorization', `Bearer ${authToken}`);
  }
  if (!(options.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.message || 'API request failed');
  }
  return data as T;
}
```

---

## 3. Mapping `StudyCircleContext.tsx` Methods to REST Endpoints

Every backend response returns JSON structured directly to match `src/types/studyCircle.ts` (`id`, `createdAt`, `members`, `upvotes`, `upvotedByCurrentUser`, etc.).

| Context Method | HTTP Method & Endpoint | Request Payload | Response Mapping |
| :--- | :--- | :--- | :--- |
| `signup(input)` | `POST /api/auth/register` | `{ fullName, email, password, college, course, semester }` | Save `res.token`, set `currentUser = res.user` |
| `login(email, password)` | `POST /api/auth/login` | `{ email, password }` | Save `res.token`, set `currentUser = res.user`, hydrate dashboard data |
| `loginAsDemo()` | `POST /api/auth/login` | `{ email: "aarav.mehta@campus.edu", password: "password123" }` | Requires `npm run seed`; hydrates seeded demo student |
| `logout()` | `POST /api/auth/logout` | — | Call `setAuthToken(null)`, reset `currentUser` to `null` |
| Initial Session Restore | `GET /api/auth/me` | Bearer token header | Sets `currentUser = res.user`, `favouriteResourceIds = res.favouriteResourceIds` |
| `updateProfile(updates)` | `PUT /api/users/me` | JSON `{ fullName, college, course, semester, bio, avatarUrl }` or `FormData` with `avatar` file | Update `currentUser = res.user` and refresh joined groups |
| Avatar Upload | `POST /api/users/me/avatar` | `FormData` (`avatar`: File) | Use `${API_ORIGIN}${res.avatarUrl}` for `avatarUrl` |
| Load Groups | `GET /api/groups` | Optional query: `search`, `subject`, `course`, `semester`, `sort` | Set `groups = res.groups` |
| Load Joined Groups | `GET /api/groups/joined` | Bearer token header | Derive `joinedGroupIds = res.groups.map(g => g.id)` |
| `createGroup(input)` | `POST /api/groups` | `{ name, subject, course, semester, description, rules, privacy, maxMembers }` | Prepend `res.group` to `groups` & `joinedGroupIds` |
| `joinGroup(groupId)` | `POST /api/groups/:id/join` | Bearer token header | Replace group with `res.group`, add `groupId` to `joinedGroupIds` |
| `leaveGroup(groupId)` | `POST /api/groups/:id/leave` | Bearer token header | Replace group with `res.group`, remove `groupId` from `joinedGroupIds` |
| Load Group Messages | `GET /api/messages/:groupId` | Optional Bearer token | Set `messagesByGroup[groupId] = res.messages` |
| `postMessage(groupId, content, tag)` | `POST /api/messages/:groupId` | `{ content, tag }` | Append `res.message` to `messagesByGroup[groupId]` |
| Delete Own Message | `DELETE /api/messages/:messageId` | Bearer token header | Filter out deleted `messageId` |
| `toggleMessageUpvote(groupId, messageId)` | `POST` or `DELETE /api/messages/:messageId/upvote` | Based on `msg.upvotedByCurrentUser` | Replace message with `res.message` |
| Load Resources | `GET /api/resources` | Optional query: `search`, `subject`, `fileType`, `favouritesOnly` | Set `resources = res.resources` |
| `uploadResource(input)` | `POST /api/resources` | `FormData` (`title`, `subject`, `course`, `semester`, `fileType`, `description`, `groupId`, `file`) | Prepend `res.resource` to `resources` |
| `toggleFavouriteResource(id)` | `POST` or `DELETE /api/resources/:id/favourite` | Based on `favouriteResourceIds.includes(id)` | Set `favouriteResourceIds = res.favouriteResourceIds` |
| `downloadResource(resource)` | `GET /api/resources/:id/download` | Navigate/fetch blob download | Streams original file and increments `downloads` |
| Load Sessions | `GET /api/sessions` | Optional query: `groupId`, `joinedOnly` | Set `sessions = res.sessions` |
| `createSession(input)` | `POST /api/sessions` | `{ groupId, title, date, time, durationMinutes, mode }` | Prepend `res.session` to `sessions` |
| `toggleSessionRsvp(sessionId)` | `POST` or `DELETE /api/sessions/:id/rsvp` | Based on `attendeeIds.includes(currentUser.id)` | Replace session with `res.session` |
| Load Progress Dashboard | `GET /api/progress/summary` | Bearer token header | Hydrates `weeklyActivity`, `goals`, and `activityLogs` |
| `addGoal(...)` | `POST /api/progress/goals` | `{ title, subject, targetHours, dueDate }` | Prepend `res.goal` to `goals` |
| `toggleGoal(goalId)` | `PATCH /api/progress/goals/:id/toggle` | Bearer token header | Replace goal with `res.goal` |
| `deleteGoal(goalId)` | `DELETE /api/progress/goals/:id` | Bearer token header | Remove goal from `goals` |
| `logStudySession(...)` | `POST /api/progress/logs` | `{ subject, groupName, hours, notes, date }` | Re-fetch `/api/progress/summary` to sync updated goal hours & weekly chart |

---

## 4. Avatar & Static File URLs

Uploaded avatars are served from `/uploads/avatars/<filename>`. When rendering in React from a different origin (`http://localhost:3000` → `http://localhost:5000`), prefix relative `/uploads/...` paths with the backend server origin (`http://localhost:5000`).
