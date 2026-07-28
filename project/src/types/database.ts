export type Relationship =
  | 'Spouse' | 'Child' | 'Parent' | 'Sibling'
  | 'Relative' | 'Friend' | 'Doctor' | 'Nurse' | 'Other';

export type Frequency =
  | 'Once daily' | 'Twice daily' | 'Three times daily' | 'Four times daily'
  | 'Every other day' | 'Weekly' | 'As needed';

export type DoseStatus = 'pending' | 'taken' | 'missed';
export type NotificationType = 'reminder' | 'missed' | 'caregiver_alert' | 'info';

export interface Profile {
  id: string;
  full_name: string;
  age: number;
  phone: string;
  created_at: string;
}

export interface Caregiver {
  id: string;
  user_id: string;
  name: string;
  phone: string;
  relationship: Relationship;
  created_at: string;
}

export interface Medicine {
  id: string;
  user_id: string;
  name: string;
  dosage: string;
  time: string;
  frequency: Frequency;
  start_date: string;
  end_date: string | null;
  active: boolean;
  created_at: string;
}

export interface MedicineHistory {
  id: string;
  user_id: string;
  medicine_id: string | null;
  medicine_name: string;
  dosage: string | null;
  scheduled_date: string;
  scheduled_time: string;
  status: DoseStatus;
  taken_at: string | null;
  created_at: string;
}

export interface DeviceStatus {
  id: string;
  user_id: string;
  online: boolean;
  battery_pct: number;
  wifi_connected: boolean;
  last_sync: string;
  created_at: string;
  updated_at: string;
}

export interface AppNotification {
  id: string;
  user_id: string;
  type: NotificationType;
  title: string;
  message: string;
  read: boolean;
  created_at: string;
}

export const RELATIONSHIPS: Relationship[] = [
  'Spouse', 'Child', 'Parent', 'Sibling', 'Relative', 'Friend', 'Doctor', 'Nurse', 'Other',
];

export const FREQUENCIES: Frequency[] = [
  'Once daily', 'Twice daily', 'Three times daily', 'Four times daily',
  'Every other day', 'Weekly', 'As needed',
];
