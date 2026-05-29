# BlogEngine API

A production-grade **blogging platform backend API** inspired by WordPress, built with **Node.js**, **Express**, and **MySQL**. Solves the core engineering challenge of building a multi-author publishing platform with editorial workflows, SEO-ready metadata, tag taxonomy, comment moderation, and media asset management.

## Problem Statement

Publishing platforms must handle content at different lifecycle stages (draft → published → archived), enforce editorial hierarchies (author → editor → admin), provide SEO-ready metadata per post, manage tag taxonomies without duplicates, and moderate user comments — all through a clean, consistent API. BlogEngine solves all of this in a single, deployable service.

## Features

- **Multi-role Auth** — Authors, Editors, Admins with JWT
- **Post Management** — Full CRUD with slug-based routing, status lifecycle, view count tracking
- **SEO Metadata** — Per-post `meta_title` and `meta_description` fields
- **Categories & Tags** — Hierarchical categories, many-to-many tag relationships
- **Comment System** — Threaded comments with moderation queue (pending → approved)
- **Media Registry** — Track uploaded media assets per author
- **Optional Auth** — Public endpoints work for anonymous users, extra data for authenticated ones
- **Security** — Helmet, CORS, rate limiting, Joi validation, bcrypt

## Tech Stack

| Layer      | Technology    |
|------------|---------------|
| Runtime    | Node.js 18+   |
| Framework  | Express 4     |
| Database   | MySQL 8+      |
| Auth       | JWT           |
| Validation | Joi           |
| Logging    | Winston       |

## Getting Started

```bash
git clone https://github.com/Momahmoses/blogengine-api.git
cd blogengine-api
npm install
cp .env.example .env

mysql -u root -p -e "CREATE DATABASE blogengine_db;"
mysql -u root -p blogengine_db < database/schema.sql

npm run dev
```

Server starts on `http://localhost:5002`.

## API Reference

### Auth
| Method | Endpoint              | Auth |
|--------|-----------------------|------|
| POST   | `/api/v1/auth/register` | No |
| POST   | `/api/v1/auth/login`    | No |
| GET    | `/api/v1/auth/me`       | Yes |

### Posts
| Method | Endpoint                    | Description                    | Auth   |
|--------|-----------------------------|--------------------------------|--------|
| GET    | `/api/v1/posts`             | List published posts           | No     |
| GET    | `/api/v1/posts/:slug`       | Get post by slug + increment views | No |
| POST   | `/api/v1/posts`             | Create post                    | Author |
| PATCH  | `/api/v1/posts/:id`         | Update post + sync tags        | Author |
| DELETE | `/api/v1/posts/:id`         | Soft delete post               | Author |

### Categories & Tags
| Method | Endpoint               | Auth   |
|--------|------------------------|--------|
| GET    | `/api/v1/categories`   | No     |
| POST   | `/api/v1/categories`   | Editor |
| GET    | `/api/v1/tags`         | No     |
| POST   | `/api/v1/tags`         | Author |

### Comments
| Method | Endpoint                            | Description         | Auth   |
|--------|-------------------------------------|---------------------|--------|
| GET    | `/api/v1/comments/post/:postId`     | Get approved comments | No  |
| POST   | `/api/v1/comments/post/:postId`     | Submit comment      | Author |
| PATCH  | `/api/v1/comments/:id/approve`      | Approve comment     | Editor |
| DELETE | `/api/v1/comments/:id`              | Delete own comment  | Author |

### Media
| Method | Endpoint          | Description         | Auth   |
|--------|-------------------|---------------------|--------|
| GET    | `/api/v1/media`   | List own media      | Author |
| POST   | `/api/v1/media`   | Register media      | Author |
| DELETE | `/api/v1/media/:id` | Delete media      | Author |

## Architecture

```
src/
├── config/       # MySQL pool (mysql2/promise)
├── controllers/  # auth, post controllers
├── middleware/   # JWT auth + RBAC, error handler, validator
├── models/       # PostModel with tag sync
├── routes/       # Express routers
└── utils/        # Winston logger, response helpers
database/
└── schema.sql    # Full MySQL DDL
```

## License

MIT — MOMAH MOSES .C.
