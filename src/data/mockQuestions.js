/**
 * mockQuestions.js — Initial academic questions and LocalStorage persistence store for Stage 4
 *
 * Covers enrolled subjects:
 * - CS201: Data Structures
 * - CS202: Design & Analysis of Algorithms
 * - CS301: Operating Systems
 * - CS302: Database Management Systems
 * - CS401: Computer Networks
 *
 * Mix of:
 * - Unanswered questions
 * - Questions with peer answers
 * - Questions with faculty-verified answers
 * - Normal and Urgent priorities
 */

export const INITIAL_QUESTIONS = [
  {
    id: 'q-101',
    title: 'How does virtual memory paging handle page faults at the OS kernel level?',
    description: 'I understand how virtual addresses map to page frames via the Page Table Entry (PTE). However, when the present bit is 0, what exact sequence of hardware traps and OS kernel ISR (Interrupt Service Routine) steps take place? How does the kernel know which disk block to read the frame from without corrupting process state?',
    subjectCode: 'CS301',
    subjectName: 'Operating Systems',
    topic: 'Virtual Memory & Page Faults',
    tags: ['virtual-memory', 'kernel-trap', 'paging', 'isr'],
    priority: 'urgent',
    author: {
      name: 'Arjun Thakkar',
      email: 'arjun.demo@university.edu',
      role: 'student',
      avatarKey: 'avatar-blue',
    },
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(), // 2 hours ago
    upvotes: 14,
    upvotedBy: ['kavya.n@university.edu', 'rohit.s@university.edu', 'aditi.m@university.edu'],
    isSolved: true,
    hasFacultyVerified: true,
    attachments: [
      { name: 'page_table_flow.png', size: '240 KB', type: 'image' }
    ],
    answers: [
      {
        id: 'ans-101-1',
        author: {
          name: 'Prof. Ramesh Kumar',
          email: 'ramesh.kumar@faculty.ac.in',
          role: 'teacher',
          title: 'Department of Computer Science',
        },
        content: 'When a page fault occurs:\n1. The CPU generates a hardware trap (#PF, Exception 14 on x86).\n2. The CR2 register captures the linear faulting address.\n3. The kernel pushes registers to save the interrupted process context.\n4. The Page Fault Handler inspects the process VM area (vm_area_struct in Linux) to verify the address is valid.\n5. If invalid: SIGSEGV (Segmentation Fault). If valid: kernel locates disk swap space / file backing via swap PTE.\n6. An available physical page frame is allocated (evicting another page via clock/LRU algorithm if RAM is full).\n7. A DMA request reads page data from disk into the frame.\n8. The page table entry is updated (Present bit set to 1) and TLB entry is flushed/invalidated.\n9. Context is restored and the faulting CPU instruction is re-executed seamlessly.',
        createdAt: new Date(Date.now() - 1000 * 60 * 45).toISOString(),
        upvotes: 21,
        upvotedBy: ['arjun.demo@university.edu', 'kavya.n@university.edu'],
        isFacultyVerified: true,
        verifiedBy: 'Prof. Ramesh Kumar (Faculty of OS)',
        verifiedAt: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
      },
      {
        id: 'ans-101-2',
        author: {
          name: 'Kavya Nair',
          email: 'kavya.n@university.edu',
          role: 'student',
          avatarKey: 'avatar-coral',
        },
        content: 'To add to the professor\'s point: remember that during step 7 (disk I/O), the kernel sets the current process state from TASK_RUNNING to TASK_UNINTERRUPTIBLE (Blocked) and schedules another process on the CPU so execution time is not wasted waiting for disk latency.',
        createdAt: new Date(Date.now() - 1000 * 60 * 35).toISOString(),
        upvotes: 8,
        upvotedBy: ['arjun.demo@university.edu'],
        isFacultyVerified: false,
      }
    ]
  },
  {
    id: 'q-102',
    title: 'Why is B+ Tree preferred over traditional B-Tree in disk-based DBMS index structures?',
    description: 'In Database Management Systems, why do engines like InnoDB and PostgreSQL use B+ Trees rather than standard B-Trees for primary clustered indices? Does keeping data pointers exclusively in leaf nodes really yield significant I/O performance gains for range queries?',
    subjectCode: 'CS302',
    subjectName: 'Database Management Systems',
    topic: 'Indexing & B+ Trees',
    tags: ['b-plus-tree', 'indexing', 'innodb', 'io-optimization'],
    priority: 'normal',
    author: {
      name: 'Rohan Deshmukh',
      email: 'rohan.d@university.edu',
      role: 'student',
      avatarKey: 'avatar-lime',
    },
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString(), // 5 hours ago
    upvotes: 11,
    upvotedBy: ['arjun.demo@university.edu', 'sneha.p@university.edu'],
    isSolved: true,
    hasFacultyVerified: true,
    attachments: [],
    answers: [
      {
        id: 'ans-102-1',
        author: {
          name: 'Sneha Patel',
          email: 'sneha.p@university.edu',
          role: 'student',
          avatarKey: 'avatar-dark',
        },
        content: 'Two critical reasons:\n1. Higher Fan-out: Internal nodes only store keys and page pointers (no record data pointers). Therefore, a single 16KB disk page can hold significantly more keys, keeping the tree depth to 3 or 4 even for millions of rows. Fewer levels mean fewer disk I/O lookups.\n2. Linked Leaf Nodes: All leaf nodes are linked in a bidirectional doubly-linked list. For range queries (e.g., `WHERE salary BETWEEN 50k AND 90k`), the database traverses once to the starting leaf and then simply follows the linked pointer horizontally without re-traversing parent nodes!',
        createdAt: new Date(Date.now() - 1000 * 60 * 180).toISOString(),
        upvotes: 16,
        upvotedBy: ['arjun.demo@university.edu', 'rohan.d@university.edu'],
        isFacultyVerified: true,
        verifiedBy: 'Prof. Sanjay Patel (Faculty of DBMS)',
        verifiedAt: new Date(Date.now() - 1000 * 60 * 120).toISOString(),
      }
    ]
  },
  {
    id: 'q-103',
    title: 'Dynamic Programming formulation for Longest Common Subsequence vs Substring edge cases',
    description: 'I am practicing DP for the upcoming midterms. When constructing the tabular 2D DP matrix for LCS, how do we distinguish between non-contiguous subsequence and strictly contiguous substring recurrence? What happens when characters match versus when they mismatch?',
    subjectCode: 'CS202',
    subjectName: 'Design & Analysis of Algorithms',
    topic: 'Dynamic Programming & Strings',
    tags: ['dynamic-programming', 'lcs', 'strings', 'recurrence'],
    priority: 'normal',
    author: {
      name: 'Aditi Mathur',
      email: 'aditi.m@university.edu',
      role: 'student',
      avatarKey: 'avatar-coral',
    },
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 9).toISOString(), // 9 hours ago
    upvotes: 7,
    upvotedBy: ['kavya.n@university.edu'],
    isSolved: false,
    hasFacultyVerified: false,
    attachments: [],
    answers: [
      {
        id: 'ans-103-1',
        author: {
          name: 'Arjun Thakkar',
          email: 'arjun.demo@university.edu',
          role: 'student',
          avatarKey: 'avatar-blue',
        },
        content: 'Here is the fundamental difference:\n\nFor Subsequence:\n- If A[i-1] == B[j-1]: `dp[i][j] = 1 + dp[i-1][j-1]`\n- If mismatch: `dp[i][j] = max(dp[i-1][j], dp[i][j-1])` because you can skip either character.\n\nFor Substring (Contiguous):\n- If A[i-1] == B[j-1]: `dp[i][j] = 1 + dp[i-1][j-1]`\n- If mismatch: `dp[i][j] = 0`! Because continuity is broken, the current substring length resets to 0. You track the maximum value seen anywhere in the matrix.',
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 6).toISOString(),
        upvotes: 9,
        upvotedBy: ['aditi.m@university.edu'],
        isFacultyVerified: false,
      }
    ]
  },
  {
    id: 'q-104',
    title: 'Deadlock avoidance in Banker\'s Algorithm: Can safe state become unsafe if allocation is granted?',
    description: 'In the resource allocation graph and Banker\'s algorithm, what exact calculation verifies that Request <= Need AND Request <= Available? If both conditions pass, why must the kernel test-allocate resources in a temporary state array before committing the allocation?',
    subjectCode: 'CS301',
    subjectName: 'Operating Systems',
    topic: 'Deadlock Avoidance & Banker Algorithm',
    tags: ['deadlock', 'banker-algorithm', 'safe-state', 'matrix'],
    priority: 'urgent',
    author: {
      name: 'Devansh Verma',
      email: 'devansh.v@university.edu',
      role: 'student',
      avatarKey: 'avatar-dark',
    },
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 18).toISOString(), // 18 hours ago
    upvotes: 18,
    upvotedBy: ['arjun.demo@university.edu', 'rohit.s@university.edu'],
    isSolved: false,
    hasFacultyVerified: false,
    attachments: [],
    answers: [] // Unanswered question!
  },
  {
    id: 'q-105',
    title: 'How does TCP Slow Start differentiate between packet loss due to buffer overflow vs wireless noise?',
    description: 'TCP Reno and Tahoe treat packet timeout or triple duplicate ACKs as congestion indicators, halving cwnd (congestion window) and entering congestion avoidance. On wireless lossy links, packets are often dropped due to RF interference rather than router congestion. How do modern algorithms like TCP BBR or Vegas handle this distinction?',
    subjectCode: 'CS401',
    subjectName: 'Computer Networks',
    topic: 'Congestion Control & Transport Layer',
    tags: ['tcp', 'congestion-control', 'bbr', 'reno', 'wireless'],
    priority: 'normal',
    author: {
      name: 'Kavya Nair',
      email: 'kavya.n@university.edu',
      role: 'student',
      avatarKey: 'avatar-coral',
    },
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(), // 1 day ago
    upvotes: 15,
    upvotedBy: ['arjun.demo@university.edu', 'aditi.m@university.edu'],
    isSolved: false,
    hasFacultyVerified: false,
    attachments: [],
    answers: [] // Unanswered question!
  },
  {
    id: 'q-106',
    title: 'Red-Black Tree insertion case 3 (Uncle is Black and Node is Right Child of Left Child)',
    description: 'During Red-Black tree insertion, when the uncle node is black and the newly inserted z is a right child (LR case): why do we first perform a Left Rotation around parent before performing a Right Rotation around grandparent and recoloring? Can someone explain the balance invariant?',
    subjectCode: 'CS201',
    subjectName: 'Data Structures',
    topic: 'Self-Balancing Binary Search Trees',
    tags: ['red-black-tree', 'rotations', 'trees', 'balancing'],
    priority: 'normal',
    author: {
      name: 'Tarun Saxena',
      email: 'tarun.s@university.edu',
      role: 'student',
      avatarKey: 'avatar-lime',
    },
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 30).toISOString(), // 1.2 days ago
    upvotes: 13,
    upvotedBy: ['arjun.demo@university.edu'],
    isSolved: true,
    hasFacultyVerified: true,
    attachments: [],
    answers: [
      {
        id: 'ans-106-1',
        author: {
          name: 'Prof. Meera Nair',
          email: 'meera.nair@faculty.ac.in',
          role: 'teacher',
          title: 'Department of Computer Science',
        },
        content: 'The LR case forms a "zigzag" shape. In a Red-Black tree, a single rotation around the grandparent cannot simultaneously fix the black-height invariant and maintain the BST ordering if the violation is in a zigzag shape.\n\nBy executing a Left Rotation around parent P, the violation transforms from LR (zigzag) into LL (straight line). Once it is LL, a single Right Rotation on grandparent G with recoloring (P becomes Black, G becomes Red) preserves the black height on all paths while maintaining valid BST ordering.',
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 26).toISOString(),
        upvotes: 19,
        upvotedBy: ['tarun.s@university.edu', 'arjun.demo@university.edu'],
        isFacultyVerified: true,
        verifiedBy: 'Prof. Meera Nair (Faculty of Data Structures)',
        verifiedAt: new Date(Date.now() - 1000 * 60 * 60 * 25).toISOString(),
      }
    ]
  }
]

