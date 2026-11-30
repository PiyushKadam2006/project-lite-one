# Insta Lite One — Backend Practice API

A Node.js, Express, and MongoDB learning project for a small social-media backend. It supports authentication, media posts, comments and replies, and likes.

This repository is API-only. JWT authentication is stored in an HTTP-only cookie, while uploaded media is saved locally in `src/public/uploads`.

## Features

- User registration and login with bcrypt-hashed passwords.
- One-hour JWTs stored in HTTP-only cookies.
- Protected post, comment, and like APIs.
- Media-post creation with a caption and up to 10 uploaded files.
- Fetching the logged-in user’s posts or another user’s posts.
- Top-level comments and nested replies.
- Like/unlike toggle for posts.

## Technology

| Tool | Purpose |
| --- | --- |
| Node.js + ES modules | Runtime and module format |
| Express 5 | Server, routes, and middleware |
| MongoDB + Mongoose | Database and document models |
| bcryptjs | Password hashing and comparison |
| jsonwebtoken | JWT creation and validation |
| cookie-parser | Reads the JWT cookie |
| multer | Processes media uploads |
| morgan | Development request logging |
| dotenv | Loads private configuration |
| nodemon | Restarts the server while developing |

## Project structure

```text
project-lite-one/
├── server.js                          # Connects MongoDB and starts the server
├── package.json                       # Dependencies and npm scripts
└── src/
    ├── app.js                         # Express setup, middleware, and /api routes
    ├── config/
    │   ├── config.js                  # Validates MONGO_URI and JWT_SECRET
    │   └── db.js                      # MongoDB connection
    ├── controllers/
    │   ├── auth.controller.js         # Register and login logic
    │   └── post.controller.js         # Posts, comments, replies, and likes
    ├── middleware/auth.middleware.js  # JWT authentication guard
    ├── models/
    │   ├── user.model.js
    │   ├── post.model.js
    │   ├── comment.model.js
    │   └── like.model.js
    ├── public/uploads/                # Locally saved media files
    ├── routes/
    │   ├── index.routes.js
    │   ├── auth.routes.js
    │   └── post.routes.js
    └── utils/auth.utils.js             # JWT helpers
```

## Getting started

### Requirements

- Node.js 18 or newer
- A MongoDB database (local installation or MongoDB Atlas)

### Install and run

```bash
git clone https://github.com/PiyushKadam2006/project-lite-one.git
cd project-lite-one
npm install
```

Create a `.env` file in the project root:

```env
MONGO_URI=mongodb://127.0.0.1:27017/insta-lite-one
JWT_SECRET=replace-this-with-a-long-random-secret
NODE_ENV=development
```

```bash
npm run dev
```

The server runs at `http://localhost:3000`. Uploaded files can be opened at `http://localhost:3000/uploads/<filename>`.

## Authentication

Registration and login set a cookie named `token`. Every `/api/posts` route requires this cookie, so preserve cookies in Postman, Insomnia, or your frontend client.

```bash
# Log in and save the cookie
curl -c cookies.txt -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"piyush","email":"piyush@example.com","password":"your-password"}'

# Use the cookie on a private endpoint
curl -b cookies.txt http://localhost:3000/api/posts
```

## API reference

All routes below start with `/api`.

### Authentication

| Method | Route | Access | Description |
| --- | --- | --- | --- |
| `POST` | `/auth/register` | Public | Creates a user and sets a JWT cookie. |
| `POST` | `/auth/login` | Public | Checks credentials and sets a JWT cookie. |

Request body for both endpoints:

```json
{
  "username": "piyush",
  "email": "piyush@example.com",
  "password": "your-strong-password"
}
```

> The present controller lowercases both `username` and `email`; supply both fields until input validation is improved.

### Posts

| Method | Route | Access | Description |
| --- | --- | --- | --- |
| `POST` | `/posts` | Private | Creates a media post. |
| `GET` | `/posts` | Private | Gets posts created by the logged-in user. |
| `GET` | `/posts/:userId` | Private | Gets posts created by a particular user. |

Create a post with `multipart/form-data`:

| Form field | Required | Description |
| --- | --- | --- |
| `files` | Yes | One to ten image/video files. |
| `caption` | No | A caption with a maximum of 2,000 characters. |

```bash
curl -b cookies.txt -X POST http://localhost:3000/api/posts \
  -F "caption=Learning Express uploads" \
  -F "files=@./photo.jpg" \
  -F "files=@./clip.mp4"
```

For each uploaded file, the API stores a local URL and identifies it as `image` if its MIME type begins with `image/`; otherwise, it records `video`.

### Comments and replies

| Method | Route | Access | Description |
| --- | --- | --- | --- |
| `POST` | `/posts/comment/:postId` | Private | Adds a top-level comment. |
| `POST` | `/posts/comment/:postId/:commentId` | Private | Adds a reply to a comment. |
| `GET` | `/posts/comment/:postId` | Private | Gets top-level comments for a post. |
| `GET` | `/posts/comment/:postId/:commentId` | Private | Gets replies to a specific comment. |

Comment or reply request body:

```json
{
  "content": "Great post!"
}
```

Top-level comments use `parentComment: null`. Replies store the parent comment’s ID in `parentComment`.

### Likes

| Method | Route | Access | Description |
| --- | --- | --- | --- |
| `POST` | `/posts/like/:postId` | Private | Toggles the logged-in user’s like. |

