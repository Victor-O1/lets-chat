# LetsChat — Scalable Real-Time Messaging Platform

LetsChat is a **scalable, event-driven real-time messaging platform** designed to handle high-concurrency asynchronous communication with reliability and low latency.  
The system demonstrates real-world **distributed backend architecture**, message brokering, and production-grade system design principles.

---

## 🚀 Overview

LetsChat is engineered as a backend-first system focusing on **decoupled services**, **fault tolerance**, and **horizontal scalability**.  
It uses a message broker to ensure reliable message delivery even under heavy load, while maintaining secure access and abuse prevention mechanisms.

This project was built to showcase:

- Distributed systems thinking
- Event-driven architecture
- Real-time communication pipelines
- Production-ready backend practices

---

## 🧠 System Architecture

- **Event-driven messaging** using RabbitMQ to decouple producers and consumers
- **Asynchronous chat delivery** for scalability and fault tolerance
- **WebSocket-based real-time communication**
- **Microservice-oriented backend structure**
- **Dockerized services** for portability and deployment consistency

---

## 🔐 Security & Reliability

- **OTP-based authentication** for secure user verification
- **Redis-backed rate limiting** (per-minute API limits) to prevent abuse
- Clearly defined **secure API boundaries**
- Message durability and delivery guarantees via broker acknowledgements

---

## ⚙️ Tech Stack

**Backend**

- Node.js
- Express.js
- MongoDB

**Messaging & Realtime**

- RabbitMQ
- WebSockets

**Caching & Rate Limiting**

- Redis

**Infrastructure**

- Docker
- Event-Driven Architecture

---

## ✨ Key Features

- 🔄 Asynchronous message delivery using RabbitMQ
- ⚡ Low-latency real-time chat via WebSockets
- 🧩 Decoupled services for scalability and fault tolerance
- 🔐 OTP-based authentication flow
- 🚦 Redis-based per-minute API rate limiting
- 🐳 Fully containerized microservices

---

## 📈 Performance Optimizations

- Optimized message propagation paths to minimize latency
- Reduced service coupling to improve resilience under load
- Broker-based message handling to absorb traffic spikes
- Stateless API design for horizontal scaling

---

## 🛠️ Project Duration

**May 2024 – Present**

---

## 🎯 Why This Project?

LetsChat was built to **demonstrate real-world backend engineering**, not just CRUD APIs.  
It focuses on how modern messaging platforms are architected internally — emphasizing **scalability, reliability, and clean system boundaries**.

If you're evaluating this project:  
You're not looking at a chat app — you're looking at **distributed systems in action**.

---

## 📄 License

This project is for educational and demonstration purposes.
