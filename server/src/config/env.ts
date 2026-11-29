import dotenv from 'dotenv';
dotenv.config();

export const ENV = {
  PORT: process.env.PORT ? parseInt(process.env.PORT, 10) : 5001,
  NODE_ENV: process.env.NODE_ENV || 'development',
  MONGODB_URI: process.env.MONGODB_URI || 'mongodb://localhost:27017/techpulse',
  JWT_SECRET: process.env.JWT_SECRET || 'dev_jwt_secret_change_in_production_12345678',
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '7d',
  GROQ_API_KEY: process.env.GROQ_API_KEY || '',
  GROQ_MODEL: process.env.GROQ_MODEL || 'openai/gpt-oss-120b',
  GROQ_FALLBACK_MODEL: process.env.GROQ_FALLBACK_MODEL || 'qwen/qwen3.8-27b',
  TAVILY_API_KEY: process.env.TAVILY_API_KEY || '',
  CRON_SECRET: process.env.CRON_SECRET || 'techpulse_secure_cron_webhook_key_2026',
  CLIENT_URL: process.env.CLIENT_URL || 'http://localhost:5173'
};