If no like exists, the API creates one. If the user already liked the post, the API deletes that like.

## Complete workflow

```mermaid
flowchart TD
    A[Client sends request] --> B{Auth request?}
    B -->|Register| C[Find existing username or email]
    C --> D{Already exists?}
    D -->|No| E[Create user]
    E --> F[Hash password in pre-save hook]
    F --> G[Save user to MongoDB]
    G --> H[Sign JWT]
    D -->|Yes| I[Send duplicate-user response]
    B -->|Login| J[Find user and compare bcrypt password]
    J --> K{Credentials valid?}
    K -->|No| L[Send invalid-credentials response]
    K -->|Yes| H
    H --> M[Set HTTP-only token cookie]

    A --> N[Request to /api/posts route]
    N --> O[authenticate middleware]
    O --> P{Valid token cookie?}
    P -->|No| Q[401 Unauthorized]
    P -->|Yes| R[Set req.user from JWT payload]
    R --> S{Action}
    S -->|Create post| T[Multer saves uploaded files]
    T --> U[Create Post with media and caption]
    S -->|Read posts| V[Query Post documents]
    S -->|Add comment| W[Confirm post and save Comment]
    S -->|Reply| X[Confirm post and parent comment, save reply]
    S -->|Read comments| Y[Query parent comments or replies]
    S -->|Like| Z{Existing like?}
    Z -->|No| AA[Create Like]
    Z -->|Yes| AB[Delete Like]
```

## How the code is connected

1. `server.js` connects to MongoDB before listening on port 3000.
2. `app.js` enables body parsing, cookies, logs, static upload serving, and `/api` routing.
3. `index.routes.js` directs requests to the authentication or posts router.
4. The authentication middleware verifies `req.cookies.token` before every post action and puts decoded data in `req.user`.
5. Multer runs before `createPost`, making uploaded files available as `req.files`.
6. Controllers create and query the User, Post, Comment, and Like Mongoose models.

## Current improvement notes

- Add `return` when registration finds an existing user; the current handler sends a response but keeps running.
- Validate inputs before calling `.toLowerCase()` or querying MongoDB.
- Remove the `unique: true` constraint from passwords; multiple users may safely use the same password, as long as it is hashed.
- Add a unique compound `{ user, post }` index to prevent duplicate likes in concurrent requests.
- Return `200 OK`, not `401`, when a like is successfully removed.
- Add error-handling middleware for invalid IDs, database errors, and upload errors.
- Add timestamps to the Post schema for feed sorting.
- Restrict Multer file types and sizes before deploying beyond practice.
- Use cloud object storage instead of committed local uploads in production.
- Add tests and a normal `start` script.

## Why each function and field exists

### Functions and middleware

| Item | Why it exists |
| --- | --- |
| `connectDB()` | Opens MongoDB before accepting requests. |
| `express.json()` | Places JSON body data in `req.body`. |
| `cookieParser()` | Makes the JWT available as `req.cookies.token`. |
| `express.static('src/public')` | Serves saved upload files from `/uploads`. |
| `authenticate()` | Verifies the JWT and prevents anonymous post actions. |
| `generateToken()` | Signs a JWT containing the user ID and username. |
| `verifyToken()` | Validates a JWT and returns its payload. |
| `userSchema.pre('save')` | Hashes changed passwords before database storage. |
| `comparePassword()` | Safely compares a login password to a bcrypt hash. |
| `createPost()` | Maps uploaded files into media records and creates a post. |
| `getPosts()` / `getUserPosts()` | Fetch posts for the logged-in or requested user. |
| `addComment()` | Saves a top-level comment after checking the post exists. |
| `addCommentReply()` | Saves a reply after checking the post and parent comment. |
| `getAllComments()` | Fetches comments where `parentComment` is `null`. |
| `getAllReplyComments()` | Fetches replies for one parent comment. |
| `createLike()` | Creates or deletes the logged-in user’s like. |

### Configuration and cookie fields

| Field | Why it exists |
| --- | --- |
| `MONGO_URI` | Private MongoDB connection string. |
| `JWT_SECRET` | Private key for signing and checking tokens. |
| `NODE_ENV` | Enables HTTPS-only cookies in production. |
| `httpOnly` | Keeps browser JavaScript from reading the cookie. |
| `secure` | Allows the cookie only over HTTPS in production. |
| `sameSite: 'strict'` | Reduces cross-site request-forgery exposure. |
| `maxAge: 3600000` | Expires the cookie after one hour. |

### Database fields and relationships

| Field | Why it exists |
| --- | --- |
| `User.username` | Required, normalized account name. |
| `User.email` | Required, normalized, unique contact/login identifier. |
| `User.password` | Bcrypt hash used to verify login credentials. |
| `Post.user` | Links a post to its creator. |
| `Post.media[].url` | Local browser-accessible path of an uploaded file. |
| `Post.media[].mediaType` | Tells clients whether media is an image or video. |
| `Post.caption` | Optional post text, limited to 2,000 characters. |
| `Comment.user` | Links a comment or reply to its author. |
| `Comment.post` | Links a comment to its post. |
| `Comment.content` | Trimmed comment text, limited to 1,000 characters. |
| `Comment.parentComment` | `null` for top-level comments; parent ID for replies. |
| `Like.user` and `Like.post` | Together represent one user liking one post. |
| Comment/Like `timestamps` | Record creation and update times for sorting and auditing. |

## License

The project declares the ISC license in `package.json`.
