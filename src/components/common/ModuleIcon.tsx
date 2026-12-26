import React from 'react';
import {
  Activity,
  Award,
  BookOpen,
  Briefcase,
  Clock,
  FileText,
  FolderKanban,
  GanttChart,
  Kanban,
  Landmark,
  Laptop,
  LayoutDashboard,
  MessageSquare,
  Receipt,
  Share2,
  Shield,
  Target,
  UserCheck,
  Users,
} from 'lucide-react-native';

interface ModuleIconProps {
  name: string;
  size?: number;
  color?: string;
}

export function ModuleIcon({ name, size = 18, color = '#64748b' }: ModuleIconProps) {
  const props = { size, color, strokeWidth: 2 };
  switch (name) {
    case 'LayoutDashboard':
      return <LayoutDashboard {...props} />;
    case 'Clock':
      return <Clock {...props} />;
    case 'Activity':
      return <Activity {...props} />;
    case 'MessageSquare':
      return <MessageSquare {...props} />;
    case 'Target':
      return <Target {...props} />;
    case 'Kanban':
      return <Kanban {...props} />;
    case 'GanttChart':
      return <GanttChart {...props} />;
    case 'FolderKanban':
      return <FolderKanban {...props} />;
    case 'Briefcase':
      return <Briefcase {...props} />;
    case 'Share2':
      return <Share2 {...props} />;
    case 'Users':
      return <Users {...props} />;
    case 'Award':
      return <Award {...props} />;
    case 'Landmark':
      return <Landmark {...props} />;
    case 'FileText':
      return <FileText {...props} />;
    case 'Receipt':
      return <Receipt {...props} />;
    case 'BookOpen':
      return <BookOpen {...props} />;
    case 'UserCheck':
      return <UserCheck {...props} />;
    case 'Laptop':
      return <Laptop {...props} />;
    case 'Shield':
      return <Shield {...props} />;
    default:
      return <LayoutDashboard {...props} />;
  }
}
