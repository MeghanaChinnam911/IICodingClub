import { MODULES } from './problems.js';

export const SYLLABUS_MODULES = [
  {
    module: 1,
    code: 'MOD-1',
    name: MODULES[0].name,
    coreTopic: 'Classical Binary Search, Lower Bound & Upper Bound',
    definition:
      'Binary Search is a divide-and-conquer searching technique that repeatedly halves a sorted search interval by comparing the target against the middle element until the target or insertion boundary is found.',
    whyToUse:
      'A linear scan inspects every element in O(N) time, which becomes too slow when N reaches 10^5 or more. Binary search eliminates half of the remaining candidates on every step, reducing the number of comparisons from N to log2(N).',
    whenToUse: [
      'The input array or search space is already sorted (ascending or descending).',
      'You need the exact index, the first position >= target (lower bound), or the first position > target (upper bound).',
      'A boolean predicate flips cleanly from False to True (or True to False) at a single boundary.',
    ],
    applications: [
      'Dictionary, phonebook, and database index lookups',
      'Finding insertion positions and counting frequency of duplicates in sorted logs',
      'Regression testing (locating the first failing software commit/version)',
    ],
    algorithmSteps: [
      'Initialize two pointers: low = 0 and high = N - 1 (or high = N for boundary searches).',
      'Compute the safe midpoint: mid = low + (high - low) / 2 to avoid integer overflow.',
      'Compare the element or predicate at mid with the target condition.',
      'For exact match: return mid if equal; discard the left half (low = mid + 1) if smaller, or discard the right half (high = mid - 1) if larger.',
      'For boundary search: record mid as a candidate answer when valid and shrink toward the desired edge until low crosses high.',
    ],
    complexity: { time: 'O(log N)', space: 'O(1)' },
  },
  {
    module: 2,
    code: 'MOD-2',
    name: MODULES[1].name,
    coreTopic: 'Value-Range Binary Search & Prefix Sum Lookups',
    definition:
      'Value-Range Binary Search applies binary search over a numeric answer range (such as integers from 1 to X, or cumulative prefix sums) rather than indices of an existing array.',
    whyToUse:
      'Many math and counting problems have huge numeric ranges (up to 10^9 or 10^18) where iterating one value at a time would exceed time limits. Searching the numeric range logarithmically solves them in ~30–60 steps.',
    whenToUse: [
      'Finding integer roots (square root, perfect square) or triangular staircase heights without built-in floating-point precision loss.',
      'Counting missing elements or kth digits across ordered mathematical sequences.',
      'Answering multiple sum-threshold queries after sorting and building a monotonically increasing prefix sum array.',
    ],
    applications: [
      'Fixed-point integer math in embedded systems and cryptography',
      'Budget-constrained item selection using sorted cumulative cost arrays',
      'Indexing large paginated sequences or flattened numeric tables',
    ],
    algorithmSteps: [
      'Identify the smallest and largest possible numeric answers [low, high].',
      'If queries depend on cumulative sums, sort the array first and build a prefix sum array (which is guaranteed monotonic for non-negative numbers).',
      'Test the midpoint value using a mathematical formula or O(1) prefix count check.',
      'Use overflow-safe comparisons (for example, compare mid <= x / mid instead of squaring mid).',
      'Narrow the range until you converge on the exact value or count.',
    ],
    complexity: { time: 'O(log Range) or O(N log N + Q log N)', space: 'O(1) or O(N)' },
  },
  {
    module: 3,
    code: 'MOD-3',
    name: MODULES[2].name,
    coreTopic: '2D Matrix Search & Gradient Peak Finding',
    definition:
      '2D Matrix & Peak Binary Search extends 1D halving to two-dimensional grids and unimodal/mountain sequences by mapping 2D coordinates or following increasing slopes.',
    whyToUse:
      'Scanning an M × N matrix takes O(M × N) operations. Exploiting row/column sortedness or local slope properties drops query time to O(log(M × N)), O(M + N), or O(M log N).',
    whenToUse: [
      'Every row is sorted and each row starts after the previous row ends (treat the matrix as one flattened 1D sorted array).',
      'Rows and columns are independently sorted (staircase search from top-right or binary search over value range for kth smallest/median).',
      'Adjacent elements differ and you need any local maximum (peak) or the summit of a mountain array.',
    ],
    applications: [
      'Image processing and terrain elevation peak detection',
      'Spreadsheet / tabular range lookups and multi-sensor matrix calibration',
      'Computing medians and percentiles across distributed sorted shards',
    ],
    algorithmSteps: [
      'For strictly row-major sorted matrices: search [0, M*N - 1] and convert mid to row = mid / N, col = mid % N.',
      'For row-and-column sorted value queries (median / kth smallest): binary search on [minVal, maxVal] and count elements <= mid per row using upper bound.',
      'For 1D peaks: compare element at mid with mid + 1; if ascending, move low = mid + 1 (a peak must exist on the right), else move high = mid.',
      'For 2D peaks: pick the middle column, find its global row maximum, and step left or right toward any larger neighbor.',
    ],
    complexity: { time: 'O(log(M·N)) to O(M log N)', space: 'O(1)' },
  },
  {
    module: 4,
    code: 'MOD-4',
    name: MODULES[3].name,
    coreTopic: 'Rotated Arrays, Unknown-Size Bounds & Parity Search',
    definition:
      'Modified Binary Search adapts the halving decision when a sorted array is shifted (rotated), contains paired duplicates, has hidden length, or exposes only comparator queries.',
    whyToUse:
      'Rotating or obscuring an array breaks simple nums[mid] < target comparisons, yet structural invariants still allow O(log N) search instead of falling back to O(N) linear scanning.',
    whenToUse: [
      'A sorted array has been rotated at an unknown pivot (at least one half [low..mid] or [mid..high] remains strictly sorted).',
      'Every element appears twice except one unpaired element (index parity flips right after the single element).',
      'Array length is unknown (exponentially double the upper bound until out-of-bounds, then run standard binary search).',
    ],
    applications: [
      'Searching circular buffers, ring logs, and time-shifted telemetry streams',
      'Interactive / black-box APIs with rate-limited comparison oracles',
      'Citation impact metrics (H-Index) and missing-offset detection in sorted IDs',
    ],
    algorithmSteps: [
      'In rotated arrays: inspect nums[low] <= nums[mid] to identify which half is sorted, then check whether target lies within that sorted half’s endpoints.',
      'If duplicates cause nums[low] == nums[mid] == nums[high], shrink safely by doing low++ and high--.',
      'In single-element parity search: align mid to its pair partner (mid ^ 1); if they match, the single element is to the right, otherwise to the left.',
      'For unknown-size arrays: start with high = 1 and double high while value(high) < target, then binary search inside [high/2, high].',
    ],
    complexity: { time: 'O(log N) average', space: 'O(1)' },
  },
  {
    module: 5,
    code: 'MOD-5',
    name: MODULES[4].name,
    coreTopic: 'Binary Search on Answer: Rate, Capacity & Time Feasibility',
    definition:
      'Binary Search on Answer searches directly over the output domain (minimum speed, ship capacity, or total time) and uses a greedy linear feasibility check to validate each candidate answer.',
    whyToUse:
      'Direct closed-form formulas rarely exist when tasks have discrete ceilings or batch constraints. Because feasibility is monotonic (if speed S works, every speed > S also works), binary search finds the minimum valid answer cleanly.',
    whenToUse: [
      'The problem asks for the "minimum possible speed / capacity / time" required to finish all tasks within a deadline.',
      'Given a candidate answer X, you can verify in O(N) time whether X is feasible.',
      'The answer space is bounded and continuous/monotonic: False, False, ..., True, True.',
    ],
    applications: [
      'Cloud job scheduling, CPU clock throttling, and bandwidth provisioning',
      'Logistics fleet capacity planning and delivery routing deadlines',
      'Manufacturing pipeline throughput and repair-station load balancing',
    ],
    algorithmSteps: [
      'Define the tightest valid answer bounds: low = minimum physically possible rate/capacity, high = worst-case upper bound.',
      'Write a helper function isFeasible(candidate) that simulates the schedule greedily in O(N) time using integer ceiling division.',
      'Pick mid = low + (high - low) / 2 and evaluate isFeasible(mid).',
      'If mid is feasible, save it as bestAnswer and search smaller values (high = mid - 1); otherwise search larger values (low = mid + 1).',
    ],
    complexity: { time: 'O(N log(MaxAnswer))', space: 'O(1)' },
  },
  {
    module: 6,
    code: 'MOD-6',
    name: MODULES[5].name,
    coreTopic: 'Minimax Allocation & Greedy Partitioning',
    definition:
      'Allocation & Partitioning Binary Search solves "minimize the maximum" or "maximize the minimum" problems by testing whether items, distances, or groups can be partitioned under a threshold.',
    whyToUse:
      'Testing every possible partition via recursion or DP takes exponential or O(N²·K) time. Converting the optimization problem into a yes/no decision problem ("Can every group stay <= mid?" or "Can all pairs stay >= mid?") yields an O(N log Range) solution.',
    whenToUse: [
      'Phrases like "minimize the maximum load", "maximize the minimum distance/tastiness", or "at most K splits/operations".',
      'Greedy placement or splitting works once a threshold mid is fixed.',
      'The array can be sorted (for distance/gap problems) or kept contiguous (for bouquet/subarray splitting).',
    ],
    applications: [
      'Load balancing shards across distributed storage servers',
      'Placing network routers or sensor nodes with maximum minimum spacing',
      'Packet splitting, resource allocation, and competitive team grouping',
    ],
    algorithmSteps: [
      'Sort positions if order is flexible (e.g., distance maximization), or preserve order for contiguous partitions.',
      'Set bounds [low, high] representing the minimum/maximum possible gap or group size.',
      'For a candidate mid, greedily pack or space items from left to right and count groups or placements used.',
      'For minimize-the-maximum: feasible means try smaller (high = mid - 1). For maximize-the-minimum: feasible means try larger (low = mid + 1).',
    ],
    complexity: { time: 'O(N log N + N log Range)', space: 'O(1)' },
  },
  {
    module: 7,
    code: 'MOD-7',
    name: MODULES[6].name,
    coreTopic: 'Prefix Sums, Query Preprocessing & Difference Arrays',
    definition:
      'This pattern combines preprocessing structures (Prefix Sums, Prefix Maximums, Difference Arrays, or Grouped Index Lists) with binary search to answer large batches of range or nearest-neighbor queries rapidly.',
    whyToUse:
      'Answering Q queries by scanning the array per query takes O(Q × N) time and times out. Preprocessing once in O(N log N) lets each query resolve in O(log N) time.',
    whenToUse: [
      'Multiple range queries ask for counts, equalizing costs, or maximum values below a price/threshold.',
      'Weighted random sampling over discrete buckets or non-overlapping rectangles.',
      'Range updates (+val on [L, R]) combined with monotonic feasibility checks (Difference Array + Binary Search).',
    ],
    applications: [
      'Weighted ad/load-balancer sampling and Monte Carlo simulations',
      'E-commerce price-filter recommendations ("best item under budget B")',
      'Time-series range analytics and interval boost scheduling',
    ],
    algorithmSteps: [
      'Preprocess the input: build cumulative weights/areas, sort items and compute running prefix-max/prefix-sums, or group indices by value.',
      'For range-update problems, apply +V at start and -V at end + 1 in a difference array, then sweep once to materialize values.',
      'For each query, locate the boundary using lower bound or upper bound on the preprocessed array.',
      'Combine prefix differences (prefix[right] - prefix[left]) in O(1) once indices are found.',
    ],
    complexity: { time: 'O((N + Q) log N)', space: 'O(N)' },
  },
  {
    module: 8,
    code: 'MOD-8',
    name: MODULES[7].name,
    coreTopic: 'Parametric Optimization, 2D Prefix Sums & Real-Valued Search',
    definition:
      'Parametric & Continuous Binary Search handles convex cost functions, geometric thresholds (2D square sums, horizontal area splitters), and continuous floating-point domains.',
    whyToUse:
      'When answers are real numbers (precision 10^-5) or derived from quadratic/arithmetic series constraints, closed-form algebra is error-prone. Fixed-iteration binary search converges reliably to 10^-12+ precision.',
    whenToUse: [
      'The target output is a floating-point value (e.g., water level, horizontal line splitting area in half).',
      'Maximizing an element inside a bounded array where neighbors decay smoothly (arithmetic progression sum).',
      'Finding the largest square submatrix with sum <= threshold using a 2D prefix sum table.',
    ],
    applications: [
      'Computational geometry, CAD bounding-box partitioning, and UI font-sizing',
      'Fluid-level equalization and convex resource-allocation economics',
      '2D spatial heatmaps and image region thresholding',
    ],
    algorithmSteps: [
      'For 2D submatrix checks: precompute a 2D prefix sum grid so any K × K square sum is queried in O(1) time.',
      'For arithmetic bounded arrays: calculate left and right triangular tail sums in O(1) using clamping to 1 when length exceeds peak.',
      'For floating-point binary search: avoid fragile epsilon loops (while hi - lo > eps); instead run a fixed 80 to 100 iterations.',
      'Use 64-bit arithmetic for intermediate products before comparing against thresholds.',
    ],
    complexity: { time: 'O(N log Range) or O(M·N log min(M,N))', space: 'O(1) or O(M·N)' },
  },
  {
    module: 9,
    code: 'MOD-9',
    name: MODULES[8].name,
    coreTopic: 'Number Theory, Inclusion-Exclusion & Ordered-Set Search',
    definition:
      'Constraint & Number-Theoretic Search pairs binary search with GCD/LCM inclusion-exclusion, prime sieves, or dynamic ordered sets (balanced BST lower bound) inside sliding windows.',
    whyToUse:
      'Counting k-th multiples, k-th roots, or finding minimum differences with index gap constraints cannot be solved with static sorted arrays alone. Combining mathematical counting or an ordered set restores logarithmic lookup.',
    whenToUse: [
      'Finding the N-th number divisible by a, b, or c (Inclusion-Exclusion Principle gives exact count <= X).',
      'Checking minimum |nums[i] - nums[j]| with |i - j| >= x (maintain a sliding ordered set and query lower bound).',
      'Greedily pairing dry days to empty flooded lakes using the earliest available dry day > lastRainDay.',
    ],
    applications: [
      'Periodic event collision & LCM scheduling systems',
      'Time-window anomaly detection and nearest-neighbor telemetry matching',
      'Big-integer digit indexing and modular arithmetic bounds',
    ],
    algorithmSteps: [
      'For divisibility counting: count(X) = X/a + X/b + X/c - X/lcm(a,b) - X/lcm(b,c) - X/lcm(a,c) + X/lcm(a,b,c). Guard LCM multiplication against overflow.',
      'For index-constrained sliding windows: insert delayed elements into a balanced BST/TreeSet and query ceiling/floor around the current element.',
      'For greedy event assignment (Avoid Flood): store available slots in an ordered set and pick upper_bound(lastSeen) in O(log N).',
      'For K-th root / power checks: multiply iteratively and stop early if the running product exceeds the limit.',
    ],
    complexity: { time: 'O(log Range) or O(N log N)', space: 'O(1) to O(N)' },
  },
  {
    module: 10,
    code: 'MOD-10',
    name: MODULES[9].name,
    coreTopic: 'Multi-Stage Hybrid Search, Medians & Patience Sorting LIS',
    definition:
      'Competitive Hybrid Binary Search combines binary search with advanced patterns such as median-of-medians / palindrome proximity, reverse greedy scheduling, Chebyshev distance squares, and Patience Sorting for Longest Increasing Subsequence.',
    whyToUse:
      'Harder problems rarely look like textbook binary search on the surface. Transforming geometry into axis-aligned radii, sorting tails for O(N log N) LIS, or reversing time in scheduling reveals hidden monotonicity.',
    whenToUse: [
      'Computing Longest Increasing Subsequence (LIS) or bitwise-constrained LIS in O(N log N) instead of O(N²).',
      'Minimizing total L1 cost (|x - target|) by checking palindromes or special targets nearest to the sorted median.',
      'Finding the earliest timestamp when all indices/strings become active or marked.',
    ],
    applications: [
      'Version control diffing & DNA sequence alignment (Patience Sorting LIS)',
      'Geofencing & spatial point clustering (Chebyshev square radius search)',
      'Task deadline verification and real-time event activation pipelines',
    ],
    algorithmSteps: [
      'Patience Sorting LIS: maintain a strictly increasing tails array; for each element x, find the first tail >= x via lower bound and replace it (or append x if larger than all tails).',
      'Median Cost Optimization: sort the array to locate the median, then evaluate nearby valid candidates (e.g., nearest palindromes) in O(N).',
      'Reverse Greedy Scheduling: binary search the finish time T; scan backward from T to assign each index’s mark operation at its latest valid occurrence.',
      'Spatial Radius Search: convert point (x, y) radius to max(|x|, |y|), binary search the radius R, and validate uniqueness in O(N).',
    ],
    complexity: { time: 'O(N log N) to O(N log Range)', space: 'O(N)' },
  },
];

