# FOCUS ACTIVATED: Developer & Architecture Dossier

Welcome to **Focus Activated**, an AI-augmented chronological scheduling application designed to combat task stagnation, counteract human optimism bias, and optimize individual productivity. 

This document outlines the selected problem statement, our architectural solution, the detailed workflows with Mermaid diagrams, and the core technologies powering the platform.

---

## 1. Problem Statement

Standard todo-lists are passive, stagnant, and inherently vulnerable to three primary cognitive pitfalls:
1. **Optimism Bias**: Humans consistently underestimate the time required to complete tasks. This leads to cascading schedule failures, high stress, and abandoned timelines.
2. **The Stagnation Trap**: High-friction or intimidating tasks sit untouched for days. Standard applications offer no active intervention to break the initial mental barrier of starting.
3. **Cascading Schedule Distraction**: Once a single task runs over its planned duration, the entire day's sequence is disrupted. With static systems, users must manually reallocate every remaining slot, leading to cognitive fatigue and eventual abandonment of the schedule.

---

## 2. Solution Overview

**Focus Activated** is an active, high-density, adaptive daily planner and cognitive companion. It turns task management from a passive registry into a real-time, closed-loop feedback engine:
* **Machine-Learned Calibration**: Automatically tracks task completion metrics. Over time, it learns the user's personal "Optimism Bias" multiplier globally and by category (e.g., *Coding*, *Research*, *Writing*), automatically scaling future estimates to reflect reality.
* **Autonomous Timeline Generation**: Converts prioritized tasks into a contiguous, balanced chronological schedule factoring in work hours, buffers, routine blocks, and breaks.
* **Real-Time Dynamic Rescheduling**: If a completed task takes longer than estimated, the backend autonomously shifts, reprioritizes, and salvages the remaining hours of the day using real-time AI reasoning.
* **Procrastination Interventions**: Includes a **5-Minute Ice-Breaker Countdown** to bypass initial task friction, and an **Active Urgency Alert System** to warn users when crucial deadlines are slipping due to slow velocity.
* **Chaotic Voice/Brain-Dump Parser**: Leverages Gemini's structured generation capabilities to convert unorganized transcripts or quick thoughts into perfectly configured tasks with estimates, descriptions, and categories.

---

## 3. Core Workflows & System Architecture

### A. High-Level Architecture & Closed-Loop Data Flow
The system operates as a classic feedback loop. Data streams from user actions, passes through AI-prioritization, calibrates itself against actual history, and alters future scheduling structures.

```mermaid
graph TD
    User([User App Interface]) -->|1. Actions, Voice/Text Dumps| Express[Express Server API]
    Express -->|2. Structured Prompts| Gemini[Gemini 3.5 Flash Engine with Fallback]
    Gemini -->|3. Optimized JSON Response| Express
    Express -->|4. Update State & Timeline| User
    User -->|5. Log Completed Task w/ Slider Calibration| MLFeedback[Accuracy Learning Engine]
    MLFeedback -->|6. Calculate Category & Global Bias Multipliers| LocalStorage[(Client State / LocalStorage)]
    LocalStorage -->|7. Apply Multipliers to Future Estimations| User
```

---

### B. Task Prioritization & Urgency Alarm Workflow
This workflow is triggered when new tasks are added, completed, or when the user switches context modes (Student, Professional, Entrepreneur).

```mermaid
sequenceDiagram
    autonumber
    actor User as User Interface
    participant S as Express Backend
    participant G as Gemini API (Flash Stack)
    
    User->>S: POST /api/ai/prioritize { tasks, userMode, categoryBiases }
    note over S: Prepare historical multipliers<br/>and format current task list
    S->>G: generateContentWithFallback()
    note over G: High Demand Fallback Stack:<br/>1. gemini-3.5-flash<br/>2. gemini-flash-latest<br/>3. gemini-3.1-flash-lite
    G-->>S: Return Prioritized & Risk-Scored Task Array (JSON)
    alt High Procrastination/Deadlines Risk Detected
        S-->>User: Update tasks + Trigger Active Urgency Alarm
        note over User: Play Alarm Audio & Display Red Urgency Banner
    else Normal Priority
        S-->>User: Render Task Cards sorted by AI Urgency
    end
```

