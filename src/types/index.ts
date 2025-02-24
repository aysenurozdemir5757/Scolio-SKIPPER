export type ScoliosisType = 'C_SKOLYOZ' | 'TERS_SKOLYOZ' | 'S_SKOLYOZ' | 'TERS_S_SKOLYOZ';

export interface UserProfile {
  id: string;
  full_name: string;
  birth_date: string;
  gender: 'ERKEK' | 'KADIN' | 'DIGER';
  cobb_angle: number;
  scoliosis_type: ScoliosisType;
  created_at: string;
  updated_at: string;
}

export interface Exercise {
  id: string;
  name: string;
  description: string;
  imageUrl: string;
  videoUrl?: string;
  isCompleted: boolean;
  aiValidated: boolean;
  category: string;
  duration: number;
}

export interface DailyExercise {
  id: string;
  user_id: string;
  exercise_id: string;
  date: string;
  completed: boolean;
  duration: number;
  notes: string;
  created_at: string;
}

export const exerciseList: Exercise[] = [
  {
    id: '1',
    name: 'Omuz Stretch',
    description: 'Omuz kaslarını esnetmek için yapılan germe hareketi',
    imageUrl: '',
    isCompleted: false,
    aiValidated: false,
    category: '',
    duration: 0,
  },
  {
    id: '2',
    name: 'Hamstring Stretch',
    description: 'Arka bacak kaslarını esnetmek için yapılan germe hareketi',
    imageUrl: '',
    isCompleted: false,
    aiValidated: false,
    category: '',
    duration: 0,
  },
  {
    id: '3',
    name: 'Quadriceps Stretch',
    description: 'Ön bacak kaslarını esnetmek için yapılan germe hareketi',
    imageUrl: '',
    isCompleted: false,
    aiValidated: false,
    category: '',
    duration: 0,
  },
  {
    id: '4',
    name: 'Triceps Stretch',
    description: 'Kol arkası kaslarını esnetmek için yapılan germe hareketi',
    imageUrl: '',
    isCompleted: false,
    aiValidated: false,
    category: '',
    duration: 0,
  },
  {
    id: '5',
    name: 'Butterfly Stretch',
    description: 'İç bacak kaslarını esnetmek için yapılan germe hareketi',
    imageUrl: '',
    isCompleted: false,
    aiValidated: false,
    category: '',
    duration: 0,
  },
  {
    id: '6',
    name: 'Çapraz Germe',
    description: 'Vücudu çapraz şekilde esnetmek için yapılan germe hareketi',
    imageUrl: '',
    isCompleted: false,
    aiValidated: false,
    category: '',
    duration: 0,
  },
  {
    id: '7',
    name: 'Yan Germe',
    description: 'Yan kasları esnetmek için yapılan germe hareketi',
    imageUrl: '',
    isCompleted: false,
    aiValidated: false,
    category: '',
    duration: 0,
  },
];