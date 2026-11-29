export interface User {
  id: string;
  email: string;
  name: string;
  role: 'admin' | 'user';
  skills: string[];
  targetRoles: string[];
}

export interface Article {
  _id: string;
  headline: string;
  originalPublicationDate: string;
  source: string;
  summary: string;
  technicalExplanation: string;
  whyItMatters: string;
  careerRelevance: string;
  originalArticleLink: string;
  category: string;
  tags: string[];
  relevanceScore: number;
}

export interface Benchmark {
  benchmarkName: string;
  score: number;
  metric: string;
  verified: boolean;
}

export interface ModelRelease {
  _id: string;
  name: string;
  developer: string;
  releaseDate: string;
  version: string;
  modalities: string[];
  contextWindow: string;
  parametersCount?: string;
  license: string;
  apiAvailable: boolean;
  pricing: {
    inputPer1M: number;
    outputPer1M: number;
    currency: string;
  };
  benchmarks: Benchmark[];
  capabilities: string[];
  architecture: string;
  officialAnnouncementUrl: string;
  paperUrl?: string;
  huggingFaceUrl?: string;
}

export interface ExplanationLevel {
  summary: string;
  depthExplanation: string;
  codeSnippet?: string;
  keyTakeaway: string;
}

export interface InterviewQuestion {
  question: string;
  answer: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
}

export interface ResourceLink {
  title: string;
  url: string;
  type: string;
}

export interface LearningTopic {
  _id: string;
  slug: string;
  title: string;
  category: string;
  subcategory: string;
  icon?: string;
  definition: string;
  whyItExists: string;
  problemItSolves: string;
  howItWorksInternally: string;
  architectureDiagramMermaid?: string;
  practicalExamples: string;
  industryUseCases: string[];
  advantages: string[];
  limitations: string[];
  relatedConcepts: string[];
  interviewQuestions: InterviewQuestion[];
  learningResources: ResourceLink[];
  levels: {
    beginner: ExplanationLevel;
    intermediate: ExplanationLevel;
    advanced: ExplanationLevel;
  };
}

export interface QuizQuestion {
  question: string;
  options: string[];
  correctOptionIndex: number;
  explanation: string;
}

export interface DailyDiscovery {
  _id: string;
  slug: string;
  title: string;
  category: string;
  targetDate: string;
  shortIntro: string;
  problemItSolves: string;
  howItWorks: string;
  architectureWorkflow: string;
  realWorldApplications: string[];
  practicalExample: string;
  toolsToExplore: { name: string; url: string; description: string }[];
  quizQuestions: QuizQuestion[];
  interviewQuestions: { question: string; answer: string }[];
}

export interface Citation {
  title: string;
  url: string;
  snippet?: string;
}

export interface ChatMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
  citations?: Citation[];
  timestamp: string;
}

export interface ChatThread {
  _id: string;
  title: string;
  messages: ChatMessage[];
  modelUsed: string;
  createdAt: string;
  updatedAt: string;
}

export interface Company {
  _id: string;
  name: string;
  slug: string;
  headquarters: string;
  foundedYear: number;
  overview: string;
  products: string[];
  engineeringAreas: string[];
  aiInitiatives: string[];
  recentAnnouncements: { headline: string; date: string; url: string }[];
  acquisitions: string[];
  researchHighlights: string[];
  careersPageUrl: string;
  engineeringBlogUrl: string;
  logoUrl?: string;
}

export interface JobOpportunity {
  _id: string;
  company: string;
  title: string;
  roleCategory: string;
  location: string;
  workplaceType: string;
  experienceLevel: string;
  requiredSkills: string[];
  eligibility: string;
  applicationDeadline?: string;
  officialApplicationLink: string;
  sourceVerified: boolean;
  postedDate: string;
}

export interface Note {
  _id: string;
  title: string;
  content: string;
  collectionName: string;
  tags: string[];
  isPinned: boolean;
  linkedArticleId?: string;
  linkedTopicSlug?: string;
  createdAt: string;
  updatedAt: string;
}

export interface UserProgressData {
  streakDays: number;
  lastActiveDate: string;
  completedTopics: string[];
  completedDiscoveries: string[];
  bookmarkedArticles: Article[];
  savedModels: ModelRelease[];
  savedTopics: LearningTopic[];
  quizScores: { discoverySlug: string; score: number; total: number; date: string }[];
}