---

### C. Autonomous Run-Over Rescheduling Workflow
When a task takes longer than the scheduled block, the AI autonomously rebuilds the remainder of the timeline without user configuration.

```mermaid
graph TD
    A[User Completes Task] --> B{Did Actual Time exceed Estimated?}
    B -->|No| C[Update Stats & Keep Current Schedule]
    B -->|Yes: Scheduling Disruption| D[Trigger Autonomous Rescheduling API]
    D --> E[Package Remaining Blocks + Disrupted Metrics]
    E --> F[Consult Gemini Real-time Rescheduling Model]
    F --> G[Reposition Remaining Slots, Inject Buffers / Combine Breaks]
    G --> H[Update Daily Timeline UI + Notify User of Autonomous Salvage]
```

---

## 4. Key Features In Detail

### 📊 Metric Accuracy Tracker (Machine-Learned Calibration)
* Tracks **Estimate vs. Actual Time** across categories.
* Calculates category biases (e.g., if writing tasks always take 30% longer, the bias multiplier is updated to `1.3x`).
* Future tasks entered in that category are automatically scaled, preventing optimism bias before the task even begins.

### ⏳ 5-Minute "Ice-Breaker" Mode
* Based on cognitive behavioral science: starting a task is the highest friction point.
* Prompts the user to commit to a highly specific, 5-minute micro-action (e.g. "Draft just one sentence", "Open code editor").
* Displays a high-density, pulsing countdown timer. Once complete, the user has overcome the initial activation energy barrier.

### 🎙️ Voice & Brain-Dump Parser
* Converts raw, unstructured text (e.g., *"i should probably finish studying calculus for tomorrow and i guess it'll take about an hour and is super important"*) into a structured Task object:
  ```json
  {
    "title": "Study Calculus Section limits",
    "description": "High-importance study session focused on upcoming calculus limit structures.",
    "category": "Exams",
    "estimatedMinutes": 60
  }
  ```

---

## 5. Technologies Used

### Frontend Stack:
* **React 18** with **Vite**: Rapid, lightweight SPA bundling.
* **Tailwind CSS v4**: Utility-first, lightning-fast rendering of our High Density visual theme.
* **Motion** (`motion/react`): Hardware-accelerated, high-fidelity entering transitions and layout micro-animations.
* **Lucide React**: Crisp, modern icon suite.

### Backend Stack:
* **Node.js** & **Express**: High-performance REST API routing.
* **tsx**: Execution engine for running server-side TypeScript code natively.
* **esbuild**: Produces a lightweight, standalone compiled bundle for fast cold-starts.

---

## 6. Google Technologies Utilized

### 🌟 Google Gemini Developer API
We utilize the next-generation `@google/genai` SDK on the server-side to orchestrate cognitive planning features. 

To ensure maximum resilience and robust uptime in the development and production environments, the backend includes an **Autonomous Failover Stack** that dynamically handles transient `503 Service Unavailable`, `429 Rate Limit`, or high demand spikes:

```typescript
// Autonomous Fallback Stack
const models = ["gemini-3.5-flash", "gemini-flash-latest", "gemini-3.1-flash-lite"];
```

#### Key Integration Points:
1. **Prioritization Agent (`/api/ai/prioritize`)**: Calculates task priority orders and scores procrastination risks tailored to the selected user mode (Student, Professional, Entrepreneur).
2. **Subtask Planner (`/api/ai/breakdown`)**: Deconstructs abstract, intimidating tasks into actionable checklists with individual time budgets.
3. **Scheduler Engine (`/api/ai/generate-schedule`)**: Creates contiguous daily block timelines that match the user's customized working hours.
4. **Rescheduling Engine (`/api/ai/reschedule`)**: Intelligently scales and offsets remaining time slots during a schedule disruption.
5. **Intelligent Brain-Dump Parser (`/api/ai/transcribe-voice`)**: Leverages JSON Schema generation to structure unstructured thoughts into valid Task models.

---

*Focus Activated is designed to move task management from a passive visual memory aid into an active cognitive partnership.*
