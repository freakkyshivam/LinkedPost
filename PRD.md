# Product Requirements Document (PRD)

## Product Name

LinkedIn Auto Content Poster

---

## 1. Overview

### Goal

Build a backend system that automatically posts daily content to LinkedIn based on predefined topics, without requiring manual intervention after initial setup.

### Target User

Single user (developer/operator).

### Automation Level

Fully automated after initial configuration and deployment.

---

## 2. Problem Statement

Manual LinkedIn posting is:

* Time-consuming
* Inconsistent
* Requires daily manual effort

This system solves the problem by automating:

* Topic selection
* Content generation
* LinkedIn posting
* Post tracking

---

## 3. Objectives

### Primary Objectives

* Fully automated LinkedIn posting
* Topic-based content generation
* Zero daily manual effort
* Continuous 24/7 operation after deployment

### Secondary Objectives

* Post history tracking
* Topic reuse and rotation
* Scalable backend architecture

---

## 4. Features

### 4.1 Topic Management

System must allow:

* Add topic
* Delete topic
* View topics

Example topics:

* Node.js
* PostgreSQL
* System Design
* Authentication
* Redis

---

### 4.2 Automated Scheduler

System automatically executes once per day at configured time.

Scheduler responsibilities:

* Select topic
* Generate content
* Post to LinkedIn
* Store result

---

### 4.3 Content Generation

Content generation methods:

Option A: Template-based generation

Option B: AI-based generation using OpenAI API/ Gemini API

Generated content should include:

* Educational insight
* Short explanation
* Relevant hashtags

---

### 4.4 LinkedIn Integration

System must:

* Authenticate using LinkedIn OAuth
* Publish posts automatically
* Handle success and failure responses

---

### 4.5 Post History Tracking

System must store:

* Topic
* Generated content
* Posting date
* Posting status

---

## 5. Functional Requirements

### FR-1: Add Topic

Endpoint: POST /topics

Input:

* topic name

Output:

* success confirmation

---

### FR-2: View Topics

Endpoint: GET /topics

Output:

* list of topics

---

### FR-3: Delete Topic

Endpoint: DELETE /topics/:id

---

### FR-4: Scheduler Execution

Scheduler must run automatically using cron.

---

### FR-5: Topic Selection

System selects:

* random topic

or

* least recently posted topic

---

### FR-6: Content Generation

System generates LinkedIn post content based on selected topic.

---

### FR-7: LinkedIn Posting

System publishes content via LinkedIn API.

---

### FR-8: Store Post History

System records post data in database.

---

## 6. Non-Functional Requirements

### Performance

* Content generation time under 5 seconds

### Reliability

* Scheduler must execute daily without failure

### Availability

* System available 24/7

### Maintainability

* Modular code structure

---

## 7. System Architecture

Components:

* Backend Server (Node.js)
* PostgreSQL Database
* Scheduler (node-cron)
* Content Generator Service
* LinkedIn API Service

Data Flow:

1. Scheduler triggers
2. Topic selected from database
3. Content generated
4. Content posted to LinkedIn
5. Result stored in database

---

## 8. Database Design

### Topics Table

Fields:

* id
* name
* created_at
* last_posted_at

### Posts Table

Fields:

* id
* topic_id
* content
* posted_at
* status

---

## 9. Tech Stack

Backend:

* Node.js
* Express

Database:

* PostgreSQL

Scheduler:

* node-cron

External APIs:

* LinkedIn API
* OpenAI API (optional but recommended)

Deployment:
    
    Frontend : Vercel/Netlify
    Backend : Render

---

## 10. Scheduler Workflow

Daily automated workflow:

1. Trigger cron job
2. Fetch topic
3. Generate content
4. Post to LinkedIn
5. Save post history

---

## 11. Success Criteria

System considered successful if:

* Posts automatically every day
* Requires no manual daily intervention
* Runs continuously
* Stores post history reliably

---

## 12. MVP Scope

Minimum implementation must include:

* Topic management
* Scheduler
* Content generation
* LinkedIn integration
* Post history storage

---

## 13. Future Enhancements

Optional improvements:

* Admin dashboard
* Multiple LinkedIn accounts
* Analytics and metrics
* Content customization
* Variable posting frequency

---

## 14. Estimated Development Time

Estimated timeline:

* Database setup: 30 minutes
* API development: 1 hour
* Scheduler setup: 30 minutes
* LinkedIn integration: 2–4 hours
* Deployment: 1 hour

Total estimate: 1–2 days

---

## 15. Risks and Constraints

* LinkedIn API access approval required
* OAuth setup complexity
* Deployment reliability
* API rate limits

---

## 16. Acceptance Criteria

System is complete when:

* Topics can be added
* Scheduler runs automatically
* Content generates correctly
* Posts appear on LinkedIn
* Post history is stored

 