export const TRENDING_TOPICS = [
  { topic: 'Virtual Memory & Page Faults', subject: 'Operating Systems', count: 18 },
  { topic: 'B+ Tree Index Fan-out', subject: 'DBMS', count: 14 },
  { topic: 'Dynamic Programming Recurrence', subject: 'Algorithms', count: 12 },
  { topic: 'TCP Sliding Window Protocols', subject: 'Computer Networks', count: 9 },
  { topic: 'Red-Black Tree Rotations', subject: 'Data Structures', count: 8 },
]

export const COMMUNITY_GUIDELINES = [
  'Cite course lecture references or textbook chapters where applicable.',
  'Do not post exam questions during active examination hours.',
  'Format pseudocode and code snippets using clean monospace blocks.',
  'Faculty verified answers represent authoritative course guidance.',
  'Upvote solutions that explain the underlying concepts clearly.',
]

const QUEUE_STORAGE_KEY = 'unstuck_question_queue'
const SAVED_STORAGE_KEY = 'unstuck_saved_question_ids'
const USER_VOTES_KEY = 'unstuck_user_votes'

/**
 * Load all questions from LocalStorage or initialize with default academic demo questions
 */
export function getStoredQuestions() {
  try {
    const raw = localStorage.getItem(QUEUE_STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed
      }
    }
  } catch (err) {
    console.warn('Error reading stored question queue:', err)
  }
  // Initialize with default mock questions
  try {
    localStorage.setItem(QUEUE_STORAGE_KEY, JSON.stringify(INITIAL_QUESTIONS))
  } catch {}
  return INITIAL_QUESTIONS
}

