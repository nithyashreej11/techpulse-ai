# Document 8: Database Schema & Data Models – TechPulse AI

## 1. Database Architecture Overview
TechPulse AI utilizes **MongoDB Atlas** (M0 Free Tier) with Mongoose ODM. A document-oriented architecture was selected because technology articles, foundation model registries, and learning curriculum topics possess rich, semi-structured schemas (nested arrays of benchmarks, quiz questions, citations, and multi-level explanations).

---

## 2. Entity-Relationship & Collections Diagram

```mermaid
erDiagram
    User ||--o{ UserProgress : tracks
    User ||--o{ Note : creates
    User ||--o{ ChatThread : owns
    UserProgress }o--o{ Article : bookmarks
    UserProgress }o--o{ ModelRelease : saves
    Note }o--o| Article : references

    User {
        ObjectId _id PK
        string email UK
        string password
        string name
        string role
        array skills
        array targetRoles
        Date createdAt
    }

    Article {
        ObjectId _id PK
        string headline
        Date originalPublicationDate
        string source
        string summary
        string technicalExplanation
        string whyItMatters
        string careerRelevance
        string originalArticleLink UK
        string category
        array tags
        string contentHash UK
        number relevanceScore
    }

    ModelRelease {
        ObjectId _id PK
        string name UK
        string developer
        Date releaseDate
        string contextWindow
        string license
        object pricing
        array benchmarks
        string architecture
        string officialAnnouncementUrl
    }

    LearningTopic {
        ObjectId _id PK
        string slug UK
        string title
        string category
        string subcategory
        string definition
        string whyItExists
        string problemItSolves
        string howItWorksInternally
        string practicalExamples
        array interviewQuestions
        object levels
    }

    DailyDiscovery {
        ObjectId _id PK
        string slug UK
        string title
        string targetDate UK
        string shortIntro
        string problemItSolves
        string howItWorks
        array quizQuestions
        array interviewQuestions
    }

    Note {
        ObjectId _id PK
        ObjectId userId FK
        string title
        string content
        string collectionName
        array tags
        boolean isPinned
        Date updatedAt
    }

    ChatThread {
        ObjectId _id PK
        ObjectId userId FK
        string title
        array messages
        string modelUsed
        Date updatedAt
    }
```

---

## 3. Detailed Collection Specifications

### 3.1 `users` Collection (`src/models/User.ts`)
| Field | Type | Description | Index |
| :--- | :--- | :--- | :--- |
| `_id` | `ObjectId` | Primary Key | Yes |
| `email` | `String` | Unique user email (lowercase, trimmed) | Unique |
| `password` | `String` | Salted bcrypt hash (min 6 chars) | No |
| `name` | `String` | User display name | No |
| `role` | `String` | `'admin' \| 'user'` (default `'admin'`) | No |
| `skills` | `[String]` | User's technical competencies | No |
| `targetRoles`| `[String]` | Preferred career goals (e.g. AI/ML, SDE) | No |

### 3.2 `articles` Collection (`src/models/Article.ts`)
| Field | Type | Description | Index |
| :--- | :--- | :--- | :--- |
| `headline` | `String` | Article title | Text Index |
| `originalPublicationDate` | `Date` | Publication timestamp | Ascending |
| `source` | `String` | Feed origin (arXiv, TechCrunch, etc.) | Ascending |
| `summary` | `String` | 2-3 paragraph executive summary | Text Index |
| `technicalExplanation` | `String` | Architectural mechanism breakdown | Text Index |
| `whyItMatters` | `String` | Industry significance | No |
| `careerRelevance` | `String` | Actionable takeaway for student | No |
| `originalArticleLink` | `String` | Canonical source URL | Unique |
| `category` | `String` | One of 17 defined tech categories | Ascending |
| `contentHash` | `String` | SHA-256 deduplication hash | Unique |
| `relevanceScore` | `Number` | 0–100 career relevance ranking | Descending |

### 3.3 `modelreleases` Collection (`src/models/ModelRelease.ts`)
| Field | Type | Description | Index |
| :--- | :--- | :--- | :--- |
| `name` | `String` | Model name (e.g. "DeepSeek-R1", "Claude 3.5") | Unique / Text |
| `developer` | `String` | Lab (DeepSeek, OpenAI, Anthropic, Meta) | Ascending |
| `contextWindow` | `String` | Context capacity (e.g. "128K tokens") | No |
| `license` | `String` | MIT, Apache 2.0, or Proprietary | No |
| `pricing` | `Object` | `{ inputPer1M: Number, outputPer1M: Number }` | No |
| `benchmarks` | `[Object]` | `[{ benchmarkName, score, metric, verified }]` | No |
| `architecture` | `String` | MLA, MoE, Transformer details | Text Index |

### 3.4 `learningtopics` Collection (`src/models/LearningTopic.ts`)
Stores the 11-pillar curriculum units with three explanation levels:
- `slug`: Unique URL key (`rag-retrieval-augmented-generation`).
- `definition`, `whyItExists`, `problemItSolves`, `howItWorksInternally`.
- `architectureDiagramMermaid`: Mermaid diagram code string.
- `practicalExamples`: TypeScript / Python code snippet in markdown.
- `interviewQuestions`: Array of `{ question, answer, difficulty }`.
- `levels`: Embedded `{ beginner, intermediate, advanced }` sub-documents.

### 3.5 `dailydiscoveries` Collection (`src/models/DailyDiscovery.ts`)
Stores daily 5–10 minute lessons and 3-question knowledge-check quizzes:
- `targetDate`: Formatted `YYYY-MM-DD` (unique).
- `quizQuestions`: Array of `{ question, options: [4], correctOptionIndex, explanation }`.

### 3.6 `userprogresses` Collection (`src/models/UserProgress.ts`)
Tracks student progress, streak days, and bookmarks:
- `userId`: Reference to `User._id`.
- `streakDays`: Active consecutive daily visits.
- `bookmarkedArticles`: Array of `ObjectId` references to `articles`.
- `savedTopics`: Array of topic slugs.
- `quizScores`: Array of `{ discoverySlug, score, total, date }`.

---

## 4. Compound & Text Indexes
To support full-text search across all collections without performance degradation:
1. `articles`: `{ headline: 'text', summary: 'text', technicalExplanation: 'text', tags: 'text' }`
2. `modelreleases`: `{ name: 'text', developer: 'text', capabilities: 'text', architecture: 'text' }`
3. `learningtopics`: `{ title: 'text', definition: 'text', howItWorksInternally: 'text' }`
4. `companies`: `{ name: 'text', overview: 'text', engineeringAreas: 'text' }`
5. `jobopportunities`: `{ company: 'text', title: 'text', requiredSkills: 'text' }`
