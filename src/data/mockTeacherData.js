/**
 * mockTeacherData.js — Fictional demonstration data and persistence helpers for Stage 5 Teacher Portal
 * STRICTLY DEMONSTRATION DATA: Fictional records only for demonstration purposes.
 */

export const INITIAL_TEACHER_SUBJECTS = [
  {
    code: 'CS301',
    name: 'Operating Systems',
    department: 'Computer Science & Engineering',
    semester: 'Semester 5',
    section: 'CSE-3A & 3B',
    enrolledStudents: 118,
    schedule: 'Mon, Wed, Fri · 10:00 AM - 11:30 AM',
    room: 'Hall B-204',
    officeHours: 'Tue, Thu · 2:00 PM - 4:00 PM',
  },
  {
    code: 'CS302',
    name: 'Database Management Systems',
    department: 'Computer Science & Engineering',
    semester: 'Semester 5',
    section: 'CSE-3A',
    enrolledStudents: 64,
    schedule: 'Tue, Thu · 11:30 AM - 1:00 PM',
    room: 'Lab CS-03',
    officeHours: 'Wed · 3:00 PM - 5:00 PM',
  },
  {
    code: 'CS201',
    name: 'Data Structures',
    department: 'Computer Science & Engineering',
    semester: 'Semester 3',
    section: 'CSE-2A',
    enrolledStudents: 72,
    schedule: 'Mon, Wed · 2:00 PM - 3:30 PM',
    room: 'Hall A-101',
    officeHours: 'Fri · 11:00 AM - 1:00 PM',
  },
  {
    code: 'CS202',
    name: 'Design & Analysis of Algorithms',
    department: 'Computer Science & Engineering',
    semester: 'Semester 4',
    section: 'CSE-2B',
    enrolledStudents: 68,
    schedule: 'Tue, Thu · 9:00 AM - 10:30 AM',
    room: 'Hall B-102',
    officeHours: 'Mon · 4:00 PM - 5:30 PM',
  },
]

export const INITIAL_TEACHER_RESOURCES = [
  {
    id: 'res-1',
    title: 'Virtual Memory Paging & Replacement Algorithms Lecture Notes',
    subjectCode: 'CS301',
    subjectName: 'Operating Systems',
    type: 'pdf',
    description: 'Comprehensive slides covering hardware page tables, TLB shootdown, FIFO, LRU and Clock page replacement proofs.',
    url: 'https://university.edu/courseware/cs301/virtual-memory-slides.pdf',
    fileSize: '4.8 MB',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 3).toISOString(), // 3 days ago
    downloads: 87,
    authorName: 'Prof. Ramesh Kumar',
  },
  {
    id: 'res-2',
    title: 'B+ Tree Indexing & Disk I/O Cost Analysis Video Walkthrough',
    subjectCode: 'CS302',
    subjectName: 'Database Management Systems',
    type: 'video',
    description: 'Recorded lecture segment explaining leaf node pointer traversal, split operations and buffer manager interactions.',
    url: 'https://university.edu/courseware/cs302/btree-indexing-lecture.mp4',
    fileSize: '48.2 MB',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 5).toISOString(),
    downloads: 142,
    authorName: 'Prof. Ramesh Kumar',
  },
  {
    id: 'res-3',
    title: 'ACID Properties & Two-Phase Locking (2PL) Cheat Sheet',
    subjectCode: 'CS302',
    subjectName: 'Database Management Systems',
    type: 'notes',
    description: 'Quick reference summary of strict 2PL, deadlock prevention (Wait-Die vs Wound-Wait) and isolation levels.',
    url: 'https://university.edu/courseware/cs302/acid-2pl-reference.pdf',
    fileSize: '1.2 MB',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 7).toISOString(),
    downloads: 96,
    authorName: 'Prof. Ramesh Kumar',
  },
  {
    id: 'res-4',
    title: 'AVL & Red-Black Tree Rotation Visualizer and Code Samples',
    subjectCode: 'CS201',
    subjectName: 'Data Structures',
    type: 'link',
    description: 'Interactive visualization sandbox and C++ implementations demonstrating left/right rotations and color flips.',
    url: 'https://visualgo.net/en/bst',
    fileSize: 'Web Link',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 10).toISOString(),
    downloads: 110,
    authorName: 'Prof. Ramesh Kumar',
  },
]

