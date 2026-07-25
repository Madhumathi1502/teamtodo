# 🚀 Zyncora

A full-stack collaborative task management platform inspired by Trello and Slack, designed to help teams organize projects, manage tasks using a Kanban board, and communicate through real-time project-specific chat.

## ✨ Features

- 🔐 JWT-based User Authentication & Authorization
- 👤 User Registration & Login
- 📁 Create and Manage Multiple Projects
- 📋 Kanban Board for Task Management
- 📝 Create, Update and Delete Tasks
- 🎯 Drag & Drop Task Movement with Persistent Status Updates
- 💬 Real-Time Project Chat using WebSockets (STOMP)
- 🔍 Search Tasks within Projects
- 📱 Responsive and Modern UI
- 💾 PostgreSQL Database Integration

---

## 🛠 Tech Stack

### Frontend
- Next.js
- React
- TypeScript
- Tailwind CSS
- shadcn/ui

### Backend
- Spring Boot
- Spring Security
- JWT Authentication
- Spring WebSocket (STOMP)
- Spring Data JPA

### Database
- PostgreSQL

### Tools
- Git & GitHub
- Maven
- VS Code
- IntelliJ IDEA
- Postman

---

## 📂 Project Structure

```
Zyncora
│
├── src/                    # Spring Boot Backend
│   ├── controller
│   ├── service
│   ├── repository
│   ├── model
│   ├── dto
│   └── config
│
├── temtodo_front/          # Next.js Frontend
│   ├── app
│   ├── components
│   ├── hooks
│   ├── lib
│   └── public
│
└── pom.xml
```

---

## 🔄 System Workflow

```
Frontend (Next.js)
        │
 REST APIs / WebSockets
        │
Spring Boot Backend
        │
 Spring Data JPA
        │
 PostgreSQL Database
```

---

## 🔐 Authentication

- JWT Token Based Authentication
- Protected REST APIs
- Spring Security Integration
- Stateless Session Management

---

## 💬 Real-Time Communication

- WebSocket + STOMP Protocol
- Project-Specific Chat Channels
- Instant Message Delivery
- Persistent Chat History

---

## 📋 Kanban Board

- Create Tasks
- Update Tasks
- Delete Tasks
- Drag & Drop between Columns
- Persistent Task Status in PostgreSQL

Task States:
- Backlog
- In Progress
- Review
- Done

---

## 🚀 Getting Started

### Clone Repository

```bash
git clone https://github.com/Madhumathi1502/Zyncora.git
```

### Backend

```bash
mvn clean install
mvn spring-boot:run
```

Runs on:

```
http://localhost:8081
```

### Frontend

```bash
cd temtodo_front
npm install
npm run dev
```

Runs on:

```
http://localhost:3000
```

---



## 🔮 Future Enhancements

- Multi-user Project Collaboration
- Project Member Invitations
- Role-Based Access Control
- Notifications
- File Attachments
- Activity Timeline
- User Presence (Online/Offline)

---

## ⭐ If you like this project

Please consider giving it a ⭐ on GitHub.