/**
 * Persist questions to LocalStorage
 */
export function persistQuestions(questions) {
  try {
    localStorage.setItem(QUEUE_STORAGE_KEY, JSON.stringify(questions))
  } catch (err) {
    console.warn('Error persisting question queue:', err)
  }
}

/**
 * Load saved question IDs for the current student
 */
export function getSavedQuestionIds() {
  try {
    const raw = localStorage.getItem(SAVED_STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed)) return parsed
    }
  } catch {}
  return ['q-101', 'q-102'] // Initial demo saved
}

/**
 * Toggle a saved question ID
 */
export function toggleSavedQuestionId(questionId) {
  const current = getSavedQuestionIds()
  const exists = current.includes(questionId)
  const updated = exists ? current.filter(id => id !== questionId) : [...current, questionId]
  try {
    localStorage.setItem(SAVED_STORAGE_KEY, JSON.stringify(updated))
  } catch {}
  return updated
}

/**
 * Load user vote records: { [itemId]: boolean }
 */
export function getUserVotes(userEmail) {
  try {
    const raw = localStorage.getItem(`${USER_VOTES_KEY}_${userEmail}`)
    if (raw) {
      return JSON.parse(raw)
    }
  } catch {}
  // Initial demo default: user has upvoted q-101 and ans-101-1
  return { 'q-101': true, 'ans-101-1': true }
}

/**
 * Save user vote records
 */
export function persistUserVotes(userEmail, votesMap) {
  try {
    localStorage.setItem(`${USER_VOTES_KEY}_${userEmail}`, JSON.stringify(votesMap))
  } catch {}
}
