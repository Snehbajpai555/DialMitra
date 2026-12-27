# DialMitra

DialMitra is a responsive MERN customer engagement and telecalling CRM inspired by a modern sales CRM workflow. It includes an admin workspace, team and data management, pipelines, campaigns, call logs, WhatsApp monitoring, templates, reports, settings and an agent-focused mobile view.

## Technology

- React 19 + Vite
- Tailwind CSS 4
- React Router
- Axios and Lucide icons
- Recharts
- Node.js + Express
- MongoDB + Mongoose
- JWT authentication and bcrypt password hashing

## Local setup

1. Install Node.js 20.19+ or 22.12+, and MongoDB locally or a MongoDB Atlas cluster.
2. Run `npm install` in the project root.
3. Copy `server/.env.example` to `server/.env`.
4. Set `MONGODB_URI` to your database connection string and `JWT_SECRET` to a long random value.
5. Copy `client/.env.example` to `client/.env` if you need to change the API URL.
6. Start the API: `npm run dev:server`
7. Start the website: `npm run dev:client`
8. Open `http://localhost:5173`.

Optional demo data:

```bash
npm run seed
```

## Available application areas

- Public landing page and pricing
- Login and registration
- Dashboard and data summary
- Team: agents, team leaders, assigned agents, and calling history
- Data: lead records, data type filters, CSV/XLSX imports, and agent transfers
- Kanban sales pipeline
- Campaign management
- Call log management
- WhatsApp monitor
- WhatsApp templates
- Reports
- Calling and agent preferences
- Agent mobile workspace

## API

The API health route is `GET /api/health`.

Main route groups:

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`
- `/api/contacts`
- `/api/leads`
- `/api/pipelines`
- `/api/campaigns`
- `/api/calls`
- `/api/templates`
- `/api/whatsapp/chats`

Protected write routes require a JWT in `Authorization: Bearer <token>`.

Supported roles are Admin, Manager, Team Leader, and Agent. Public registration creates Agent accounts only; administrators and managers create lower-level roles from Team according to their permissions. Team leaders can manage their assigned agents. Data imports accept CSV or XLSX files with `Name` and `Phone` columns; call-history imports match existing contacts by `Phone` and require `Outcome` or `Disposition`.

WhatsApp conversations are stored in MongoDB. Agents can read and send messages only in their own conversations; administrators can monitor and reply to any agent conversation; managers and team leaders can read conversations for their assigned agents (managers also inherit assignments from their assigned team leaders). The chat API supports listing chats (`GET /api/whatsapp/chats`, with an optional authorized `agentId` filter), reading a conversation (`GET /api/whatsapp/chats/:chatId/messages`), creating or syncing an agent conversation (`POST /api/whatsapp/chats`), and appending a message (`POST /api/whatsapp/chats/:chatId/messages`). Existing browser-local chat history is synced under the agent account the first time that agent opens WhatsApp after this update.

## GitHub

Create an empty GitHub repository, then run:

```bash
git add .
git commit -m "Complete DialMitra MERN application"
git branch -M main
git remote add origin <your-github-repository-url>
git push -u origin main
```

Never commit `.env` files or credentials.

## Render backend deployment

1. Push the project to GitHub.
2. Create a MongoDB Atlas database and copy the connection string.
3. Create a Render Web Service from the repository.
4. Set `Root Directory` to `server`.
5. Set `Build Command` to `npm install`.
6. Set `Start Command` to `npm start`.
7. Add `MONGODB_URI`, `JWT_SECRET`, and `CLIENT_URL=https://<your-vercel-domain>` environment variables.
8. Deploy and copy the Render API URL.

## Vercel frontend deployment

1. Import the repository in Vercel.
2. Set `Root Directory` to `client`.
3. Set `Build Command` to `npm run build`.
4. Set `Output Directory` to `dist`.
5. Add `VITE_API_URL=https://<your-render-service>/api`.
6. Deploy.
7. Use the Vercel domain as `CLIENT_URL` on Render and redeploy the API.
