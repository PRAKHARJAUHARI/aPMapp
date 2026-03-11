# APMapp Industrial Project Management SaaS

Now includes:

- Public landing page
- JWT auth: login, signup, logout, forgot/reset password
- Invitation flow with role/team/project assignment
- Super Admin + RBAC permission controls
- Team management and project-team assignment
- Admin-managed project structure: sections, machines, components
- Vendor assignment workflows
- Secure document access by role and document type
- Audit logs for admin actions
- Collaboration timeline chat (project/component, tagging, uploads, notifications)

## App Routes

- `/` Landing page
- `/login`
- `/signup`
- `/forgot-password`
- `/app` Main authenticated app shell
- `/collaboration` Timeline collaboration workspace

## Authentication + RBAC APIs

- `POST /api/auth/signup`
- `POST /api/auth/login`
- `POST /api/auth/logout`
- `GET /api/auth/me`
- `POST /api/auth/accept-invitation`
- `POST /api/auth/forgot-password`
- `POST /api/auth/reset-password`

## Admin + Management APIs

- `GET /api/admin/overview`
- `GET /api/admin/projects`
- `POST /api/admin/projects`
- `POST /api/admin/projects/:projectId/sections`
- `POST /api/admin/projects/:projectId/machines`
- `POST /api/admin/projects/:projectId/components`
- `GET /api/admin/users`
- `POST /api/admin/users/invite`
- `PATCH /api/admin/users/:userId/active`
- `DELETE /api/admin/users/:userId`
- `POST /api/admin/users/assign-role`
- `GET /api/admin/roles`
- `GET /api/admin/teams`
- `POST /api/admin/teams`
- `POST /api/admin/projects/:projectId/teams/:teamId`
- `GET /api/admin/vendors`
- `POST /api/admin/vendors`
- `POST /api/admin/components/:componentId/assign-vendor`
- `GET /api/admin/audit-logs`

## Document Security APIs

- `GET /api/documents?project_id=<id>`
- `GET /api/documents/:documentId`
- `POST /api/documents` (metadata)
- `POST /api/documents/upload-file` (multipart field `file`)

Role-based document visibility:

- `po`: Admin, MD, GM, Accounts
- `drawing`: Drawing Engineer, Senior Engineer, Engineer (and Admin)
- `quality`: Quality Manager, Senior Engineer, GM (and Admin)

## Collaboration APIs (Protected)

- `GET /api/collab/users`
- `GET /api/collab/projects`
- `GET /api/collab/projects/:projectId/components`
- `GET /api/collab/projects/:projectId/timeline`
- `GET /api/collab/projects/:projectId/components/:componentId/timeline`
- `POST /api/collab/projects/:projectId/timeline`
- `PATCH /api/collab/projects/:projectId/components/:componentId/status`
- `GET /api/collab/users/:userId/notifications`
- `PATCH /api/collab/users/:userId/notifications/read-all`
- `POST /api/collab/uploads`

Timeline payload includes:

- `message_id`, `project_id`, `component_id`, `user_id`, `message_text`,
  `attachment_url`, `message_type`, `created_at`, `tagged_users`, `referenced_component`

## Database Additions

Added tables:

- `organizations`
- `roles`
- `user_roles`
- `teams`
- `team_members`
- `project_teams`
- `project_sections`
- `machines`
- `vendors`
- `component_vendors`
- `invitations`
- `password_reset_tokens`
- `documents`
- `audit_logs`

## Setup

1. Install dependencies:

```bash
npm install
```

2. Create env file:

```bash
# PowerShell
Copy-Item .env.example .env

# Bash
cp .env.example .env
```

3. Apply schema and seed:

```bash
npm run db:schema
npm run db:seed
```

4. Start server:

```bash
npm run dev
```

## Seed Credentials

- Super Admin:
  - Email: `superadmin@apm.local`
  - Password: `Admin@123`

- Seeded role users:
  - Password: `User@123`
  - Examples: `vikram.gm@apm.local`, `rahul.engineer@apm.local`, `arjun.md@apm.local`, etc.

Invitation and password reset emails are simulated in server logs with generated links.
