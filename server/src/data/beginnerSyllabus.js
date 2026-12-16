import { BEGINNER_TOPICS } from './beginnerCurriculum.js';

export const BEGINNER_SYLLABUS_MODULES = [
  {
    module: 1,
    code: 'MOD-1',
    name: BEGINNER_TOPICS[0].name,
    coreTopic: 'Arithmetic Expressions, Conditionals & Digit Extraction',
    definition:
      'Basic mathematics and number problems use arithmetic operators (+, -, *, /, %), conditional checks, and digit-by-digit loops to inspect or transform integers.',
    whyToUse:
      'Mastering modulo (%) and integer division (//) builds the foundation for every loop-based numeric algorithm without needing extra memory or complex data structures.',
    whenToUse: [
      'Extracting digits one by one from an integer using n % 10 and n = Math.floor(n / 10).',
      'Checking divisibility, parity (even/odd), or multi-branch conditions like Fizz Buzz.',
      'Testing number properties such as palindromes or step-by-step reductions to zero.',
    ],
    applications: [
      'Checksum validation for IDs, barcodes, and bank card digits',
      'Unit conversions and financial rounding calculations',
      'Basic game rules, counters, and numeric state machines',
    ],
    algorithmSteps: [
      'Handle simple formula or conditional problems directly with arithmetic and if/else branches.',
      'For digit problems, initialize accumulators (sum = 0, product = 1, or reversed = 0).',
      'While n > 0, extract the last digit via digit = n % 10.',
      'Update your accumulator using digit, then drop the last digit with n = Math.floor(n / 10).',
      'Return the final computed value or boolean comparison once the loop finishes.',
    ],
    complexity: {
      scope: 'Digit-extraction loop on an integer N (D = log10(N) digits)',
      best: 'O(1)',
      average: 'O(log10 N)',
      worst: 'O(log10 N)',
      space: 'O(1)',
    },
    visualWalkthrough: {
      title: 'Digit Extraction Loop',
      problemLabel: 'Subtract Product and Sum of Digits for n = 234',
      visualType: 'formula',
      inputSummary: 'n = 234 → Extract digits from right to left using % 10 and / 10',
      items: [2, 3, 4],
      indexStart: 0,
      finalOutput: 'Product (24) - Sum (9) = 15.',
      steps: [
        {
          label: 'Initial State',
          low: null,
          high: null,
          mid: null,
          foundIdx: null,
          discardedIndices: [],
          formulaBreakdown: 'n = 234 | product = 1 | sum = 0',
          arrow: { direction: 'none', text: 'Start extracting digits from right to left' },
          stateBadges: [
            { label: 'n', value: '234' },
            { label: 'product', value: '1' },
            { label: 'sum', value: '0' },
          ],
          explanation:
            'Initialize product = 1 and sum = 0 before processing each digit of n = 234.',
        },
        {
          label: 'Step 1',
          low: null,
          high: null,
          mid: 2,
          foundIdx: null,
          discardedIndices: [],
          formulaBreakdown: 'digit = 234 % 10 = 4 → product = 1 * 4 = 4, sum = 0 + 4 = 4, n = 23',
          arrow: { direction: 'left', text: 'Extract last digit 4, divide n by 10 → n = 23' },
          stateBadges: [
            { label: 'digit', value: '4' },
            { label: 'product', value: '4' },
            { label: 'sum', value: '4' },
          ],
          explanation:
            '234 % 10 gives 4. Multiply product by 4, add 4 to sum, and shrink n to 23.',
        },
        {
          label: 'Step 2',
          low: null,
          high: null,
          mid: 1,
          foundIdx: null,
          discardedIndices: [2],
          formulaBreakdown: 'digit = 23 % 10 = 3 → product = 4 * 3 = 12, sum = 4 + 3 = 7, n = 2',
          arrow: { direction: 'left', text: 'Extract digit 3, divide n by 10 → n = 2' },
          stateBadges: [
            { label: 'digit', value: '3' },
            { label: 'product', value: '12' },
            { label: 'sum', value: '7' },
          ],
          explanation:
            '23 % 10 gives 3. Update product = 12, sum = 7, and shrink n to 2.',
        },
        {
          label: 'Step 3',
          low: null,
          high: null,
          mid: 0,
          foundIdx: 0,
          discardedIndices: [1, 2],
          formulaBreakdown: 'digit = 2 % 10 = 2 → product = 24, sum = 9 → 24 - 9 = 15',
          arrow: { direction: 'found', text: 'n reaches 0 → Return 24 - 9 = 15!' },
          stateBadges: [
            { label: 'product', value: '24' },
            { label: 'sum', value: '9' },
            { label: 'result', value: '15' },
          ],
          explanation:
            '2 % 10 gives 2. Final product = 24, sum = 9, and difference = 24 - 9 = 15.',
        },
      ],
    },
  },
  {
    module: 2,
    code: 'MOD-2',
    name: BEGINNER_TOPICS[1].name,
    coreTopic: 'Loop Accumulation, Grid Sums & Step Simulation',
    definition:
      'Patterns and logic building train you to translate word rules into clean loops that track running sums, streaks, nested grid totals, and step counts.',
    whyToUse:
      'Almost every coding interview question relies on maintaining a loop invariant—such as a running total, current streak, or step counter—without losing track of state transitions.',
    whenToUse: [
      'Accumulating values across a 1D list or summing rows inside a 2D matrix.',
      'Tracking consecutive streaks (like Max Consecutive Ones) that reset on a condition.',
      'Simulating repeated state changes step by step until a base state is reached.',
    ],
    applications: [
      'Computing cumulative sales totals and leaderboard balances',
      'Detecting longest uptime streaks or consecutive sensor readings',
      'Step-by-step workflow and state simulation engines',
    ],
    algorithmSteps: [
      'Identify the state variables you need across iterations (runningSum, streak, maxVal, steps).',
      'Initialize state variables carefully before the loop starts.',
      'In each iteration, update the state according to the current element or rule.',
      'For 2D grids, sum each inner row with a nested loop and track the best row total.',
      'Return the accumulated array or final best counter after all iterations finish.',
    ],
    complexity: {
      scope: 'Single pass over N elements (or M × N grid)',
      best: 'O(N)',
      average: 'O(N)',
      worst: 'O(N)',
      space: 'O(1) auxiliary',
    },
    visualWalkthrough: {
      title: 'Running Accumulation Pattern',
      problemLabel: 'Compute Running Sum of [1, 2, 3, 4]',
      visualType: 'prefix',
      inputSummary: 'nums = [1, 2, 3, 4] → runningSum[i] = runningSum[i - 1] + nums[i]',
      rawItems: [1, 2, 3, 4],
      items: [1, 3, 6, 10],
      indexStart: 0,
      finalOutput: 'Running sum array = [1, 3, 6, 10].',
      steps: [
        {
          label: 'Initial State',
          low: 0,
          high: 3,
          mid: null,
          foundIdx: null,
          discardedIndices: [],
          arrow: { direction: 'none', text: 'Start at index 0 with runningTotal = 0' },
          stateBadges: [
            { label: 'index', value: '0' },
            { label: 'runningTotal', value: '0' },
          ],
          explanation:
            'We accumulate each element left to right so index i stores the sum of nums[0..i].',
        },
        {
          label: 'Step 1',
          low: 0,
          high: 3,
          mid: 1,
          foundIdx: null,
          discardedIndices: [],
          arrow: { direction: 'right', text: 'prefix[1] = prefix[0] (1) + nums[1] (2) = 3' },
          stateBadges: [
            { label: 'i', value: '1' },
            { label: 'nums[1]', value: '2' },
            { label: 'prefix[1]', value: '3' },
          ],
          explanation:
            'Add nums[1] = 2 to the previous running sum 1 to get prefix[1] = 3.',
        },
        {
          label: 'Step 2',
          low: 0,
          high: 3,
          mid: 3,
          foundIdx: 3,
          discardedIndices: [],
          arrow: { direction: 'found', text: 'prefix[2] = 6, prefix[3] = 10 → Complete!' },
          stateBadges: [
            { label: 'prefix[2]', value: '6' },
            { label: 'prefix[3]', value: '10' },
          ],
          explanation:
            'Continue adding nums[2] = 3 (total 6) and nums[3] = 4 (total 10) to complete [1, 3, 6, 10].',
        },
      ],
    },
  },
  {
    module: 3,
    code: 'MOD-3',
    name: BEGINNER_TOPICS[2].name,
    coreTopic: 'Greedy Single-Pass Tracking, XOR & Carry Arithmetic',
    definition:
      'Basic problem-solving challenges combine classic foundational tricks—such as tracking the best minimum seen so far, canceling pairs with XOR, and handling digit carries.',
    whyToUse:
      'A naive nested loop takes O(N^2) time. Recognizing simple structural invariants like running minimum, Gauss sum, or XOR reduces solutions to a single O(N) pass.',
    whenToUse: [
      'Maximizing profit between an earlier buy price and a later sell price.',
      'Finding a single unpaired or missing number using XOR or N*(N+1)/2.',
      'Propagating carries from right to left across a digit array.',
    ],
    applications: [
      'Financial time-series profit analysis and peak-dip scanning',
      'Parity error detection and missing packet ID recovery',
      'Arbitrary-precision big-integer addition in software libraries',
    ],
    algorithmSteps: [
      'Scan the problem for an O(N) invariant instead of trying all pairs.',
      'For stock profit, track minPrice seen so far and update maxProfit = max(maxProfit, price - minPrice).',
      'For unique/missing elements, XOR all values (duplicates cancel out: x ^ x = 0).',
      'For majority element or carry arithmetic, track candidate votes or propagate carry backwards.',
    ],
    complexity: {
      scope: 'Single-pass linear scan over N elements',
      best: 'O(N)',
      average: 'O(N)',
      worst: 'O(N)',
      space: 'O(1)',
    },
    visualWalkthrough: {
      title: 'Running Minimum & Max Profit',
      problemLabel: 'Best Time to Buy and Sell Stock: prices = [7, 1, 5, 3, 6, 4]',
      visualType: 'array',
      inputSummary: 'prices = [7, 1, 5, 3, 6, 4] → Track lowest buy price and best sell profit',
      items: [7, 1, 5, 3, 6, 4],
      indexStart: 0,
      finalOutput: 'Maximum profit = 5 (buy at 1 on day 1, sell at 6 on day 4).',
      steps: [
        {
          label: 'Day 0-1',
          low: 1,
          high: null,
          mid: 1,
          foundIdx: null,
          discardedIndices: [0],
          arrow: { direction: 'right', text: 'New lowest buy price = 1 at day 1' },
          stateBadges: [
            { label: 'minPrice', value: '1' },
            { label: 'maxProfit', value: '0' },
          ],
          explanation:
            'Price drops from 7 to 1 on day 1, so update minPrice = 1.',
        },
        {
          label: 'Day 2',
          low: 1,
          high: 2,
          mid: 2,
          foundIdx: null,
          discardedIndices: [0],
          arrow: { direction: 'right', text: 'Sell at 5 → profit = 5 - 1 = 4' },
          stateBadges: [
            { label: 'minPrice', value: '1' },
            { label: 'maxProfit', value: '4' },
          ],
          explanation:
            'On day 2 price is 5, yielding profit 5 - 1 = 4. Update maxProfit = 4.',
        },
        {
          label: 'Day 4',
          low: 1,
          high: 4,
          mid: 4,
          foundIdx: 4,
          discardedIndices: [0],
          arrow: { direction: 'found', text: 'Sell at 6 → Best profit = 6 - 1 = 5!' },
          stateBadges: [
            { label: 'minPrice', value: '1' },
            { label: 'maxProfit', value: '5' },
          ],
          explanation:
            'On day 4 price is 6, yielding 6 - 1 = 5. Day 5 (4) gives 3, so final maxProfit = 5.',
        },
      ],
    },
  },
  {
    module: 4,
    code: 'MOD-4',
    name: BEGINNER_TOPICS[3].name,
    coreTopic: 'Indexing, In-Place Two Pointers & Reverse Merging',
    definition:
      'Arrays store contiguous sequences of values with O(1) index access, supporting in-place swaps, duplicate checks, prefix updates, and sorted merges.',
    whyToUse:
      'Understanding write-pointers and reverse two-pointer traversal lets you rearrange or merge arrays in-place in O(N) time with O(1) extra space.',
    whenToUse: [
      'Moving target elements (like non-zeroes) to the front while preserving order.',
      'Merging two sorted arrays from the back so existing values are not overwritten.',
      'Iterating row-by-row over 2D arrays or propagating carries in digit arrays.',
    ],
    applications: [
      'In-memory buffers, image pixel rows, and tabular datasets',
      'Database merge-sort runs and stream compaction',
      'Ledger balances and prefix-sum analytics',
    ],
    algorithmSteps: [
      'Use a read index i and a write pointer k for in-place array compaction (e.g., Move Zeroes).',
      'When nums[i] satisfies the keep condition, swap or assign nums[k] = nums[i] and advance k.',
      'For merging two sorted arrays with trailing buffer space, start pointers at the ends and write largest-first.',
      'Use a set or hash map when checking for duplicates in O(N) time.',
    ],
    complexity: {
      scope: 'In-place two-pointer scan over an array of N elements',
      best: 'O(N)',
      average: 'O(N)',
      worst: 'O(N)',
      space: 'O(1)',
    },
    visualWalkthrough: {
      title: 'Two-Pointer In-Place Write',
      problemLabel: 'Move Zeroes in [0, 1, 0, 3, 12]',
      visualType: 'array',
      inputSummary: 'nums = [0, 1, 0, 3, 12] → Compact non-zero values to the front',
      items: [0, 1, 0, 3, 12],
      indexStart: 0,
      finalOutput: 'Result array = [1, 3, 12, 0, 0].',
      steps: [
        {
          label: 'Initial State',
          low: 0,
          high: null,
          mid: 0,
          foundIdx: null,
          discardedIndices: [],
          arrow: { direction: 'none', text: 'write = 0, scan i = 0 (value 0 → skip)' },
          stateBadges: [
            { label: 'write (LOW)', value: '0' },
            { label: 'read (MID)', value: '0' },
          ],
          explanation:
            'Both pointers start at index 0. Since nums[0] is 0, write stays at 0 and read advances.',
        },
        {
          label: 'Swap Non-Zero 1',
          low: 0,
          high: null,
          mid: 1,
          foundIdx: null,
          discardedIndices: [],
          arrow: { direction: 'right', text: 'nums[1] = 1 != 0 → Swap with write=0, write=1' },
          stateBadges: [
            { label: 'array', value: '[1, 0, 0, 3, 12]' },
            { label: 'write', value: '1' },
          ],
          explanation:
            'Non-zero 1 moves to index 0, and write pointer advances to 1.',
        },
        {
          label: 'All Non-Zeroes Placed',
          low: 3,
          high: 4,
          mid: 4,
          foundIdx: 2,
          discardedIndices: [3, 4],
          arrow: { direction: 'found', text: '3 and 12 placed at indices 1 & 2 → [1, 3, 12, 0, 0]!' },
          stateBadges: [
            { label: 'array', value: '[1, 3, 12, 0, 0]' },
            { label: 'write', value: '3' },
          ],
          explanation:
            'After placing 3 at index 1 and 12 at index 2, all zeroes naturally sit at the end.',
        },
      ],
    },
  },
  {
    module: 5,
    code: 'MOD-5',
    name: BEGINNER_TOPICS[4].name,
    coreTopic: 'Character Operations, Two-Pointer Palindromes & Frequency Checks',
    definition:
      'Strings are sequences of characters supporting reverse scanning, ASCII/case normalization, two-pointer palindrome checks, and character counting.',
    whyToUse:
      'String parsing and validation appear constantly in real applications and coding interviews; learning two pointers and 26-letter frequency arrays solves them cleanly in linear time.',
    whenToUse: [
      'Reversing characters or checking palindromes by comparing left and right pointers inward.',
      'Scanning backwards from the end of a string to measure the last word without splitting.',
      'Comparing two strings for anagrams or finding the first non-repeating character.',
    ],
    applications: [
      'Input sanitization, username normalization, and palindrome/symmetry checks',
      'Autocomplete prefix matching across search suggestions',
      'Spell-checkers, anagram solvers, and log text parsers',
    ],
    algorithmSteps: [
      'For two-pointer string checks, set left = 0 and right = s.length - 1.',
      'Move left forward and right backward while skipping non-alphanumeric chars if needed.',
      'Compare normalized lowercase characters at left and right until pointers meet.',
      'For frequency checks (anagram / unique char), count each character in a 26-slot array or map.',
    ],
    complexity: {
      scope: 'Two-pointer scan on a string of length N',
      best: 'O(1)',
      average: 'O(N)',
      worst: 'O(N)',
      space: 'O(1) for in-place / two-pointer checks',
    },
    visualWalkthrough: {
      title: 'Two-Pointer Palindrome Check',
      problemLabel: 'Check if "RACECAR" is a Valid Palindrome',
      visualType: 'array',
      inputSummary: 's = ["R", "A", "C", "E", "C", "A", "R"] → Compare inward from both ends',
      items: ['R', 'A', 'C', 'E', 'C', 'A', 'R'],
      indexStart: 0,
      finalOutput: 'All mirrored characters match → True (Valid Palindrome).',
      steps: [
        {
          label: 'Initial Ends',
          low: 0,
          high: 6,
          mid: null,
          foundIdx: null,
          discardedIndices: [],
          arrow: { direction: 'none', text: 's[0] === s[6] ("R" === "R") → Match, move inward' },
          stateBadges: [
            { label: 'left', value: '0 (R)' },
            { label: 'right', value: '6 (R)' },
          ],
          explanation:
            'Outer characters at index 0 and 6 are both "R". Advance left = 1 and right = 5.',
        },
        {
          label: 'Inner Pairs',
          low: 1,
          high: 5,
          mid: null,
          foundIdx: null,
          discardedIndices: [0, 6],
          arrow: { direction: 'right', text: '"A" === "A" and "C" === "C" → Keep shrinking' },
          stateBadges: [
            { label: 'left', value: '1..2' },
            { label: 'right', value: '5..4' },
          ],
          explanation:
            'Pairs (1, 5) = ("A", "A") and (2, 4) = ("C", "C") both match cleanly.',
        },
        {
          label: 'Pointers Meet',
          low: 3,
          high: 3,
          mid: 3,
          foundIdx: 3,
          discardedIndices: [0, 1, 2, 4, 5, 6],
          arrow: { direction: 'found', text: 'left === right at center "E" → Valid Palindrome!' },
          stateBadges: [
            { label: 'center', value: '3 (E)' },
            { label: 'valid', value: 'true' },
          ],
          explanation:
            'Pointers meet at index 3 ("E") with zero mismatches, confirming "RACECAR" is a palindrome.',
        },
      ],
    },
  },
  {
    module: 6,
    code: 'MOD-6',
    name: BEGINNER_TOPICS[5].name,
    coreTopic: 'Introductory Binary Search & Sorted Array Comparison',
    definition:
      'Searching and sorting introduce how ordered arrays enable O(log N) binary search lookups and efficient two-pointer or sorted-order comparisons.',
    whyToUse:
      'Sorting data or exploiting an already-sorted array turns slow O(N) scans into O(log N) searches and simple O(N) two-pointer merges.',
    whenToUse: [
      'Locating a target value or its insertion index in a sorted array.',
      'Approximating integer square roots over a monotonic numeric range [0..x].',
      'Comparing an unsorted array against its sorted copy or squaring a sorted array from both ends.',
    ],
    applications: [
      'Dictionary and phonebook lookups over sorted records',
      'Ranking, leaderboard sorting, and out-of-order position auditing',
      'Merging sorted sensor streams with two pointers',
    ],
    algorithmSteps: [
      'For sorted lookups, initialize low = 0 and high = nums.length - 1.',
      'Check mid = low + Math.floor((high - low) / 2) and discard half the range each step.',
      'For squares of a sorted array, compare |nums[left]| vs |nums[right]| and place the larger square at the back.',
      'For order-mismatch checks (Height Checker), compare nums against sorted(nums).',
    ],
    complexity: {
      scope: 'Binary search O(log N) / Sorting comparison O(N log N)',
      best: 'O(1)',
      average: 'O(log N) / O(N log N)',
      worst: 'O(log N) / O(N log N)',
      space: 'O(1) for binary search',
    },
    visualWalkthrough: {
      title: 'Search Insert Position',
      problemLabel: 'Find Target or Insertion Index for target = 5 in [1, 3, 5, 6]',
      visualType: 'array',
      inputSummary: 'nums = [1, 3, 5, 6], Target = 5',
      items: [1, 3, 5, 6],
      indexStart: 0,
      finalOutput: 'Target 5 found at index 2.',
      steps: [
        {
          label: 'Initial State',
          low: 0,
          high: 3,
          mid: null,
          foundIdx: null,
          discardedIndices: [],
          arrow: { direction: 'none', text: 'Search sorted indices [0..3]' },
          stateBadges: [
            { label: 'low', value: '0' },
            { label: 'high', value: '3' },
            { label: 'target', value: '5' },
          ],
          explanation:
            'Start with pointers at low = 0 and high = 3.',
        },
        {
          label: 'Step 1',
          low: 0,
          high: 3,
          mid: 1,
          foundIdx: null,
          discardedIndices: [0, 1],
          arrow: { direction: 'right', text: 'nums[1] = 3 < 5 → Move right (low = 2)' },
          stateBadges: [
            { label: 'mid', value: '1' },
            { label: 'nums[1]', value: '3' },
          ],
          explanation:
            'mid = 1 holds 3 < 5, so discard [0..1] and set low = 2.',
        },
        {
          label: 'Step 2',
          low: 2,
          high: 3,
          mid: 2,
          foundIdx: 2,
          discardedIndices: [0, 1, 3],
          arrow: { direction: 'found', text: 'nums[2] === 5 → Return index 2!' },
          stateBadges: [
            { label: 'mid', value: '2' },
            { label: 'nums[2]', value: '5' },
          ],
          explanation:
            'mid = 2 holds 5 === target, returning index 2.',
        },
      ],
    },
  },
  {
    module: 7,
    code: 'MOD-7',
    name: BEGINNER_TOPICS[6].name,
    coreTopic: 'Frequency Maps, Hash Sets & O(1) Complement Lookups',
    definition:
      'Hash maps and hash sets store key-value pairs or unique elements to provide average O(1) membership checks, frequency counts, and index lookups.',
    whyToUse:
      'Replacing nested search loops with a hash map drops quadratic O(N^2) algorithms (like Two Sum or array intersections) down to linear O(N) time.',
    whenToUse: [
      'Finding two numbers that sum to a target by storing seen value → index pairs.',
      'Counting character or integer frequencies (Ransom Note, Unique Occurrences).',
      'Computing unique or multiset intersections between two arrays.',
    ],
    applications: [
      'Database hash joins and in-memory caching tables',
      'Counting word/event frequencies in analytics pipelines',
      'Deduplicating IDs and computing set intersections rapidly',
    ],
    algorithmSteps: [
      'Create an empty hash map or hash set.',
      'For complement problems (Two Sum), compute need = target - nums[i] and check if need is already in the map.',
      'If not found, insert nums[i] -> i into the map and continue.',
      'For frequency problems, increment counts in the map on pass 1 and decrement or verify on pass 2.',
    ],
    complexity: {
      scope: 'Hash map single/two-pass over N elements',
      best: 'O(N)',
      average: 'O(N)',
      worst: 'O(N)',
      space: 'O(N)',
    },
    visualWalkthrough: {
      title: 'Hash Map Complement Lookup',
      problemLabel: 'Two Sum: Find Indices Summing to Target = 9 in [2, 7, 11, 15]',
      visualType: 'array',
      inputSummary: 'nums = [2, 7, 11, 15], Target = 9 → seen = {}',
      items: [2, 7, 11, 15],
      indexStart: 0,
      finalOutput: 'Indices [0, 1] because 2 + 7 = 9.',
      steps: [
        {
          label: 'Index 0',
          low: 0,
          high: null,
          mid: 0,
          foundIdx: null,
          discardedIndices: [],
          arrow: { direction: 'right', text: 'Need 9 - 2 = 7 (not in map) → Store {2: 0}' },
          stateBadges: [
            { label: 'num', value: '2' },
            { label: 'need', value: '7' },
            { label: 'seen', value: '{2:0}' },
          ],
          explanation:
            'At index 0, complement 7 is not in seen yet, so store value 2 with index 0.',
        },
        {
          label: 'Index 1',
          low: 0,
          high: 1,
          mid: 1,
          foundIdx: 1,
          discardedIndices: [2, 3],
          arrow: { direction: 'found', text: 'Need 9 - 7 = 2 → Found 2 at index 0! Return [0, 1]' },
          stateBadges: [
            { label: 'num', value: '7' },
            { label: 'need', value: '2 (hit!)' },
            { label: 'result', value: '[0, 1]' },
          ],
          explanation:
            'At index 1, complement 9 - 7 = 2 exists in seen at index 0. Return [0, 1] in O(1) lookup time.',
        },
      ],
    },
  },
  {
    module: 8,
    code: 'MOD-8',
    name: BEGINNER_TOPICS[7].name,
    coreTopic: 'Base Cases, Recursive Transitions & Divide-and-Shrink',
    definition:
      'Basic recursion solves a problem by breaking it down into smaller identical subproblems until reaching a clear stopping condition called the base case.',
    whyToUse:
      'Thinking recursively teaches how call stacks, state transitions, and recurrence relations work—essential prerequisites for trees, graphs, backtracking, and dynamic programming.',
    whenToUse: [
      'A problem is naturally defined in terms of smaller inputs: F(n) = F(n - 1) + F(n - 2).',
      'Repeatedly shrinking an input (n / 2, n / 3, or inward string pointers left + 1, right - 1).',
      'Building intuition for base cases and recursive return values.',
    ],
    applications: [
      'Directory tree traversal and hierarchical JSON/DOM parsing',
      'Divide-and-conquer algorithms (Merge Sort, Quick Sort, Binary Search)',
      'Combinatorial search, backtracking, and dynamic programming',
    ],
    algorithmSteps: [
      'Define the base case(s) first so the recursion always terminates safely (e.g., n <= 1 or left >= right).',
      'Express the current step in terms of one or more smaller subproblem calls.',
      'Ensure each recursive call moves strictly closer to the base case (e.g., n - 1 or n / 2).',
      'Combine or return the subproblem result (with memoization if subproblems repeat).',
    ],
    complexity: {
      scope: 'Recursive division O(log N) / Memoized recurrence O(N)',
      best: 'O(1)',
      average: 'O(log N) / O(N)',
      worst: 'O(2^N) naive / O(N) memoized',
      space: 'O(N) or O(log N) call stack',
    },
    visualWalkthrough: {
      title: 'Recursive Sequence Evaluation',
      problemLabel: 'Compute Fibonacci Sequence F(0)..F(4) with F(n) = F(n-1) + F(n-2)',
      visualType: 'formula',
      inputSummary: 'Base cases F(0) = 0, F(1) = 1 → Compute F(4)',
      items: [0, 1, 1, 2, 3],
      indexStart: 0,
      finalOutput: 'F(4) = 3 (0, 1, 1, 2, 3).',
      steps: [
        {
          label: 'Base Cases',
          low: 0,
          high: 1,
          mid: null,
          foundIdx: null,
          discardedIndices: [],
          formulaBreakdown: 'Base Cases: F(0) = 0, F(1) = 1',
          arrow: { direction: 'none', text: 'Stop recursion immediately when n <= 1' },
          stateBadges: [
            { label: 'F(0)', value: '0' },
            { label: 'F(1)', value: '1' },
          ],
          explanation:
            'Every recursive function starts with base cases so calls never loop infinitely.',
        },
        {
          label: 'F(2) & F(3)',
          low: null,
          high: null,
          mid: 2,
          foundIdx: null,
          discardedIndices: [],
          formulaBreakdown: 'F(2) = F(1) + F(0) = 1 + 0 = 1 | F(3) = F(2) + F(1) = 1 + 1 = 2',
          arrow: { direction: 'right', text: 'Combine returned subproblem results upward' },
          stateBadges: [
            { label: 'F(2)', value: '1' },
            { label: 'F(3)', value: '2' },
          ],
          explanation:
            'Subproblems return F(2) = 1 and F(3) = 2 back up the call stack.',
        },
        {
          label: 'Final F(4)',
          low: null,
          high: null,
          mid: 4,
          foundIdx: 4,
          discardedIndices: [],
          formulaBreakdown: 'F(4) = F(3) + F(2) = 2 + 1 = 3',
          arrow: { direction: 'found', text: 'F(4) = 3 returned to caller!' },
          stateBadges: [
            { label: 'F(3)', value: '2' },
            { label: 'F(2)', value: '1' },
            { label: 'F(4)', value: '3' },
          ],
          explanation:
            'Combining F(3) + F(2) produces F(4) = 3.',
        },
      ],
    },
  },
];
