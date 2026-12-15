# CampusConnect 2.0

### Student, College & Recruitment Platform

## Project Overview

CampusConnect 2.0 is a full-stack web-based platform designed to connect students, colleges, and recruiters through a centralized system. The platform supports college discovery, course exploration, student registration, admission management, and recruitment activities.

The project uses Java, Spring Boot, React.js, and MySQL, with secure authentication, role-based access control, and REST API integration. It also incorporates AI-based assistance for academic and career-related queries.

## Project Objectives

- Provide a centralized platform for students, colleges, and recruiters.
- Simplify college discovery and admission processes.
- Support job and internship opportunities.
- Ensure secure authentication and efficient data management.
- Provide AI-based academic and career assistance.

## Key Features

### Student Module
- Student registration and login
- Student profile management
- College and course discovery
- Admission application submission
- Admission status tracking

### College Module
- College registration and authentication
- College profile management
- Course creation and management
- Admission application processing

### Recruiter Module
- Recruiter registration and authentication
- Job and internship management
- Recruitment-related activities

### Admin Module
- Role-based administrative access
- User and platform management

### AI Assistant
- LLM-based academic and career assistance
- RAG-based information retrieval
- Gemini AI integration
- Qdrant vector database integration

## Technology Stack

| Category | Technologies |
|----------|--------------|
| Programming Language | Java 17 |
| Backend | Spring Boot |
| Frontend | React.js, JavaScript, HTML, CSS |
| Database | MySQL |
| Security | Spring Security, JWT |
| ORM | Spring Data JPA, Hibernate |
| API Development | REST APIs |
| AI Integration | Spring AI, Gemini |
| Vector Database | Qdrant |
| AI Concepts | LLM, RAG |
| Build Tool | Maven |
| API Testing | Postman |
| Frontend Build Tool | Vite |

## Java Implementation

Java is used as the primary backend programming language to implement business logic, user authentication, data validation, database operations, and RESTful APIs.

The project follows a layered architecture using controllers, services, repositories, entities, and DTOs to maintain modularity and code organization.

### Java Concepts Applied

- Object-Oriented Programming
- Classes and Objects
- Encapsulation
- Interfaces
- Collections
- Exception Handling
- Dependency Injection
- Input Validation
- Database Integration

## System Architecture

```text
Users
  |
React.js Frontend
  |
REST APIs
  |
Java / Spring Boot Backend
  |
  |-- Controller Layer
  |-- Service Layer
  |-- Repository Layer
  |-- Security Layer
  |
  |-- MySQL Database
  |
  |-- Spring AI
       |-- Gemini
       |-- Qdrant
```

## Project Structure

```text
CampusConnect/
|-- CampusConnect/
|   |-- src/
|   |   |-- main/
|   |   |   |-- java/com/campusconnect/
|   |   |   |   |-- config/
|   |   |   |   |-- controller/
|   |   |   |   |-- dto/
|   |   |   |   |-- entity/
|   |   |   |   |-- exception/
|   |   |   |   |-- repository/
|   |   |   |   |-- service/
|   |   |   |-- resources/
|   |-- pom.xml
|
|-- campusconnect-frontend/
|   |-- public/
|   |-- src/
|   |-- package.json
|   |-- package-lock.json
|   |-- vite.config.js
|
|-- .gitignore
|-- README.md
```

## Getting Started

### Prerequisites

- Java 17
- MySQL Server
- Node.js and npm
- Maven or Maven Wrapper
- Qdrant
- Gemini API key

### Database Setup

Create a MySQL database:

```sql
CREATE DATABASE campusconnect;
```

### Environment Configuration

Configure the following environment variables before starting the backend:

- DB_PASSWORD
- JWT_SECRET
- GEMINI_API_KEY
- ADMIN_EMAIL
- ADMIN_PASSWORD

Use your own local configuration values. Sensitive credentials are not included in this repository.

Ensure that MySQL and Qdrant are running before starting the backend.

### Backend Setup

Open a terminal in the CampusConnect backend folder:

```bash
cd CampusConnect
```

For Windows:

```bash
.\mvnw.cmd spring-boot:run
```

Backend URL:

```text
http://localhost:8080
```

### Frontend Setup

Open another terminal from the repository root:

```bash
cd campusconnect-frontend
npm ci
npm run dev
```

Frontend default URL:

```text
http://localhost:5173
```

## API Testing

REST APIs have been tested using Postman for core backend functionalities, including:

- User authentication
- Student profile management
- College registration
- Course creation and listing
- Admission application submission

## Security

- JWT-based authentication
- Role-based access control
- Password encoding
- Input validation
- Environment-based credential configuration

## Learning Outcomes

This project demonstrates the practical application of Java programming, object-oriented concepts, backend development, REST API integration, database management, frontend development, and AI integration in a web-based application.

## Current Project Status

The project is under active development. Core backend functionalities have been implemented and tested, while further frontend integration, recruitment workflows, AI enhancements, and end-to-end testing are in progress.

## Future Enhancements

- Advanced job recommendation system
- Personalized skill-gap analysis
- Enhanced recruitment workflows
- Improved AI-based career guidance
- Cloud deployment

## Developer

**Sonali Kumari Singh**

B.Tech - Electronics & Communication Engineering
