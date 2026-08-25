export interface User {
  id: number;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  full_name: string;
  role_type: 'ADMIN' | 'EMPLOYEE' | 'CLIENT';
  mobile?: string;
  gender?: string;
  image?: string;
  locale: string;
  dark_theme: boolean;
  rtl: boolean;
  company?: number;
  created_at: string;
}

export interface Company {
  id: number;
  company_name: string;
  company_email: string;
  company_phone?: string;
  logo?: string;
  currency_code: string;
  currency_symbol: string;
  timezone: string;
  header_color: string;
}

export interface Project {
  id: number;
  project_name: string;
  project_summary?: string;
  start_date: string;
  deadline?: string;
  budget: string;
  currency_code: string;
  status: 'in progress' | 'on hold' | 'not started' | 'canceled' | 'finished';
  completion_percent: number;
  client_details?: User;
  members_details?: User[];
}

export interface TaskboardColumn {
  id: number;
  column_name: string;
  slug: string;
  label_color: string;
  priority: number;
}

export interface Task {
  id: number;
  heading: string;
  description?: string;
  start_date?: string;
  due_date?: string;
  priority: 'high' | 'medium' | 'low';
  estimate_hours: string;
  project?: number;
  project_details?: Project;
  board_column?: number;
  column_details?: TaskboardColumn;
  assigned_users?: User[];
  created_by_details?: User;
  subtasks?: SubTask[];
  comments?: TaskComment[];
}

export interface SubTask {
  id: number;
  title: string;
  due_date?: string;
  status: 'incomplete' | 'complete';
}

export interface TaskComment {
  id: number;
  user_details: User;
  comment: string;
  created_at?: string;
}

export interface TimeLog {
  id: number;
  start_time: string;
  end_time?: string;
  memo?: string;
  total_hours: string;
  total_minutes: number;
  user_details?: User;
  project_details?: Project;
  task_details?: Task;
}

export interface Lead {
  id: number;
  client_name: string;
  client_email: string;
  company_name?: string;
  mobile?: string;
  value: string;
  currency_code: string;
  agent_details?: User;
  stage_details?: {
    id: number;
    name: string;
    label_color: string;
  };
}

export interface Invoice {
  id: number;
  invoice_number: string;
  issue_date: string;
  due_date: string;
  total: string;
  sub_total: string;
  currency_code: string;
  status: 'paid' | 'unpaid' | 'partial' | 'canceled';
  client_details?: User;
  project_details?: Project;
}

export interface Attendance {
  id: number;
  clock_in_time: string;
  clock_out_time?: string;
  late: boolean;
  half_day: boolean;
  work_from_home: boolean;
  user_details?: User;
}

export interface Ticket {
  id: number;
  ticket_number: string;
  subject: string;
  description: string;
  status: 'open' | 'pending' | 'resolved' | 'closed';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  user_details?: User;
  agent_details?: User;
}
