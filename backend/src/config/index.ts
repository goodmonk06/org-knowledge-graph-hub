import dotenv from 'dotenv';

dotenv.config();

export const config = {
  port: parseInt(process.env.PORT || '3001', 10),
  databaseUrl: process.env.DATABASE_URL || 'postgresql://graph_user:graph_password@localhost:5432/knowledge_graph',
  nodeEnv: process.env.NODE_ENV || 'development',
};