export const TEACHER_ENGAGEMENT_ANALYTICS = {
  averageResponseTimeHours: '2.4 hrs',
  facultyVerificationRate: '92.6%',
  activeStudentCount: 254,
  totalResolvedDoubts: 48,
  satisfactionScore: '4.85 / 5.0',
  weeklyVolume: [
    { day: 'Mon', count: 12 },
    { day: 'Tue', count: 18 },
    { day: 'Wed', count: 15 },
    { day: 'Thu', count: 22 },
    { day: 'Fri', count: 16 },
    { day: 'Sat', count: 8 },
    { day: 'Sun', count: 5 },
  ],
  subjectBreakdown: [
    { code: 'CS301', name: 'Operating Systems', questionsCount: 24, verifiedCount: 14, activeStudents: 88, color: '#f7c5d0' },
    { code: 'CS302', name: 'Database Management Systems', questionsCount: 18, verifiedCount: 9, activeStudents: 54, color: '#fde98e' },
    { code: 'CS201', name: 'Data Structures', questionsCount: 12, verifiedCount: 7, activeStudents: 62, color: '#b8d8b0' },
    { code: 'CS202', name: 'Algorithms', questionsCount: 10, verifiedCount: 5, activeStudents: 50, color: '#a8cce4' },
  ],
  frequentConcepts: [
    { name: 'Virtual Memory & Page Faults', subject: 'CS301', doubts: 8, avgResolution: '1.8 hrs' },
    { name: 'B+ Tree Indexing & Disk I/O', subject: 'CS302', doubts: 6, avgResolution: '2.2 hrs' },
    { name: 'Dijkstra Priority Queue Optimization', subject: 'CS202', doubts: 5, avgResolution: '3.1 hrs' },
    { name: 'Deadlock Detection in Kernel', subject: 'CS301', doubts: 4, avgResolution: '2.0 hrs' },
    { name: 'ACID Transactions & 2PL', subject: 'CS302', doubts: 4, avgResolution: '2.6 hrs' },
  ],
  topStudentContributors: [
    { name: 'Arjun Thakkar', section: 'CSE-3A', answersProvided: 14, upvotesEarned: 58, verifiedCount: 4 },
    { name: 'Kavya Nair', section: 'CSE-3A', answersProvided: 11, upvotesEarned: 42, verifiedCount: 3 },
    { name: 'Rohan Deshmukh', section: 'CSE-3B', answersProvided: 9, upvotesEarned: 35, verifiedCount: 2 },
    { name: 'Priya Sharma', section: 'CSE-2A', answersProvided: 7, upvotesEarned: 28, verifiedCount: 2 },
  ],
}

const RESOURCES_STORAGE_KEY = 'unstuck_academic_resources'

/**
 * Load academic resources from localStorage or initialize with demo items
 */
export function getStoredTeacherResources() {
  try {
    const raw = localStorage.getItem(RESOURCES_STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed
      }
    }
  } catch (e) {
    console.warn('Error reading stored teacher resources:', e)
  }
  try {
    localStorage.setItem(RESOURCES_STORAGE_KEY, JSON.stringify(INITIAL_TEACHER_RESOURCES))
  } catch {}
  return INITIAL_TEACHER_RESOURCES
}

/**
 * Persist academic resources
 */
export function persistTeacherResources(resources) {
  try {
    localStorage.setItem(RESOURCES_STORAGE_KEY, JSON.stringify(resources))
  } catch (e) {
    console.warn('Error persisting teacher resources:', e)
  }
}
