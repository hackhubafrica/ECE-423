import { CourseId } from './ece433';

export interface StudyNote {
  id: string;
  course: CourseId;
  topicId: string;
  title: string;
  content: string;
  isHighlighted?: boolean;
  sourcePath?: string;
  createdAt: number;
  updatedAt: number;
}
