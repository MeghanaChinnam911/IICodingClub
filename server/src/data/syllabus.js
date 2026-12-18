import { MODULES } from './problems.js';

export const SYLLABUS_MODULES = [
  {
    module: 1,
    code: 'TOPIC-1',
    name: MODULES[0].name,
    coreTopic: 'Control Flow, Digit Extraction & 2D Matrix Traversal',
    sectionHeading: 'Core Concepts — Loops, Digit Logic & 2D Arrays',
    about:
      'Builds your core problem-solving foundation using loops, conditional branching, arithmetic digit manipulation, and 2D grid traversal without extra helper libraries.',
    keyPoints: [
      {
        title: 'Control Flow & Modulo Conditionals',
        detail:
          'Check combined conditions before individual ones (e.g., divisibility by 15 before 3 or 5) and use clean loop invariants to avoid off-by-one boundary errors.',
      },
      {
        title: 'Digit Extraction (% 10 and / 10)',
        detail:
          'Peel digits right-to-left using digit = n % 10 and shrink the number with n = floor(n / 10) to reverse numbers, sum digits, or verify palindromes without converting to strings.',
      },
      {
        title: '32-Bit Integer Overflow Guards',
        detail:
          'Before computing rev = rev * 10 + digit, verify rev <= (INT_MAX - digit) / 10 so signed 32-bit integers never overflow.',
      },
      {
        title: '2D Array Indexing & Row/Column Traversal',
        detail:
          'Access grid[row][col] across R rows and C columns; use outer loops for row-wise sums (wealth) and inner loops to aggregate or compare cells.',
      },
      {
        title: 'Four-Boundary Spiral Traversal',
        detail:
          'Maintain top, bottom, left, and right bounds; walk each edge in order and shrink the corresponding bound while checking top <= bottom and left <= right.',
      },
      {
        title: 'In-Place Matrix Transpose & Markers',
        detail:
          'Rotate an N×N matrix 90° clockwise by transposing across the main diagonal (swap [r][c] with [c][r]) and reversing each row; reuse row 0 and col 0 as O(1)-space zero markers.',
      },
    ],
  },
  {
    module: 2,
    code: 'TOPIC-2',
    name: MODULES[1].name,
    coreTopic: 'In-Place Array Partitioning, Kadane’s Algorithm & String Scans',
    sectionHeading: 'Core Concepts — Arrays & String Patterns',
    about:
      "Covers linear-time array transformations and string comparisons in O(1) extra space, focusing on pointer partitioning, running subarray sums, and character-by-character checks.",
    keyPoints: [
      {
        title: 'Slow & Fast Write Pointer',
        detail:
          'Keep a write index for kept elements and a read index scanning forward to remove duplicates or shift zeroes in a single O(n) pass.',
      },
      {
        title: 'Dutch National Flag (3-Way Partition)',
        detail:
          'Maintain low, mid, and high pointers to partition 0s, 1s, and 2s in one pass; only increment mid when swapping with low (not high, since swapped-in elements from high are unseen).',
      },
      {
        title: "Kadane's Algorithm & Boyer–Moore Voting",
        detail:
          'Reset running subarray sum whenever extending the previous prefix drops below starting fresh at nums[i]; cancel non-majority pairs using a candidate + vote counter in O(1) space.',
      },
      {
        title: 'Triple Reversal & Prefix/Suffix Products',
        detail:
          'Rotate arrays right by k in O(1) space by reversing [0..n-1], [0..k-1], and [k..n-1]; compute products excluding self via left-prefix and right-suffix passes without division.',
      },
      {
        title: 'Two-End & Vertical String Scans',
        detail:
          'Skip non-alphanumeric characters from both ends for palindrome checks and scan character columns across string arrays for longest common prefix.',
      },
    ],
  },
  {
    module: 3,
    code: 'TOPIC-3',
    name: MODULES[2].name,
    coreTopic: 'Binary Exponentiation, Sieve of Eratosthenes & Base Arithmetic',
    sectionHeading: 'Core Concepts — Number Theory & Math Shortcuts',
    about:
      'Focuses on fast mathematical techniques that turn brute-force O(n) or O(n√n) computations into logarithmic or near-linear solutions.',
    keyPoints: [
      {
        title: 'Binary Exponentiation (O(log n))',
        detail:
          'Square the base x *= x and halve the exponent n >>= 1 each iteration, multiplying into the answer whenever the current bit of n is 1; convert negative exponents to 1/x using 64-bit long.',
      },
      {
        title: 'Sieve of Eratosthenes (O(n log log n))',
        detail:
          'Maintain a boolean prime array up to n and cross off multiples starting at p * p for every prime p <= sqrt(n).',
      },
      {
        title: 'Bitwise Power Checks & Factor Stripping',
        detail:
          'Check powers of two in O(1) with n > 0 && (n & (n - 1)) == 0; repeatedly divide out 2, 3, and 5 to test ugly numbers.',
      },
      {
        title: 'Factorial Trailing Zeroes via Factors of 5',
        detail:
          'Trailing zeroes come from (2 × 5) pairs; since 2s always outnumber 5s, sum n/5 + n/25 + n/125 + ... in O(log₅ n) time.',
      },
      {
        title: 'Base Conversions & Digit-Sum Cycles',
        detail:
          'Build base-7 and bijective base-26 (Excel columns) via modulo/division loops, and detect repeating squared-digit cycles using fast/slow pointers.',
      },
    ],
  },
  {
    module: 4,
    code: 'TOPIC-4',
    name: MODULES[3].name,
    coreTopic: 'Hash Maps, Frequency Tables & Prefix-Hash Lookups',
    sectionHeading: 'Core Concepts — Hashing & Lookup Tables',
    about:
      'Uses hash maps and hash sets for O(1) average-time membership checks, frequency counting, canonical grouping, and subarray sum queries.',
    keyPoints: [
      {
        title: 'Complement Lookup (Two Sum)',
        detail:
          'Store value -> index in a map and check if (target - nums[i]) is already present before inserting nums[i], avoiding O(n²) nested loops.',
      },
      {
        title: 'Frequency Arrays & Maps',
        detail:
          'Use a 26-slot array for lowercase ASCII strings (anagrams, ransom note, first unique character) or a hash map for general integer counts.',
      },
      {
        title: 'Canonical Keys & Bucket Sort',
        detail:
          'Group anagrams by their 26-letter frequency signature; find Top K Frequent elements in O(n) by placing numbers into buckets indexed by frequency.',
      },
      {
        title: 'Sequence Start Detection',
        detail:
          'Put numbers in a HashSet and only count upward from x when (x - 1) is absent, keeping Longest Consecutive Sequence O(n) total.',
      },
      {
        title: 'Prefix Sum + Hash Map',
        detail:
          'Store prefixSum -> count (seeded with {0: 1}) and add map[prefix - k] at each index to count subarrays summing to k even when negatives exist.',
      },
    ],
  },
  {
    module: 5,
    code: 'TOPIC-5',
    name: MODULES[4].name,
    coreTopic: 'Sorting Transforms, Classical Binary Search & Rotated Arrays',
    sectionHeading: 'Core Concepts — Sorting & Binary Search',
    about:
      'Covers O(n log n) sorting foundations and halving sorted or monotonic search spaces in O(log n) time across 1D arrays, value ranges, 2D matrices, and rotated arrays.',
    keyPoints: [
      {
        title: 'Classical Binary Search (O(log n))',
        detail:
          'Maintain [left, right] with mid = left + (right - left) / 2 to avoid overflow; shrink to [mid + 1, right] or [left, mid - 1] based on target comparison (O(1) space).',
      },
      {
        title: 'Lower & Upper Bound Searches',
        detail:
          'When nums[mid] == target, record ans = mid and keep searching left (right = mid - 1) for the first position or right (left = mid + 1) for the last position.',
      },
      {
        title: 'Value-Range & Flattened 2D Search',
        detail:
          'Binary search monotonic numeric domains like Sqrt(x) (check mid <= x / mid) and map 1D mid into matrix[mid / C][mid % C] for row-sorted 2D matrices.',
      },
      {
        title: 'Rotated Sorted Array Invariant',
        detail:
          'At any mid, either [left..mid] or [mid..right] is strictly sorted; check whether target lies inside the sorted half to discard the other half in O(log n) time.',
      },
      {
        title: 'Sorting Complexity Reference',
        detail:
          'Insertion/Bubble/Selection Sort run in O(n²) worst time (O(1) space); Merge Sort guarantees O(n log n) time (O(n) space); Quick Sort averages O(n log n) time (O(log n) stack, O(n²) worst).',
      },
    ],
  },
  {
    module: 6,
    code: 'TOPIC-6',
    name: MODULES[5].name,
    coreTopic: 'Converging Pointers, Sliding Windows & Prefix Balance',
    sectionHeading: 'Core Concepts — Two Pointers, Windows & Prefix Sums',
    about:
      'Uses coordinated array indices and running totals to solve subarray, substring, and sorted-pair problems in O(n) linear time.',
    keyPoints: [
      {
        title: 'Converging Two Pointers',
        detail:
          'Move left and right inward on sorted arrays (Two Sum II) or greedy walls (Container With Most Water), eliminating one boundary per step in O(n) time and O(1) space.',
      },
      {
        title: 'Reverse Tail Merge',
        detail:
          'Merge two sorted arrays into nums1 backward from index m + n - 1 so unread elements in nums1 are never overwritten.',
      },
      {
        title: 'Fixed-Size Sliding Window',
        detail:
          'Slide a window of length k by adding nums[i] and subtracting nums[i - k] in O(1) per step.',
      },
      {
        title: 'Variable-Size Sliding Window',
        detail:
          'Expand right to satisfy the condition (or track last-seen indices for unique substrings) and advance left only until the window invariant holds again.',
      },
      {
        title: 'Prefix Balance & Running Minimum',
        detail:
          'Check leftSum == totalSum - leftSum - nums[i] for pivot indices and maintain running minPrice for single-pass max stock profit.',
      },
    ],
  },
  {
    module: 7,
    code: 'TOPIC-7',
    name: MODULES[6].name,
    coreTopic: 'Base Cases, Backtracking Trees & 1D/2D Dynamic Programming',
    sectionHeading: 'Core Concepts — Recursion, Backtracking & Intro DP',
    about:
      'Bridges recursive state breakdown with backtracking search trees and memoized/tabulated 1D and 2D Dynamic Programming.',
    keyPoints: [
      {
        title: 'Recursion Base Cases & Memoization',
        detail:
          'Define the smallest terminating input first and cache overlapping subproblem results to turn O(2ⁿ) recursion into O(n) time.',
      },
      {
        title: 'Backtracking (Choose → Explore → Unchoose)',
        detail:
          'Build subsets using a start index (O(n·2ⁿ)) and permutations using a used[] array (O(n·n!)), copying path[:] on leaf/node visits and popping after recursion returns.',
      },
      {
        title: '1D Dynamic Programming & Rolling Space',
        detail:
          'Express transitions like dp[i] = max(dp[i-1], dp[i-2] + nums[i]) (House Robber) and compress the table into two variables for O(n) time, O(1) space.',
      },
      {
        title: '2D Grid Path DP',
        detail:
          'Accumulate paths from top and left neighbors (dp[r][c] = dp[r-1][c] + dp[r][c-1]) in O(m·n) time and O(n) rolling-row space.',
      },
      {
        title: 'Immutable Prefix Precomputation',
        detail:
          'Precompute pref[i+1] = pref[i] + nums[i] once in O(n) so every range sum query [l, r] answers in O(1).',
      },
    ],
  },
  {
    module: 8,
    code: 'TOPIC-8',
    name: MODULES[7].name,
    coreTopic: 'Pointer Rewiring, Dummy Nodes & Fast/Slow Cycle Detection',
    sectionHeading: 'Core Concepts — Linked List Pointer Techniques',
    about:
      'Covers safe pointer manipulation on singly linked nodes using sentinel dummy heads, iterative reversal, and two-speed traversal.',
    keyPoints: [
      {
        title: 'Dummy Sentinel Head Node',
        detail:
          'Attach a temporary dummy node before head so merging sorted lists, adding numbers, or deleting the first node requires zero special-case head checks.',
      },
      {
        title: '3-Pointer Iterative Reversal',
        detail:
          'Store nextTemp = curr.next before setting curr.next = prev, then advance prev = curr and curr = nextTemp in O(n) time and O(1) space.',
      },
      {
        title: 'Slow & Fast Middle Finder',
        detail:
          'Advance slow by 1 step and fast by 2 steps while fast && fast.next; when fast finishes, slow sits at the middle node.',
      },
      {
        title: "Floyd's Cycle Detection & Entry",
        detail:
          'If slow == fast inside the loop, a cycle exists; reset one pointer to head and move both 1 step at a time to meet at the cycle entry node in O(1) space.',
      },
      {
        title: 'Fixed-Gap Two Pointers',
        detail:
          'Place fast n + 1 steps ahead of slow from dummy so slow stops directly before the Nth node from the end.',
      },
    ],
  },
  {
    module: 9,
    code: 'TOPIC-9',
    name: MODULES[8].name,
    coreTopic: 'LIFO Stacks, FIFO Queues & Monotonic Stack Patterns',
    sectionHeading: 'Core Concepts — Stacks, Queues & Monotonic Order',
    about:
      'Focuses on O(1) LIFO/FIFO operations, nested bracket/expression parsing, adapter designs, and monotonic stacks.',
    keyPoints: [
      {
        title: 'LIFO Bracket & Token Matching',
        detail:
          'Push opening brackets or nested string states onto a stack and verify the top matches whenever a closing symbol arrives, checking stack.empty() at the end.',
      },
      {
        title: 'Postfix Operand Evaluation (RPN)',
        detail:
          'Push numbers onto a stack; on each operator pop right operand b then left operand a, compute (a op b), and push the result back.',
      },
      {
        title: 'Monotonic Decreasing Stack',
        detail:
          'Store waiting indices in decreasing value order; whenever a larger/warmer element arrives, pop smaller indices and resolve their wait distance in O(n) amortized time.',
      },
      {
        title: 'Auxiliary Min Stack',
        detail:
          'Store (value, minSoFar) pairs on push so push, pop, top, and getMin() all execute in strict O(1) time.',
      },
      {
        title: 'Two-Stack Queue & Queue Rotation',
        detail:
          'Use inStack for push and lazily move items to outStack only when outStack is empty for amortized O(1) FIFO operations.',
      },
    ],
  },
  {
    module: 10,
    code: 'TOPIC-10',
    name: MODULES[9].name,
    coreTopic: 'Binary Tree DFS Traversals, Level-Order BFS & BST Properties',
    sectionHeading: 'Core Concepts — Binary Trees & BST Rules',
    about:
      'Introduces recursive depth-first traversals, queue-based breadth-first level scans, and Binary Search Tree range invariants.',
    keyPoints: [
      {
        title: 'DFS Traversals (Pre, In, Post-Order)',
        detail:
          'Visit every node in O(n) time and O(h) call-stack space (O(log n) balanced, O(n) skewed); inorder visits BST nodes in sorted ascending order.',
      },
      {
        title: 'Bottom-Up Height & Diameter',
        detail:
          'Return 1 + max(leftH, rightH) from each subtree while tracking max(leftH + rightH) across all nodes for tree diameter.',
      },
      {
        title: 'Simultaneous Subtree DFS',
        detail:
          'Compare two nodes together at each step to check Same Tree or Symmetric Tree (pairing left.left with right.right and left.right with right.left).',
      },
      {
        title: 'Level-Order BFS with Queue Snapshot',
        detail:
          'Capture levelSize = queue.size() before popping each layer so nodes are grouped strictly by depth (and the last node gives Right Side View) in O(n) time.',
      },
      {
        title: 'BST Global Range Bounds',
        detail:
          'Pass strict (low, high) ancestor bounds down recursion (left gets (low, val), right gets (val, high)) rather than checking only immediate children.',
      },
    ],
  },
];
