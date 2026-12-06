/**
 * subjectList.js — Master catalog of university courses for subject selection
 * Shared across Student Onboarding and Teacher Onboarding / Course Management.
 */

export const COURSE_CATALOG = [
  // Computer Science & IT
  { code: 'CS201', name: 'Data Structures', department: 'Computer Science', semester: 'Semester 3', programme: 'B.Tech (Bachelor of Technology)', credits: 4, faculty: 'Prof. Meera Nair' },
  { code: 'CS202', name: 'Design & Analysis of Algorithms', department: 'Computer Science', semester: 'Semester 4', programme: 'B.Tech (Bachelor of Technology)', credits: 4, faculty: 'Prof. Priya Rajan' },
  { code: 'CS301', name: 'Operating Systems', department: 'Computer Science', semester: 'Semester 5', programme: 'B.Tech (Bachelor of Technology)', credits: 4, faculty: 'Prof. Ramesh Kumar' },
  { code: 'CS302', name: 'Database Management Systems', department: 'Computer Science', semester: 'Semester 5', programme: 'B.Tech (Bachelor of Technology)', credits: 4, faculty: 'Prof. Sanjay Patel' },
  { code: 'CS303', name: 'Computer System Architecture', department: 'Computer Science', semester: 'Semester 5', programme: 'B.Tech (Bachelor of Technology)', credits: 3, faculty: 'Prof. David Chen' },
  { code: 'CS401', name: 'Computer Networks', department: 'Computer Science', semester: 'Semester 6', programme: 'B.Tech (Bachelor of Technology)', credits: 4, faculty: 'Prof. Anjali Singh' },
  { code: 'CS402', name: 'Software Engineering', department: 'Computer Science', semester: 'Semester 6', programme: 'BCA (Bachelor of Computer Applications)', credits: 3, faculty: 'Prof. Vikram Malhotra' },
  { code: 'CS501', name: 'Artificial Intelligence & Machine Learning', department: 'Computer Science', semester: 'Semester 7', programme: 'B.Tech (Bachelor of Technology)', credits: 4, faculty: 'Dr. Sunita Rao' },
  { code: 'CS502', name: 'Theory of Computation', department: 'Computer Science', semester: 'Semester 5', programme: 'B.Tech (Bachelor of Technology)', credits: 3, faculty: 'Prof. K. Venkatesh' },
  { code: 'CS601', name: 'Cloud Computing & Distributed Systems', department: 'Computer Science', semester: 'Semester 7', programme: 'M.Tech (Master of Technology)', credits: 3, faculty: 'Dr. Rohan Joshi' },
  { code: 'CS602', name: 'Cybersecurity & Cryptography', department: 'Computer Science', semester: 'Semester 8', programme: 'M.Tech (Master of Technology)', credits: 3, faculty: 'Prof. Tarun Sen' },
  { code: 'CS603', name: 'Web Development & Full-Stack Architectures', department: 'Computer Science', semester: 'Semester 4', programme: 'BCA (Bachelor of Computer Applications)', credits: 3, faculty: 'Prof. Alok Verma' },

  // Mathematics & Basic Sciences
  { code: 'MA101', name: 'Calculus & Linear Algebra', department: 'Mathematics', semester: 'Semester 1', programme: 'B.Tech (Bachelor of Technology)', credits: 4, faculty: 'Prof. Vandana Iyer' },
  { code: 'MA201', name: 'Discrete Mathematics & Graph Theory', department: 'Mathematics', semester: 'Semester 3', programme: 'B.Tech (Bachelor of Technology)', credits: 4, faculty: 'Dr. H. Sharma' },
  { code: 'MA301', name: 'Probability, Statistics & Stochastic Processes', department: 'Mathematics', semester: 'Semester 4', programme: 'B.Sc (Bachelor of Science)', credits: 4, faculty: 'Dr. R. Kulkarni' },
  { code: 'PH101', name: 'Engineering Physics & Electromagnetics', department: 'Physics', semester: 'Semester 1', programme: 'B.E. (Bachelor of Engineering)', credits: 3, faculty: 'Prof. S. Banerjee' },

  // Electronics & Hardware
  { code: 'EC201', name: 'Digital Logic & Circuit Design', department: 'Electronics', semester: 'Semester 3', programme: 'B.E. (Bachelor of Engineering)', credits: 4, faculty: 'Prof. Rajesh Menon' },
  { code: 'EC301', name: 'Signals and Systems', department: 'Electronics', semester: 'Semester 4', programme: 'B.Tech (Bachelor of Technology)', credits: 4, faculty: 'Prof. M. Swaminathan' },
  { code: 'EC401', name: 'Microprocessors & Microcontrollers', department: 'Electronics', semester: 'Semester 5', programme: 'B.Tech (Bachelor of Technology)', credits: 4, faculty: 'Dr. Geeta Nair' },

  // Management & Interdisciplinary
  { code: 'BA101', name: 'Principles of Management', department: 'Management', semester: 'Semester 1', programme: 'BBA (Bachelor of Business Administration)', credits: 2, faculty: 'Prof. Neha Gupta' },
  { code: 'BA201', name: 'Organizational Behaviour', department: 'Management', semester: 'Semester 2', programme: 'BBA (Bachelor of Business Administration)', credits: 2, faculty: 'Prof. Amit Saxena' },
  { code: 'BA301', name: 'Entrepreneurship & Innovation', department: 'Management', semester: 'Semester 3', programme: 'MBA (Master of Business Administration)', credits: 2, faculty: 'Prof. Shalini Roy' },
  { code: 'HS101', name: 'Technical Communication & Professional Ethics', department: 'Humanities', semester: 'Semester 2', programme: 'B.Tech (Bachelor of Technology)', credits: 2, faculty: 'Dr. P. Sen' },
]

export const PROGRAMMES = [
  'B.Tech (Bachelor of Technology)',
  'B.E. (Bachelor of Engineering)',
  'BCA (Bachelor of Computer Applications)',
  'B.Sc (Bachelor of Science)',
  'BBA (Bachelor of Business Administration)',
  'M.Tech (Master of Technology)',
  'MCA (Master of Computer Applications)',
  'MBA (Master of Business Administration)',
  'M.Sc (Master of Science)',
  'Ph.D / Research Scholar',
]

export const DEPARTMENTS = [
  'Computer Science & Engineering',
  'Information Technology',
  'Artificial Intelligence & Data Science',
  'Electronics & Communication Engineering',
  'Electrical & Electronics Engineering',
  'Mechanical Engineering',
  'Civil Engineering',
  'Chemical Engineering',
  'Business Administration & Management',
  'Mathematics & Computing',
]

export const TEACHER_DESIGNATIONS = [
  'Professor',
  'Associate Professor',
  'Assistant Professor',
  'Senior Lecturer',
  'Lecturer / Teaching Fellow',
  'Visiting Faculty',
  'Head of Department',
]

export const YEARS = [
  '1st Year',
  '2nd Year',
  '3rd Year',
  '4th Year',
  '5th Year (Dual Degree)',
]

export const SEMESTERS = [
  'Semester 1',
  'Semester 2',
  'Semester 3',
  'Semester 4',
  'Semester 5',
  'Semester 6',
  'Semester 7',
  'Semester 8',
]
