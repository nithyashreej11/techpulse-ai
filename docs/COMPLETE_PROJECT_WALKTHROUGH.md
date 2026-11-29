# Document 10: Complete Project Walkthrough – TechPulse AI

This document provides an exhaustive, 10-step mechanical trace for every core feature in TechPulse AI. It maps user interactions to exact filenames, functions, routes, services, external APIs, and database schemas.

---

## Feature 1: Manual "Ingest News Now" Pipeline Trigger

### 1. What happens when I click it?
The user clicks the **"Ingest News Now"** (or **"Refresh"**) button located in the top navigation bar or on the News Feed page.
### 2. Which frontend component executes?
- **Component File:** [`client/src/components/common/Navbar.tsx`](file:///Users/NITHYASHREE/.gemini/antigravity/scratch/techpulse-ai/client/src/components/common/Navbar.tsx) or [`client/src/pages/NewsFeedPage.tsx`](file:///Users/NITHYASHREE/.gemini/antigravity/scratch/techpulse-ai/client/src/pages/NewsFeedPage.tsx)
- **Function:** `handleRefreshNews()` (Navbar) or `handleRefresh()` (NewsFeedPage).
- **State Behavior:** Sets `isRefreshing = true`, triggering a CSS rotation animation on the `RotateCw` icon.
### 3. Which API gets called?
- **HTTP Method & URL:** `POST /api/news/ingest`
- **Headers:** Attached automatically via Axios interceptor (`src/services/api.ts`):
  `Authorization: Bearer <JWT_TOKEN>`
### 4. Which backend route handles it?
- **Route File:** [`server/src/routes/newsRoutes.ts`](file:///Users/NITHYASHREE/.gemini/antigravity/scratch/techpulse-ai/server/src/routes/newsRoutes.ts)
- **Endpoint:** `router.post('/ingest', authenticateJWT, triggerIngestion)`
### 5. Which service processes it?
- **Controller:** `triggerIngestion()` in [`server/src/controllers/newsController.ts`](file:///Users/NITHYASHREE/.gemini/antigravity/scratch/techpulse-ai/server/src/controllers/newsController.ts)
- **Service:** `cronService.runManualIngestion()` in [`server/src/services/scheduler/cronService.ts`](file:///Users/NITHYASHREE/.gemini/antigravity/scratch/techpulse-ai/server/src/services/scheduler/cronService.ts) which calls `newsIngestionService.ingestAll(12)` in [`server/src/services/ingestion/newsIngestionService.ts`](file:///Users/NITHYASHREE/.gemini/antigravity/scratch/techpulse-ai/server/src/services/ingestion/newsIngestionService.ts).
### 6. Does it call an external API?
Yes. It executes parallel requests across:
1. `http://export.arxiv.org/api/query` (arXiv Atom API)
2. `https://huggingface.co/api/daily_papers` (Hugging Face REST API)
3. `https://hn.algolia.com/api/v1/search` (Hacker News Algolia API)
4. `https://techcrunch.com/category/artificial-intelligence/feed/` (TechCrunch RSS)
### 7. Does it use the AI model?
Yes. For every newly discovered article, it calls:
- **Service Function:** `aiProvider.generateNewsAnalysis(articleData)` in [`server/src/services/ai/aiProvider.ts`](file:///Users/NITHYASHREE/.gemini/antigravity/scratch/techpulse-ai/server/src/services/ai/aiProvider.ts).
- **Groq API:** Dispatches prompt to model `openai/gpt-oss-120b` (or `qwen/qwen3.8-27b`).
### 8. How is the result processed?
The raw Groq output is parsed via `generateStructuredJson()` into JSON containing `summary`, `technicalExplanation`, `whyItMatters`, `careerRelevance`, `category`, and `relevanceScore`.
### 9. Where is the data stored?
- **Model:** `Article.create(...)` in [`server/src/models/Article.ts`](file:///Users/NITHYASHREE/.gemini/antigravity/scratch/techpulse-ai/server/src/models/Article.ts)
- **Database:** MongoDB Atlas `articles` collection, indexed by `contentHash` and text index.
### 10. How is the result displayed?
The backend returns HTTP 200 `{ success: true, stats: { inserted: 10, duplicatesSkipped: 0 } }`. The frontend resets `isRefreshing = false`, re-fetches `/api/news`, and dynamically prepends the new cards to the feed.

---

## Feature 2: Asking a Question in the GenAI Chatbot

### 1. What happens when I click it?
The user types a technical query (e.g. *"What is Multi-Head Latent Attention?"*) into the input field on `/chat` and clicks the **Send** button (or presses Enter).
### 2. Which frontend component executes?
- **Component File:** [`client/src/pages/ChatbotPage.tsx`](file:///Users/NITHYASHREE/.gemini/antigravity/scratch/techpulse-ai/client/src/pages/ChatbotPage.tsx)
- **Function:** `handleSendMessage()`
- **State Behavior:** Optimistically appends `{ role: 'user', content: query }` to the message thread and sets `sending = true`.
### 3. Which API gets called?
- **HTTP Method & URL:** `POST /api/chat/threads/:id/message`
- **Body:** `{ content: "What is Multi-Head Latent Attention?" }`
### 4. Which backend route handles it?
- **Route File:** [`server/src/routes/chatRoutes.ts`](file:///Users/NITHYASHREE/.gemini/antigravity/scratch/techpulse-ai/server/src/routes/chatRoutes.ts)
- **Endpoint:** `router.post('/threads/:id/message', aiRateLimiter, sendMessage)`
### 5. Which service processes it?
- **Controller:** `sendMessage()` in [`server/src/controllers/chatController.ts`](file:///Users/NITHYASHREE/.gemini/antigravity/scratch/techpulse-ai/server/src/controllers/chatController.ts)
### 6. Does it call an external API?
- If the query contains temporal or current-event keywords (`latest`, `2025`, `benchmark`, `new`), it invokes `searchService.search(content, 3)` in [`server/src/services/search/searchService.ts`](file:///Users/NITHYASHREE/.gemini/antigravity/scratch/techpulse-ai/server/src/services/search/searchService.ts), querying the **Tavily AI Search API** (`https://api.tavily.com/search`).
### 7. Does it use the AI model?
Yes.
- **Service Function:** `aiProvider.generateChatResponse(recentMessages, searchContext)` in [`server/src/services/ai/aiProvider.ts`](file:///Users/NITHYASHREE/.gemini/antigravity/scratch/techpulse-ai/server/src/services/ai/aiProvider.ts).
- Calls Groq Cloud API with system instructions enforcing GitHub-Flavored Markdown, syntax-highlighted code blocks, and source citations.
### 8. How is the result processed?
The Groq completion text and any Tavily search citations (`[{ title, url, snippet }]`) are packaged into an `IChatMessage` object.
### 9. Where is the data stored?
Both the user message and assistant reply are pushed to `thread.messages` and saved to MongoDB Atlas in the `chatthreads` collection (`server/src/models/ChatThread.ts`).
### 10. How is the result displayed?
The backend returns HTTP 200 `{ success: true, message: assistantMessage }`. The frontend renders the markdown via `MarkdownViewer.tsx` with copyable code snippets, and renders clickable citation badges at the bottom of the card.

---

## Feature 3: Taking the Daily 5-Minute Discovery Knowledge Check Quiz

### 1. What happens when I click it?
The user navigates to `/discovery`, reads today's lesson, selects answers for all 3 multiple-choice questions, and clicks **"Submit Knowledge Check"**.
### 2. Which frontend component executes?
- **Component File:** [`client/src/pages/DailyDiscoveryPage.tsx`](file:///Users/NITHYASHREE/.gemini/antigravity/scratch/techpulse-ai/client/src/pages/DailyDiscoveryPage.tsx)
- **Function:** `handleSubmitQuiz()`
### 3. Which API gets called?
- **HTTP Method & URL:** `POST /api/discovery/:slug/quiz`
- **Body:** `{ answers: [1, 1, 1] }` (indices of selected radio options).
### 4. Which backend route handles it?
- **Route File:** [`server/src/routes/discoveryRoutes.ts`](file:///Users/NITHYASHREE/.gemini/antigravity/scratch/techpulse-ai/server/src/routes/discoveryRoutes.ts)
- **Endpoint:** `router.post('/:slug/quiz', authenticateJWT, submitQuiz)`
### 5. Which service processes it?
- **Controller:** `submitQuiz()` in [`server/src/controllers/discoveryController.ts`](file:///Users/NITHYASHREE/.gemini/antigravity/scratch/techpulse-ai/server/src/controllers/discoveryController.ts)
### 6. Does it call an external API?
No. Scoring is computed server-side against verified answer keys stored in the database.
### 7. Does it use the AI model?
No. The quiz questions and explanations were generated during initial lesson authoring, ensuring instantaneous evaluation.
### 8. How is the result processed?
The controller compares each `selectedIndex` with `q.correctOptionIndex`, computes the overall score and percentage, and appends the attempt to the user's progress record.
### 9. Where is the data stored?
- Updated in MongoDB Atlas in the `userprogresses` collection (`server/src/models/UserProgress.ts`), recording `quizScores` and marking the lesson slug in `completedDiscoveries`.
### 10. How is the result displayed?
The frontend sets `quizSubmitted = true`. If the score is 100%, it triggers **confetti** using `canvas-confetti`. Each question dynamically displays emerald (correct) or rose (incorrect) borders alongside the written explanation.

---

## Feature 4: Toggling Topic Explanation Level (Beginner / Intermediate / Advanced)

### 1. What happens when I click it?
On the **Technical Learning Hub** (`/hub`), the user clicks one of the level pills: **Beginner**, **Intermediate**, or **Advanced**.
### 2. Which frontend component executes?
- **Component File:** [`client/src/pages/LearningHubPage.tsx`](file:///Users/NITHYASHREE/.gemini/antigravity/scratch/techpulse-ai/client/src/pages/LearningHubPage.tsx)
- **State Hook:** `setExplanationLevel(lvl)`
### 3. Which API gets called?
None. All three depth tiers (`levels.beginner`, `levels.intermediate`, `levels.advanced`) are loaded upfront in the single `/api/learning/topics/:slug` call.
### 4. How is the result displayed?
React instantly swaps the summary paragraph, depth explanation, and key takeaway card with zero network latency, allowing the student to contrast conceptual analogies with low-level implementation details.

---

## Feature 5: Bookmarking an Article & Writing a Note (PKM)

### 1. What happens when I click it?
The user clicks the **Bookmark** icon on an article card or modal.
### 2. Which frontend component executes?
- **Component File:** `Navbar.tsx`, `NewsFeedPage.tsx`, or `DashboardPage.tsx`
- **Context Action:** `toggleArticleBookmark(articleId)` in [`client/src/context/BookmarkContext.tsx`](file:///Users/NITHYASHREE/.gemini/antigravity/scratch/techpulse-ai/client/src/context/BookmarkContext.tsx)
### 3. Which API gets called?
- **HTTP Method & URL:** `POST /api/pkm/bookmarks/article/:articleId`
### 4. Which backend route handles it?
- **Route File:** [`server/src/routes/pkmRoutes.ts`](file:///Users/NITHYASHREE/.gemini/antigravity/scratch/techpulse-ai/server/src/routes/pkmRoutes.ts)
- **Endpoint:** `router.post('/bookmarks/article/:articleId', toggleBookmarkArticle)`
### 5. Which service processes it?
- **Controller:** `toggleBookmarkArticle()` in [`server/src/controllers/pkmController.ts`](file:///Users/NITHYASHREE/.gemini/antigravity/scratch/techpulse-ai/server/src/controllers/pkmController.ts)
### 6. Where is the data stored?
- MongoDB Atlas `userprogresses` collection. If the `articleId` exists in `bookmarkedArticles`, it is pulled (`$pull`); otherwise it is pushed (`$push`).
### 7. How is the result displayed?
The icon immediately turns filled amber (`fill-amber-400`), the bookmark count badge in `Navbar.tsx` increments, and the article appears in `/pkm` under the **Bookmarked Articles** tab.
