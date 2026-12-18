export const MODULES = [
  { id: 1, name: 'Basics, loops and 2D arrays', shortName: 'Basics & 2D Arrays' },
  { id: 2, name: 'Arrays and strings', shortName: 'Arrays & Strings' },
  { id: 3, name: 'Math', shortName: 'Math' },
  { id: 4, name: 'Hashing', shortName: 'Hashing' },
  { id: 5, name: 'Sorting and binary search', shortName: 'Sorting & Binary Search' },
  { id: 6, name: 'Two pointers, sliding window, prefix sum', shortName: 'Two Pointers & Window' },
  { id: 7, name: 'Recursion and intro DP', shortName: 'Recursion & Intro DP' },
  { id: 8, name: 'Linked list', shortName: 'Linked List' },
  { id: 9, name: 'Stack and queue', shortName: 'Stack & Queue' },
  { id: 10, name: 'Trees, basics', shortName: 'Trees, Basics' },
];

const toSlug = (title) =>
  title
    .toLowerCase()
    .replace(/[()']/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

const RAW_PROBLEMS = [
  // Basics, loops and 2D arrays (4 Core + 6 Homework)
  { lcNumber: 9, title: 'Palindrome Number', difficulty: 'Easy', module: 1, subtopic: 'Core Problems', subtopicOrder: 1, primaryAlgorithm: 'Digit Reversal & Math' },
  { lcNumber: 7, title: 'Reverse Integer', difficulty: 'Medium', module: 1, subtopic: 'Core Problems', subtopicOrder: 1, primaryAlgorithm: 'Modulo Extraction & Overflow Check' },
  { lcNumber: 1672, title: 'Richest Customer Wealth', difficulty: 'Easy', module: 1, subtopic: 'Core Problems', subtopicOrder: 1, primaryAlgorithm: '2D Matrix Row Sum' },
  { lcNumber: 54, title: 'Spiral Matrix', difficulty: 'Medium', module: 1, subtopic: 'Core Problems', subtopicOrder: 1, primaryAlgorithm: 'Boundary Layer Traversal' },
  { lcNumber: 2235, title: 'Add Two Integers', difficulty: 'Easy', module: 1, subtopic: 'Homework Problems', subtopicOrder: 2, primaryAlgorithm: 'Basic Arithmetic' },
  { lcNumber: 412, title: 'Fizz Buzz', difficulty: 'Easy', module: 1, subtopic: 'Homework Problems', subtopicOrder: 2, primaryAlgorithm: 'Modulo & Conditionals' },
  { lcNumber: 1431, title: 'Kids With the Greatest Number of Candies', difficulty: 'Easy', module: 1, subtopic: 'Homework Problems', subtopicOrder: 2, primaryAlgorithm: 'Array Max Comparison' },
  { lcNumber: 258, title: 'Add Digits', difficulty: 'Easy', module: 1, subtopic: 'Homework Problems', subtopicOrder: 2, primaryAlgorithm: 'Digital Root / Loop Reduction' },
  { lcNumber: 48, title: 'Rotate Image', difficulty: 'Medium', module: 1, subtopic: 'Homework Problems', subtopicOrder: 2, primaryAlgorithm: 'Transpose & Row Reverse' },
  { lcNumber: 73, title: 'Set Matrix Zeroes', difficulty: 'Medium', module: 1, subtopic: 'Homework Problems', subtopicOrder: 2, primaryAlgorithm: 'In-Place Matrix Markers' },

  // Arrays and strings (4 Core + 6 Homework)
  { lcNumber: 26, title: 'Remove Duplicates from Sorted Array', difficulty: 'Easy', module: 2, subtopic: 'Core Problems', subtopicOrder: 1, primaryAlgorithm: 'Two-Pointer In-Place Write' },
  { lcNumber: 75, title: 'Sort Colors', difficulty: 'Medium', module: 2, subtopic: 'Core Problems', subtopicOrder: 1, primaryAlgorithm: 'Dutch National Flag 3-Pointer' },
  { lcNumber: 169, title: 'Majority Element', difficulty: 'Easy', module: 2, subtopic: 'Core Problems', subtopicOrder: 1, primaryAlgorithm: 'Boyer-Moore Voting' },
  { lcNumber: 53, title: 'Maximum Subarray', difficulty: 'Medium', module: 2, subtopic: 'Core Problems', subtopicOrder: 1, primaryAlgorithm: "Kadane's Algorithm" },
  { lcNumber: 283, title: 'Move Zeroes', difficulty: 'Easy', module: 2, subtopic: 'Homework Problems', subtopicOrder: 2, primaryAlgorithm: 'In-Place Partition Swap' },
  { lcNumber: 66, title: 'Plus One', difficulty: 'Easy', module: 2, subtopic: 'Homework Problems', subtopicOrder: 2, primaryAlgorithm: 'Reverse Carry Propagation' },
  { lcNumber: 125, title: 'Valid Palindrome', difficulty: 'Easy', module: 2, subtopic: 'Homework Problems', subtopicOrder: 2, primaryAlgorithm: 'Alphanumeric Two Pointers' },
  { lcNumber: 14, title: 'Longest Common Prefix', difficulty: 'Easy', module: 2, subtopic: 'Homework Problems', subtopicOrder: 2, primaryAlgorithm: 'Vertical Prefix Scan' },
  { lcNumber: 238, title: 'Product of Array Except Self', difficulty: 'Medium', module: 2, subtopic: 'Homework Problems', subtopicOrder: 2, primaryAlgorithm: 'Prefix & Suffix Products' },
  { lcNumber: 189, title: 'Rotate Array', difficulty: 'Medium', module: 2, subtopic: 'Homework Problems', subtopicOrder: 2, primaryAlgorithm: 'Triple Reversal' },

  // Math (4 Core + 6 Homework)
  { lcNumber: 231, title: 'Power of Two', difficulty: 'Easy', module: 3, subtopic: 'Core Problems', subtopicOrder: 1, primaryAlgorithm: 'Bitwise Check / Division' },
  { lcNumber: 50, title: 'Pow(x, n)', difficulty: 'Medium', module: 3, subtopic: 'Core Problems', subtopicOrder: 1, primaryAlgorithm: 'Binary Exponentiation' },
  { lcNumber: 202, title: 'Happy Number', difficulty: 'Easy', module: 3, subtopic: 'Core Problems', subtopicOrder: 1, primaryAlgorithm: 'Cycle Detection / Digit Sum' },
  { lcNumber: 204, title: 'Count Primes', difficulty: 'Medium', module: 3, subtopic: 'Core Problems', subtopicOrder: 1, primaryAlgorithm: 'Sieve of Eratosthenes' },
  { lcNumber: 326, title: 'Power of Three', difficulty: 'Easy', module: 3, subtopic: 'Homework Problems', subtopicOrder: 2, primaryAlgorithm: 'Repeated Division / Divisibility' },
  { lcNumber: 263, title: 'Ugly Number', difficulty: 'Easy', module: 3, subtopic: 'Homework Problems', subtopicOrder: 2, primaryAlgorithm: 'Prime Factor Stripping (2, 3, 5)' },
  { lcNumber: 171, title: 'Excel Sheet Column Number', difficulty: 'Easy', module: 3, subtopic: 'Homework Problems', subtopicOrder: 2, primaryAlgorithm: 'Base-26 Positional Conversion' },
  { lcNumber: 504, title: 'Base 7', difficulty: 'Easy', module: 3, subtopic: 'Homework Problems', subtopicOrder: 2, primaryAlgorithm: 'Base Conversion Loop' },
  { lcNumber: 172, title: 'Factorial Trailing Zeroes', difficulty: 'Medium', module: 3, subtopic: 'Homework Problems', subtopicOrder: 2, primaryAlgorithm: 'Counting Factors of 5' },
  { lcNumber: 12, title: 'Integer to Roman', difficulty: 'Medium', module: 3, subtopic: 'Homework Problems', subtopicOrder: 2, primaryAlgorithm: 'Greedy Value-Symbol Table' },

  // Hashing (4 Core + 6 Homework)
  { lcNumber: 1, title: 'Two Sum', difficulty: 'Easy', module: 4, subtopic: 'Core Problems', subtopicOrder: 1, primaryAlgorithm: 'Complement Hash Map' },
  { lcNumber: 49, title: 'Group Anagrams', difficulty: 'Medium', module: 4, subtopic: 'Core Problems', subtopicOrder: 1, primaryAlgorithm: 'Canonical Key Hash Map' },
  { lcNumber: 387, title: 'First Unique Character in a String', difficulty: 'Easy', module: 4, subtopic: 'Core Problems', subtopicOrder: 1, primaryAlgorithm: 'Frequency Array Lookup' },
  { lcNumber: 347, title: 'Top K Frequent Elements', difficulty: 'Medium', module: 4, subtopic: 'Core Problems', subtopicOrder: 1, primaryAlgorithm: 'Frequency Map + Bucket Sort' },
  { lcNumber: 217, title: 'Contains Duplicate', difficulty: 'Easy', module: 4, subtopic: 'Homework Problems', subtopicOrder: 2, primaryAlgorithm: 'Hash Set Membership' },
  { lcNumber: 242, title: 'Valid Anagram', difficulty: 'Easy', module: 4, subtopic: 'Homework Problems', subtopicOrder: 2, primaryAlgorithm: 'Character Frequency Count' },
  { lcNumber: 136, title: 'Single Number', difficulty: 'Easy', module: 4, subtopic: 'Homework Problems', subtopicOrder: 2, primaryAlgorithm: 'Bitwise XOR / Set Lookup' },
  { lcNumber: 383, title: 'Ransom Note', difficulty: 'Easy', module: 4, subtopic: 'Homework Problems', subtopicOrder: 2, primaryAlgorithm: 'Character Frequency Map' },
  { lcNumber: 128, title: 'Longest Consecutive Sequence', difficulty: 'Medium', module: 4, subtopic: 'Homework Problems', subtopicOrder: 2, primaryAlgorithm: 'Hash Set Sequence Starts' },
  { lcNumber: 560, title: 'Subarray Sum Equals K', difficulty: 'Medium', module: 4, subtopic: 'Homework Problems', subtopicOrder: 2, primaryAlgorithm: 'Prefix Sum + Hash Map' },

  // Sorting and binary search (4 Core + 6 Homework)
  { lcNumber: 704, title: 'Binary Search', difficulty: 'Easy', module: 5, subtopic: 'Core Problems', subtopicOrder: 1, primaryAlgorithm: 'Classical Binary Search' },
  { lcNumber: 34, title: 'Find First and Last Position of Element in Sorted Array', difficulty: 'Medium', module: 5, subtopic: 'Core Problems', subtopicOrder: 1, primaryAlgorithm: 'Lower & Upper Bound Search' },
  { lcNumber: 69, title: 'Sqrt(x)', difficulty: 'Easy', module: 5, subtopic: 'Core Problems', subtopicOrder: 1, primaryAlgorithm: 'Value-Range Binary Search' },
  { lcNumber: 74, title: 'Search a 2D Matrix', difficulty: 'Medium', module: 5, subtopic: 'Core Problems', subtopicOrder: 1, primaryAlgorithm: 'Flattened 2D Binary Search' },
  { lcNumber: 35, title: 'Search Insert Position', difficulty: 'Easy', module: 5, subtopic: 'Homework Problems', subtopicOrder: 2, primaryAlgorithm: 'Lower Bound Binary Search' },
  { lcNumber: 977, title: 'Squares of a Sorted Array', difficulty: 'Easy', module: 5, subtopic: 'Homework Problems', subtopicOrder: 2, primaryAlgorithm: 'Two-Pointer Sorted Merge' },
  { lcNumber: 268, title: 'Missing Number', difficulty: 'Easy', module: 5, subtopic: 'Homework Problems', subtopicOrder: 2, primaryAlgorithm: 'Gauss Sum / Cyclic Index' },
  { lcNumber: 367, title: 'Valid Perfect Square', difficulty: 'Easy', module: 5, subtopic: 'Homework Problems', subtopicOrder: 2, primaryAlgorithm: 'Search Space Verification' },
  { lcNumber: 33, title: 'Search in Rotated Sorted Array', difficulty: 'Medium', module: 5, subtopic: 'Homework Problems', subtopicOrder: 2, primaryAlgorithm: 'Half-Sorted Invariant Search' },
  { lcNumber: 153, title: 'Find Minimum in Rotated Sorted Array', difficulty: 'Medium', module: 5, subtopic: 'Homework Problems', subtopicOrder: 2, primaryAlgorithm: 'Pivot Inflection Binary Search' },

  // Two pointers, sliding window, prefix sum (4 Core + 6 Homework)
  { lcNumber: 88, title: 'Merge Sorted Array', difficulty: 'Easy', module: 6, subtopic: 'Core Problems', subtopicOrder: 1, primaryAlgorithm: 'Reverse Two-Pointer Merge' },
  { lcNumber: 167, title: 'Two Sum II – Input Array Is Sorted', difficulty: 'Medium', module: 6, subtopic: 'Core Problems', subtopicOrder: 1, primaryAlgorithm: 'Converging Two Pointers' },
  { lcNumber: 643, title: 'Maximum Average Subarray I', difficulty: 'Easy', module: 6, subtopic: 'Core Problems', subtopicOrder: 1, primaryAlgorithm: 'Fixed-Size Sliding Window' },
  { lcNumber: 209, title: 'Minimum Size Subarray Sum', difficulty: 'Medium', module: 6, subtopic: 'Core Problems', subtopicOrder: 1, primaryAlgorithm: 'Variable Sliding Window' },
  { lcNumber: 121, title: 'Best Time to Buy and Sell Stock', difficulty: 'Easy', module: 6, subtopic: 'Homework Problems', subtopicOrder: 2, primaryAlgorithm: 'Running Minimum & Max Profit' },
  { lcNumber: 392, title: 'Is Subsequence', difficulty: 'Easy', module: 6, subtopic: 'Homework Problems', subtopicOrder: 2, primaryAlgorithm: 'Two-Pointer Subsequence Match' },
  { lcNumber: 724, title: 'Find Pivot Index', difficulty: 'Easy', module: 6, subtopic: 'Homework Problems', subtopicOrder: 2, primaryAlgorithm: 'Prefix Sum Balance' },
  { lcNumber: 680, title: 'Valid Palindrome II', difficulty: 'Easy', module: 6, subtopic: 'Homework Problems', subtopicOrder: 2, primaryAlgorithm: 'Two Pointers with One Skip' },
  { lcNumber: 11, title: 'Container With Most Water', difficulty: 'Medium', module: 6, subtopic: 'Homework Problems', subtopicOrder: 2, primaryAlgorithm: 'Greedy Two-Pointer Shrink' },
  { lcNumber: 3, title: 'Longest Substring Without Repeating Characters', difficulty: 'Medium', module: 6, subtopic: 'Homework Problems', subtopicOrder: 2, primaryAlgorithm: 'Sliding Window + Last-Seen Map' },

  // Recursion and intro DP (4 Core + 6 Homework)
  { lcNumber: 509, title: 'Fibonacci Number', difficulty: 'Easy', module: 7, subtopic: 'Core Problems', subtopicOrder: 1, primaryAlgorithm: 'Recursion / Memoized DP' },
  { lcNumber: 78, title: 'Subsets', difficulty: 'Medium', module: 7, subtopic: 'Core Problems', subtopicOrder: 1, primaryAlgorithm: 'Backtracking Power Set' },
  { lcNumber: 70, title: 'Climbing Stairs', difficulty: 'Easy', module: 7, subtopic: 'Core Problems', subtopicOrder: 1, primaryAlgorithm: '1D Linear DP' },
  { lcNumber: 198, title: 'House Robber', difficulty: 'Medium', module: 7, subtopic: 'Core Problems', subtopicOrder: 1, primaryAlgorithm: 'Take-or-Skip 1D DP' },
  { lcNumber: 746, title: 'Min Cost Climbing Stairs', difficulty: 'Easy', module: 7, subtopic: 'Homework Problems', subtopicOrder: 2, primaryAlgorithm: 'Bottom-Up Cost DP' },
  { lcNumber: 118, title: "Pascal's Triangle", difficulty: 'Easy', module: 7, subtopic: 'Homework Problems', subtopicOrder: 2, primaryAlgorithm: 'Row-by-Row DP Table' },
  { lcNumber: 303, title: 'Range Sum Query – Immutable', difficulty: 'Easy', module: 7, subtopic: 'Homework Problems', subtopicOrder: 2, primaryAlgorithm: 'Precomputed Prefix Sum' },
  { lcNumber: 1137, title: 'N-th Tribonacci Number', difficulty: 'Easy', module: 7, subtopic: 'Homework Problems', subtopicOrder: 2, primaryAlgorithm: 'Iterative State Transition DP' },
  { lcNumber: 62, title: 'Unique Paths', difficulty: 'Medium', module: 7, subtopic: 'Homework Problems', subtopicOrder: 2, primaryAlgorithm: '2D Grid Path DP' },
  { lcNumber: 46, title: 'Permutations', difficulty: 'Medium', module: 7, subtopic: 'Homework Problems', subtopicOrder: 2, primaryAlgorithm: 'Recursive Backtracking' },

  // Linked list (4 Core + 6 Homework)
  { lcNumber: 206, title: 'Reverse Linked List', difficulty: 'Easy', module: 8, subtopic: 'Core Problems', subtopicOrder: 1, primaryAlgorithm: 'Iterative Pointer Reversal' },
  { lcNumber: 2, title: 'Add Two Numbers', difficulty: 'Medium', module: 8, subtopic: 'Core Problems', subtopicOrder: 1, primaryAlgorithm: 'Dummy Head + Carry Addition' },
  { lcNumber: 141, title: 'Linked List Cycle', difficulty: 'Easy', module: 8, subtopic: 'Core Problems', subtopicOrder: 1, primaryAlgorithm: "Floyd's Fast & Slow Pointers" },
  { lcNumber: 142, title: 'Linked List Cycle II', difficulty: 'Medium', module: 8, subtopic: 'Core Problems', subtopicOrder: 1, primaryAlgorithm: 'Floyd Cycle Entry Detection' },
  { lcNumber: 21, title: 'Merge Two Sorted Lists', difficulty: 'Easy', module: 8, subtopic: 'Homework Problems', subtopicOrder: 2, primaryAlgorithm: 'Dummy Node Pointer Merge' },
  { lcNumber: 876, title: 'Middle of the Linked List', difficulty: 'Easy', module: 8, subtopic: 'Homework Problems', subtopicOrder: 2, primaryAlgorithm: 'Slow & Fast Pointers' },
  { lcNumber: 83, title: 'Remove Duplicates from Sorted List', difficulty: 'Easy', module: 8, subtopic: 'Homework Problems', subtopicOrder: 2, primaryAlgorithm: 'Adjacent Node Skip' },
  { lcNumber: 234, title: 'Palindrome Linked List', difficulty: 'Easy', module: 8, subtopic: 'Homework Problems', subtopicOrder: 2, primaryAlgorithm: 'Middle + Half Reversal' },
  { lcNumber: 19, title: 'Remove Nth Node From End of List', difficulty: 'Medium', module: 8, subtopic: 'Homework Problems', subtopicOrder: 2, primaryAlgorithm: 'Fixed-Gap Two Pointers' },
  { lcNumber: 24, title: 'Swap Nodes in Pairs', difficulty: 'Medium', module: 8, subtopic: 'Homework Problems', subtopicOrder: 2, primaryAlgorithm: 'Pairwise Pointer Rewiring' },

  // Stack and queue (4 Core + 6 Homework)
  { lcNumber: 20, title: 'Valid Parentheses', difficulty: 'Easy', module: 9, subtopic: 'Core Problems', subtopicOrder: 1, primaryAlgorithm: 'Bracket Matching Stack' },
  { lcNumber: 150, title: 'Evaluate Reverse Polish Notation', difficulty: 'Medium', module: 9, subtopic: 'Core Problems', subtopicOrder: 1, primaryAlgorithm: 'Postfix Operand Stack' },
  { lcNumber: 496, title: 'Next Greater Element I', difficulty: 'Easy', module: 9, subtopic: 'Core Problems', subtopicOrder: 1, primaryAlgorithm: 'Monotonic Decreasing Stack' },
  { lcNumber: 739, title: 'Daily Temperatures', difficulty: 'Medium', module: 9, subtopic: 'Core Problems', subtopicOrder: 1, primaryAlgorithm: 'Monotonic Index Stack' },
  { lcNumber: 232, title: 'Implement Queue using Stacks', difficulty: 'Easy', module: 9, subtopic: 'Homework Problems', subtopicOrder: 2, primaryAlgorithm: 'Amortized Two-Stack Queue' },
  { lcNumber: 225, title: 'Implement Stack using Queues', difficulty: 'Easy', module: 9, subtopic: 'Homework Problems', subtopicOrder: 2, primaryAlgorithm: 'Queue Rotation Stack' },
  { lcNumber: 1047, title: 'Remove All Adjacent Duplicates In String', difficulty: 'Easy', module: 9, subtopic: 'Homework Problems', subtopicOrder: 2, primaryAlgorithm: 'Character Cancellation Stack' },
  { lcNumber: 844, title: 'Backspace String Compare', difficulty: 'Easy', module: 9, subtopic: 'Homework Problems', subtopicOrder: 2, primaryAlgorithm: 'Stack / Reverse Two Pointers' },
  { lcNumber: 155, title: 'Min Stack', difficulty: 'Medium', module: 9, subtopic: 'Homework Problems', subtopicOrder: 2, primaryAlgorithm: 'Auxiliary Running-Min Stack' },
  { lcNumber: 394, title: 'Decode String', difficulty: 'Medium', module: 9, subtopic: 'Homework Problems', subtopicOrder: 2, primaryAlgorithm: 'Nested Count & String Stack' },

  // Trees, basics (4 Core + 6 Homework)
  { lcNumber: 104, title: 'Maximum Depth of Binary Tree', difficulty: 'Easy', module: 10, subtopic: 'Core Problems', subtopicOrder: 1, primaryAlgorithm: 'Recursive DFS Height' },
  { lcNumber: 102, title: 'Binary Tree Level Order Traversal', difficulty: 'Medium', module: 10, subtopic: 'Core Problems', subtopicOrder: 1, primaryAlgorithm: 'Queue-Based BFS' },
  { lcNumber: 94, title: 'Binary Tree Inorder Traversal', difficulty: 'Easy', module: 10, subtopic: 'Core Problems', subtopicOrder: 1, primaryAlgorithm: 'Left-Root-Right DFS' },
  { lcNumber: 98, title: 'Validate Binary Search Tree', difficulty: 'Medium', module: 10, subtopic: 'Core Problems', subtopicOrder: 1, primaryAlgorithm: 'Min/Max Range DFS' },
  { lcNumber: 100, title: 'Same Tree', difficulty: 'Easy', module: 10, subtopic: 'Homework Problems', subtopicOrder: 2, primaryAlgorithm: 'Simultaneous Tree DFS' },
  { lcNumber: 226, title: 'Invert Binary Tree', difficulty: 'Easy', module: 10, subtopic: 'Homework Problems', subtopicOrder: 2, primaryAlgorithm: 'Recursive Child Swap' },
  { lcNumber: 101, title: 'Symmetric Tree', difficulty: 'Easy', module: 10, subtopic: 'Homework Problems', subtopicOrder: 2, primaryAlgorithm: 'Mirror Subtree DFS' },
  { lcNumber: 543, title: 'Diameter of Binary Tree', difficulty: 'Easy', module: 10, subtopic: 'Homework Problems', subtopicOrder: 2, primaryAlgorithm: 'Post-Order Height & Path Sum' },
  { lcNumber: 230, title: 'Kth Smallest Element in a BST', difficulty: 'Medium', module: 10, subtopic: 'Homework Problems', subtopicOrder: 2, primaryAlgorithm: 'Early-Stop Inorder Traversal' },
  { lcNumber: 199, title: 'Binary Tree Right Side View', difficulty: 'Medium', module: 10, subtopic: 'Homework Problems', subtopicOrder: 2, primaryAlgorithm: 'Level-Order Last Node / Right-First DFS' },
];

export const PROBLEMS = RAW_PROBLEMS.map((p, idx) => {
  const mod = MODULES.find((m) => m.id === p.module);
  const slug = toSlug(p.title);
  return {
    curriculum: 'advanced',
    entryKey: `advanced-${p.lcNumber}`,
    order: idx + 1,
    lcNumber: p.lcNumber,
    title: p.title,
    slug,
    url: `https://leetcode.com/problems/${slug}/`,
    difficulty: p.difficulty,
    module: p.module,
    moduleName: mod ? mod.name : p.title,
    subtopic: p.subtopic,
    subtopicOrder: p.subtopicOrder,
    primaryAlgorithm: p.primaryAlgorithm,
  };
});
