export type Profile = {
  id: number;
  name: string;
  headline: string;
  about: string;
};

export type Experience = {
  id: number;
  role: string;
  company: string;
  period: string;
  description: string;
};

export type Post = {
  id: number;
  author: string;
  headline: string;
  content: string;
  likesCount: number;
  commentsCount: number;
  createdAt: string;
};

export type Comment = {
  id: number;
  postId: number;
  author: string;
  content: string;
  createdAt: string;
};

export type Skill = {
  id: number;
  name: string;
  endorsementsCount: number;
};

export type Project = {
  id: number;
  title: string;
  stack: string;
  url: string;
  description: string;
};
