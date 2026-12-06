// Placeholder data for development — replace with Supabase queries later

export const mockSubjects = [
  { id: 1, name: 'Data Structures', code: 'CS201', teacher: 'Prof. Meera Nair' },
  { id: 2, name: 'Operating Systems', code: 'CS301', teacher: 'Prof. Ramesh Kumar' },
  { id: 3, name: 'Computer Networks', code: 'CS401', teacher: 'Prof. Anjali Singh' },
  { id: 4, name: 'Database Systems', code: 'CS302', teacher: 'Prof. Sanjay Patel' },
  { id: 5, name: 'Algorithms', code: 'CS202', teacher: 'Prof. Priya Rajan' },
]

export const mockQuestions = [
  {
    id: 1,
    title: 'What is the difference between a stack and a queue?',
    subject: 'Data Structures',
    author: 'Arjun T.',
    answers: 3,
    upvotes: 12,
    tags: ['stack', 'queue', 'basics'],
    resolved: false,
    createdAt: '2026-11-20',
  },
  {
    id: 2,
    title: 'How does virtual memory work in OS?',
    subject: 'Operating Systems',
    author: 'Priya S.',
    answers: 5,
    upvotes: 24,
    tags: ['virtual-memory', 'paging'],
    resolved: true,
    createdAt: '2026-11-19',
  },
  {
    id: 3,
    title: 'What is the TCP three-way handshake?',
    subject: 'Computer Networks',
    author: 'Ravi M.',
    answers: 2,
    upvotes: 8,
    tags: ['TCP', 'handshake', 'networking'],
    resolved: false,
    createdAt: '2026-11-21',
  },
]

export const mockResources = [
  { id: 1, title: 'CLRS — Introduction to Algorithms (PDF)', type: 'pdf', subject: 'Algorithms', uploadedBy: 'Prof. Priya Rajan' },
  { id: 2, title: 'OS Concepts Slides — Week 7', type: 'slides', subject: 'Operating Systems', uploadedBy: 'Prof. Ramesh Kumar' },
  { id: 3, title: 'SQL Cheat Sheet', type: 'pdf', subject: 'Database Systems', uploadedBy: 'Prof. Sanjay Patel' },
]
