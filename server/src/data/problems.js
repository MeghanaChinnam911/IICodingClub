export const MODULES = [
  { id: 1, name: 'Binary Search Fundamentals & Bounds', shortName: 'Fundamentals & Bounds' },
  { id: 2, name: 'Math, Roots & Counting with Binary Search', shortName: 'Math & Counting' },
  { id: 3, name: 'Sorted Matrices & Peak Finding', shortName: 'Matrices & Peaks' },
  { id: 4, name: 'Rotated & Modified Sorted Arrays', shortName: 'Rotated Arrays' },
  { id: 5, name: 'Binary Search on Answer: Capacity & Speed', shortName: 'Capacity & Speed' },
  { id: 6, name: 'Binary Search on Answer: Allocation & Partitioning', shortName: 'Allocation & Partitioning' },
  { id: 7, name: 'Prefix Sums, Queries & Difference Arrays', shortName: 'Prefix Sums & Queries' },
  { id: 8, name: 'Parametric Optimization & Geometry', shortName: 'Parametric & Geometry' },
  { id: 9, name: 'Number Theory & Constraint Search', shortName: 'Number Theory & Constraints' },
  { id: 10, name: 'Multi-Stage & Competitive Binary Search', shortName: 'Competitive Hybrid' },
];

const toSlug = (title) =>
  title
    .toLowerCase()
    .replace(/[()']/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

const RAW_PROBLEMS = [
  // Module 1: Binary Search Fundamentals & Bounds (10)
  { lcNumber: 704, title: 'Binary Search', difficulty: 'Easy', module: 1, primaryAlgorithm: 'Classical Binary Search' },
  { lcNumber: 35, title: 'Search Insert Position', difficulty: 'Easy', module: 1, primaryAlgorithm: 'Lower Bound Binary Search' },
  { lcNumber: 374, title: 'Guess Number Higher or Lower', difficulty: 'Easy', module: 1, primaryAlgorithm: 'Interactive Binary Search' },
  { lcNumber: 278, title: 'First Bad Version', difficulty: 'Easy', module: 1, primaryAlgorithm: 'First True Boundary Search' },
  { lcNumber: 744, title: 'Find Smallest Letter Greater Than Target', difficulty: 'Easy', module: 1, primaryAlgorithm: 'Upper Bound Binary Search' },
  { lcNumber: 2529, title: 'Maximum Count of Positive Integer and Negative Integer', difficulty: 'Easy', module: 1, primaryAlgorithm: 'Lower & Upper Bound' },
  { lcNumber: 2089, title: 'Find Target Indices After Sorting Array', difficulty: 'Easy', module: 1, primaryAlgorithm: 'Sorting + Boundary Search' },
  { lcNumber: 1064, title: 'Fixed Point', difficulty: 'Easy', module: 1, primaryAlgorithm: 'Index-Value Binary Search' },
  { lcNumber: 1150, title: 'Check If a Number Is Majority Element in a Sorted Array', difficulty: 'Easy', module: 1, primaryAlgorithm: 'Lower Bound Frequency Check' },
  { lcNumber: 268, title: 'Missing Number', difficulty: 'Easy', module: 1, primaryAlgorithm: 'Binary Search / Cyclic XOR' },

  // Module 2: Math, Roots & Counting with Binary Search (10)
  { lcNumber: 69, title: 'Sqrt(x)', difficulty: 'Easy', module: 2, primaryAlgorithm: 'Integer Square Root Search' },
  { lcNumber: 367, title: 'Valid Perfect Square', difficulty: 'Easy', module: 2, primaryAlgorithm: 'Search Space Verification' },
  { lcNumber: 441, title: 'Arranging Coins', difficulty: 'Easy', module: 2, primaryAlgorithm: 'Triangular Number Search' },
  { lcNumber: 1539, title: 'Kth Missing Positive Number', difficulty: 'Easy', module: 2, primaryAlgorithm: 'Missing Count Binary Search' },
  { lcNumber: 1608, title: 'Special Array With X Elements Greater Than or Equal X', difficulty: 'Easy', module: 2, primaryAlgorithm: 'Counting + Binary Search' },
  { lcNumber: 2389, title: 'Longest Subsequence With Limited Sum', difficulty: 'Easy', module: 2, primaryAlgorithm: 'Prefix Sum + Upper Bound' },
  { lcNumber: 888, title: 'Fair Candy Swap', difficulty: 'Easy', module: 2, primaryAlgorithm: 'Sorted Lookup / Binary Search' },
  { lcNumber: 1213, title: 'Intersection of Three Sorted Arrays', difficulty: 'Easy', module: 2, primaryAlgorithm: 'Multi-Array Binary Search' },
  { lcNumber: 754, title: 'Reach a Number', difficulty: 'Medium', module: 2, primaryAlgorithm: 'Parabolic Sum Binary Search' },
  { lcNumber: 400, title: 'Nth Digit', difficulty: 'Medium', module: 2, primaryAlgorithm: 'Digit Bucket Range Search' },

  // Module 3: Sorted Matrices & Peak Finding (10)
  { lcNumber: 1351, title: 'Count Negative Numbers in a Sorted Matrix', difficulty: 'Easy', module: 3, primaryAlgorithm: 'Row-wise Binary Search' },
  { lcNumber: 1337, title: 'The K Weakest Rows in a Matrix', difficulty: 'Easy', module: 3, primaryAlgorithm: 'Row Ones Count + Sorting' },
  { lcNumber: 74, title: 'Search a 2D Matrix', difficulty: 'Medium', module: 3, primaryAlgorithm: 'Flattened 2D Binary Search' },
  { lcNumber: 240, title: 'Search a 2D Matrix II', difficulty: 'Medium', module: 3, primaryAlgorithm: 'Staircase / Divide & Conquer' },
  { lcNumber: 162, title: 'Find Peak Element', difficulty: 'Medium', module: 3, primaryAlgorithm: 'Gradient Binary Search' },
  { lcNumber: 852, title: 'Peak Index in a Mountain Array', difficulty: 'Medium', module: 3, primaryAlgorithm: 'Bitonic Peak Search' },
  { lcNumber: 1901, title: 'Find a Peak Element II', difficulty: 'Medium', module: 3, primaryAlgorithm: 'Column-Max 2D Binary Search' },
  { lcNumber: 378, title: 'Kth Smallest Element in a Sorted Matrix', difficulty: 'Medium', module: 3, primaryAlgorithm: 'Value-Space Matrix Search' },
  { lcNumber: 1198, title: 'Find Smallest Common Element in All Rows', difficulty: 'Medium', module: 3, primaryAlgorithm: 'Row-Wise Binary Verification' },
  { lcNumber: 2387, title: 'Median of a Row Wise Sorted Matrix', difficulty: 'Medium', module: 3, primaryAlgorithm: 'Median Value-Space Search' },

  // Module 4: Rotated & Modified Sorted Arrays (10)
  { lcNumber: 33, title: 'Search in Rotated Sorted Array', difficulty: 'Medium', module: 4, primaryAlgorithm: 'Half-Sorted Invariant Search' },
  { lcNumber: 81, title: 'Search in Rotated Sorted Array II', difficulty: 'Medium', module: 4, primaryAlgorithm: 'Duplicate-Aware Rotated Search' },
  { lcNumber: 153, title: 'Find Minimum in Rotated Sorted Array', difficulty: 'Medium', module: 4, primaryAlgorithm: 'Pivot Inflection Search' },
  { lcNumber: 540, title: 'Single Element in a Sorted Array', difficulty: 'Medium', module: 4, primaryAlgorithm: 'Index-Parity Binary Search' },
  { lcNumber: 34, title: 'Find First and Last Position of Element in Sorted Array', difficulty: 'Medium', module: 4, primaryAlgorithm: 'Dual Boundary Binary Search' },
  { lcNumber: 702, title: 'Search in a Sorted Array of Unknown Size', difficulty: 'Medium', module: 4, primaryAlgorithm: 'Exponential + Binary Search' },
  { lcNumber: 1060, title: 'Missing Element in Sorted Array', difficulty: 'Medium', module: 4, primaryAlgorithm: 'Offset Missing Binary Search' },
  { lcNumber: 1428, title: 'Leftmost Column with at Least a One', difficulty: 'Medium', module: 4, primaryAlgorithm: 'Binary Search / Pointer Walk' },
  { lcNumber: 1533, title: 'Find the Index of the Large Integer', difficulty: 'Medium', module: 4, primaryAlgorithm: 'Subarray Range Comparison' },
  { lcNumber: 275, title: 'H-Index II', difficulty: 'Medium', module: 4, primaryAlgorithm: 'Citation Threshold Search' },

  // Module 5: Binary Search on Answer: Capacity & Speed (11)
  { lcNumber: 875, title: 'Koko Eating Bananas', difficulty: 'Medium', module: 5, primaryAlgorithm: 'Binary Search on Rate' },
  { lcNumber: 1011, title: 'Capacity To Ship Packages Within D Days', difficulty: 'Medium', module: 5, primaryAlgorithm: 'Binary Search on Capacity' },
  { lcNumber: 1283, title: 'Find the Smallest Divisor Given a Threshold', difficulty: 'Medium', module: 5, primaryAlgorithm: 'Monotonic Divisor Search' },
  { lcNumber: 1870, title: 'Minimum Speed to Arrive on Time', difficulty: 'Medium', module: 5, primaryAlgorithm: 'Binary Search on Speed' },
  { lcNumber: 2187, title: 'Minimum Time to Complete Trips', difficulty: 'Medium', module: 5, primaryAlgorithm: 'Time-Domain Binary Search' },
  { lcNumber: 2594, title: 'Minimum Time to Repair Cars', difficulty: 'Medium', module: 5, primaryAlgorithm: 'Quadratic Time Feasibility' },
  { lcNumber: 1894, title: 'Find the Student that Will Replace the Chalk', difficulty: 'Medium', module: 5, primaryAlgorithm: 'Modulo + Prefix Binary Search' },
  { lcNumber: 3296, title: 'Minimum Number of Seconds to Make Mountain Height Zero', difficulty: 'Medium', module: 5, primaryAlgorithm: 'Triangular Rate Binary Search' },
  { lcNumber: 3733, title: 'Minimum Time to Complete All Deliveries', difficulty: 'Medium', module: 5, primaryAlgorithm: 'LCM Scheduling + Binary Search' },
  { lcNumber: 3824, title: 'Minimum K to Reduce Array Within Limit', difficulty: 'Medium', module: 5, primaryAlgorithm: 'Binary Search on Divisor K' },
  { lcNumber: 4012, title: 'Count of Unfinished Tasks After Each Shift', difficulty: 'Medium', module: 5, primaryAlgorithm: 'Prefix Sum + Upper Bound' },

  // Module 6: Binary Search on Answer: Allocation & Partitioning (11)
  { lcNumber: 1482, title: 'Minimum Number of Days to Make m Bouquets', difficulty: 'Medium', module: 6, primaryAlgorithm: 'Contiguous Greedy + Binary Search' },
  { lcNumber: 1760, title: 'Minimum Limit of Balls in a Bag', difficulty: 'Medium', module: 6, primaryAlgorithm: 'Minimax Split Binary Search' },
  { lcNumber: 1552, title: 'Magnetic Force Between Two Balls', difficulty: 'Medium', module: 6, primaryAlgorithm: 'Aggressive Cows Pattern' },
  { lcNumber: 2064, title: 'Minimized Maximum of Products Distributed to Any Store', difficulty: 'Medium', module: 6, primaryAlgorithm: 'Minimax Distribution Search' },
  { lcNumber: 2226, title: 'Maximum Candies Allocated to K Children', difficulty: 'Medium', module: 6, primaryAlgorithm: 'Upper Feasibility Binary Search' },
  { lcNumber: 1891, title: 'Cutting Ribbons', difficulty: 'Medium', module: 6, primaryAlgorithm: 'Maximize Piece Length Search' },
  { lcNumber: 2554, title: 'Maximum Number of Integers to Choose From a Range I', difficulty: 'Medium', module: 6, primaryAlgorithm: 'Greedy + Binary Check' },
  { lcNumber: 2557, title: 'Maximum Number of Integers to Choose From a Range II', difficulty: 'Medium', module: 6, primaryAlgorithm: 'Banned Prefix + Binary Search' },
  { lcNumber: 2517, title: 'Maximum Tastiness of Candy Basket', difficulty: 'Medium', module: 6, primaryAlgorithm: 'Max-Min Gap Binary Search' },
  { lcNumber: 2358, title: 'Maximum Number of Groups Entering a Competition', difficulty: 'Medium', module: 6, primaryAlgorithm: 'Triangular Group Binary Search' },
  { lcNumber: 3155, title: 'Maximum Number of Upgradable Servers', difficulty: 'Medium', module: 6, primaryAlgorithm: 'Upgrade Trade-off Binary Search' },

  // Module 7: Prefix Sums, Queries & Difference Arrays (10)
  { lcNumber: 528, title: 'Random Pick with Weight', difficulty: 'Medium', module: 7, primaryAlgorithm: 'Weighted Prefix + Lower Bound' },
  { lcNumber: 497, title: 'Random Point in Non-overlapping Rectangles', difficulty: 'Medium', module: 7, primaryAlgorithm: 'Area Prefix + Binary Search' },
  { lcNumber: 2070, title: 'Most Beautiful Item for Each Query', difficulty: 'Medium', module: 7, primaryAlgorithm: 'Sorted Prefix-Max + Binary Search' },
  { lcNumber: 2055, title: 'Plates Between Candles', difficulty: 'Medium', module: 7, primaryAlgorithm: 'Candle Index Binary Search' },
  { lcNumber: 2602, title: 'Minimum Operations to Make All Array Elements Equal', difficulty: 'Medium', module: 7, primaryAlgorithm: 'Sorted Prefix Sum + Lower Bound' },
  { lcNumber: 3152, title: 'Special Array II', difficulty: 'Medium', module: 7, primaryAlgorithm: 'Parity Prefix / Binary Search' },
  { lcNumber: 3488, title: 'Closest Equal Element Queries', difficulty: 'Medium', module: 7, primaryAlgorithm: 'Grouped Index List + Binary Search' },
  { lcNumber: 1170, title: 'Compare Strings by Frequency of the Smallest Character', difficulty: 'Medium', module: 7, primaryAlgorithm: 'Frequency Array + Upper Bound' },
  { lcNumber: 2936, title: 'Number of Equal Numbers Blocks', difficulty: 'Medium', module: 7, primaryAlgorithm: 'Block Jump Binary Search' },
  { lcNumber: 4008, title: 'Minimum Initial Strength to Defeat All Monsters', difficulty: 'Medium', module: 7, primaryAlgorithm: 'Difference Array + Binary Search' },

  // Module 8: Parametric Optimization & Geometry (11)
  { lcNumber: 1802, title: 'Maximum Value at a Given Index in a Bounded Array', difficulty: 'Medium', module: 8, primaryAlgorithm: 'Arithmetic Sum Binary Search' },
  { lcNumber: 1648, title: 'Sell Diminishing-Valued Colored Balls', difficulty: 'Medium', module: 8, primaryAlgorithm: 'Threshold Cutoff Binary Search' },
  { lcNumber: 2333, title: 'Minimum Sum of Squared Difference', difficulty: 'Medium', module: 8, primaryAlgorithm: 'Water-Level Binary Search' },
  { lcNumber: 1300, title: 'Sum of Mutated Array Closest to Target', difficulty: 'Medium', module: 8, primaryAlgorithm: 'Cap Value Binary Search' },
  { lcNumber: 1818, title: 'Minimum Absolute Sum Difference', difficulty: 'Medium', module: 8, primaryAlgorithm: 'Nearest Neighbor Binary Search' },
  { lcNumber: 2861, title: 'Maximum Number of Alloys', difficulty: 'Medium', module: 8, primaryAlgorithm: 'Budget-Constrained Binary Search' },
  { lcNumber: 1292, title: 'Maximum Side Length of a Square with Sum Less than or Equal to Threshold', difficulty: 'Medium', module: 8, primaryAlgorithm: '2D Prefix Sum + Binary Search' },
  { lcNumber: 1954, title: 'Minimum Garden Perimeter to Collect Enough Apples', difficulty: 'Medium', module: 8, primaryAlgorithm: 'Cubic Formula Binary Search' },
  { lcNumber: 3453, title: 'Separate Squares I', difficulty: 'Medium', module: 8, primaryAlgorithm: 'Continuous Floating Binary Search' },
  { lcNumber: 2137, title: 'Pour Water Between Buckets to Make Water Levels Equal', difficulty: 'Medium', module: 8, primaryAlgorithm: 'Real-Valued Binary Search' },
  { lcNumber: 1618, title: 'Maximum Font to Fit a Sentence in a Screen', difficulty: 'Medium', module: 8, primaryAlgorithm: 'Monotonic Font Binary Search' },

  // Module 9: Number Theory & Constraint Search (11)
  { lcNumber: 1201, title: 'Ugly Number III', difficulty: 'Medium', module: 9, primaryAlgorithm: 'Inclusion-Exclusion + Binary Search' },
  { lcNumber: 2601, title: 'Prime Subtraction Operation', difficulty: 'Medium', module: 9, primaryAlgorithm: 'Sieve + Prime Binary Search' },
  { lcNumber: 2817, title: 'Minimum Absolute Difference Between Elements With Constraint', difficulty: 'Medium', module: 9, primaryAlgorithm: 'Sliding Window + Ordered Lower Bound' },
  { lcNumber: 1488, title: 'Avoid Flood in The City', difficulty: 'Medium', module: 9, primaryAlgorithm: 'Dry-Day Set + Upper Bound' },
  { lcNumber: 2498, title: 'Frog Jump II', difficulty: 'Medium', module: 9, primaryAlgorithm: 'Alternating Path / Binary Search' },
  { lcNumber: 2513, title: 'Minimize the Maximum of Two Arrays', difficulty: 'Medium', module: 9, primaryAlgorithm: 'Coprime Inclusion-Exclusion Search' },
  { lcNumber: 3281, title: 'Maximize Score of Numbers in Ranges', difficulty: 'Medium', module: 9, primaryAlgorithm: 'Interval Greedy + Binary Search' },
  { lcNumber: 3350, title: 'Adjacent Increasing Subarrays Detection II', difficulty: 'Medium', module: 9, primaryAlgorithm: 'Run-Length + Binary Search' },
  { lcNumber: 3932, title: 'Count K-th Roots in a Range', difficulty: 'Medium', module: 9, primaryAlgorithm: 'Bounded K-th Root Binary Search' },
  { lcNumber: 4022, title: 'K-th Digit in Infinite String', difficulty: 'Hard', module: 9, primaryAlgorithm: 'Digit-Block Binary Positioning' },
  { lcNumber: 3344, title: 'Maximum Sized Array', difficulty: 'Medium', module: 9, primaryAlgorithm: 'Bitwise OR Sum + Binary Search' },

  // Module 10: Multi-Stage & Competitive Binary Search (10)
  { lcNumber: 1562, title: 'Find Latest Group of Size M', difficulty: 'Medium', module: 10, primaryAlgorithm: 'Interval Splitting / DSU' },
  { lcNumber: 2967, title: 'Minimum Cost to Make Array Equalindromic', difficulty: 'Medium', module: 10, primaryAlgorithm: 'Median + Palindrome Search' },
  { lcNumber: 3048, title: 'Earliest Second to Mark Indices I', difficulty: 'Medium', module: 10, primaryAlgorithm: 'Reverse Greedy + Binary Search' },
  { lcNumber: 3143, title: 'Maximum Points Inside the Square', difficulty: 'Medium', module: 10, primaryAlgorithm: 'Chebyshev Radius Binary Search' },
  { lcNumber: 3639, title: 'Minimum Time to Activate String', difficulty: 'Medium', module: 10, primaryAlgorithm: 'Order-Based Activation Binary Search' },
  { lcNumber: 4053, title: 'Minimum Operations to Make Every Element Palindromic', difficulty: 'Medium', module: 10, primaryAlgorithm: 'Nearest Palindrome Binary Search' },
  { lcNumber: 4031, title: 'Find All Numbers Disappeared in an Array II', difficulty: 'Medium', module: 10, primaryAlgorithm: 'Sorted Difference Binary Search' },
  { lcNumber: 3825, title: 'Longest Strictly Increasing Subsequence With Non-Zero Bitwise AND', difficulty: 'Medium', module: 10, primaryAlgorithm: 'Bitwise Grouping + Patience LIS' },
  { lcNumber: 3771, title: 'Total Score of Dungeon Runs', difficulty: 'Medium', module: 10, primaryAlgorithm: 'Prefix Sum + Lower Bound' },
  { lcNumber: 3759, title: 'Count Elements With at Least K Greater Values', difficulty: 'Medium', module: 10, primaryAlgorithm: 'Sorted Threshold + Upper Bound' },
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
    moduleName: mod ? mod.name : `Module ${p.module}`,
    subtopic: null,
    subtopicOrder: 1,
    primaryAlgorithm: p.primaryAlgorithm,
  };
});

