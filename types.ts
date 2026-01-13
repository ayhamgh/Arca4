
export enum TaskStatus {
  PENDING = 'PENDING',
  IN_PROGRESS = 'IN_PROGRESS',
  COMPLETED = 'COMPLETED'
}

export interface Task {
  id: string;
  title: string;
  description: string;
  dueDate: string;
  dueTime: string;
  assignedTo: string[]; 
  status: TaskStatus;
  createdAt: number;
}

export enum MessageType {
  TEXT = 'text',
  IMAGE = 'image',
  VIDEO = 'video',
  DOCUMENT = 'document',
  LOCATION = 'location'
}

export interface Message {
  id: string;
  senderId: string;
  senderName: string;
  text: string;
  mediaType?: MessageType;
  mediaUrl?: string;
  fileName?: string;
  location?: { lat: number; lng: number; address?: string };
  timestamp: number;
  groupId?: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  role?: string;
}

export enum GroupType {
  GROUP = 'GROUP',
  PRIVATE = 'PRIVATE'
}

export interface ChatGroup {
  id: string;
  name: string;
  type: GroupType;
  lastMessage?: string;
  lastTimestamp?: number;
  isMuted?: boolean;
  participantId?: string; 
  memberIds?: string[]; 
}

// Global Team Members Data
export const ALL_TEAM_MEMBERS: User[] = [
  { id: 'u1', name: 'أنت (القائد)', email: 'admin@arkan.com' },
  { id: 'u2', name: 'أحمد كمال', email: 'ahmed@arkan.com' },
  { id: 'u3', name: 'سارة العامري', email: 'sara@arkan.com' },
  { id: 'u4', name: 'خالد منصور', email: 'khaled@arkan.com' },
  { id: 'u5', name: 'ليلى حسن', email: 'laila@arkan.com' },
];
