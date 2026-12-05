1. Two Sum
Problem

Find indices of two numbers that add up to target.

Optimal Solution
JavaScript
function twoSum(nums, target) {
    const map = new Map();

    for (let i = 0; i < nums.length; i++) {
        const complement = target - nums[i];

        if (map.has(complement)) {
            return [map.get(complement), i];
        }

        map.set(nums[i], i);
    }

    return [];
}

Time: O(n) Space: O(n)

2. Contains Duplicate
JavaScript
function containsDuplicate(nums) {
    return new Set(nums).size !== nums.length;
}
Time: O(n)

3. Valid Anagram
JavaScript
function isAnagram(s, t) {
    if (s.length !== t.length) return false;

    const map = {};

    for (const char of s) {
        map[char] = (map[char] || 0) + 1;
    }

    for (const char of t) {
        if (!map[char]) return false;
        map[char]--;
    }

    return true;
}
4. Valid Parentheses

Reported by candidates.

JavaScript
function isValid(s) {
    const stack = [];
    const pairs = {
        ')': '(',
        '}': '{',
        ']': '['
    };

    for (const ch of s) {
        if ("([{".includes(ch)) {
            stack.push(ch);
        } else {
            if (stack.pop() !== pairs[ch]) {
                return false;
            }
        }
    }

    return stack.length === 0;
}
5. Best Time To Buy And Sell Stock

Frequently reported JPMorgan style question.

JavaScript
function maxProfit(prices) {
    let minPrice = Infinity;
    let profit = 0;

    for (const price of prices) {
        minPrice = Math.min(minPrice, price);
        profit = Math.max(profit, price - minPrice);
    }

    return profit;
}
6. Maximum Subarray (Kadane)
JavaScript
function maxSubArray(nums) {
    let current = nums[0];
    let max = nums[0];

    for (let i = 1; i < nums.length; i++) {
        current = Math.max(nums[i], current + nums[i]);
        max = Math.max(max, current);
    }

    return max;
}
7. Missing Number

Appears frequently in OA discussions.

JavaScript
function missingNumber(nums) {
    const n = nums.length;
    const expected = (n * (n + 1)) / 2;
    const actual = nums.reduce((a, b) => a + b, 0);

    return expected - actual;
}
8. Move Zeroes
JavaScript
function moveZeroes(nums) {
    let left = 0;

    for (let right = 0; right < nums.length; right++) {
        if (nums[right] !== 0) {
            [nums[left], nums[right]] =
            [nums[right], nums[left]];
            left++;
        }
    }

    return nums;
}
9. Longest Substring Without Repeating Characters
JavaScript
function lengthOfLongestSubstring(s) {
    let left = 0;
    let max = 0;
    const set = new Set();

    for (let right = 0; right < s.length; right++) {

        while (set.has(s[right])) {
            set.delete(s[left]);
            left++;
        }

        set.add(s[right]);
        max = Math.max(max, right - left + 1);
    }

    return max;

}

10. Group Anagrams
JavaScript
function groupAnagrams(strs) {
    const map = new Map();

    for (const word of strs) {
        const key = word.split('').sort().join('');

        if (!map.has(key)) {
            map.set(key, []);
        }

        map.get(key).push(word);
    }

    return [...map.values()];
}

11. Merge Intervals
JavaScript
ffunction merge(intervals) {

    intervals.sort((a,b) => a[0]-b[0]);

    const result = [intervals[0]];

    for (let i=1;i<intervals.length;i++) {

        const prev = result[result.length-1];
        const curr = intervals[i];

        if(curr[0] <= prev[1]) {
            prev[1] = Math.max(prev[1], curr[1]);
        } else {
            result.push(curr);
        }
    }

    return result;
}

12. Binary Search
JavaScript
function search(nums, target) {

    let left = 0;
    let right = nums.length - 1;

    while(left <= right){

        const mid = Math.floor((left + right) / 2);

        if(nums[mid] === target)
            return mid;

        if(nums[mid] < target)
            left = mid + 1;
        else
            right = mid - 1;
    }

    return -1;
}

13. Reverse Linked List

Reported frequently.

JavaScript
function reverseList(head) {

    let prev = null;
    let curr = head;

    while(curr){
        const next = curr.next;
        curr.next = prev;
        prev = curr;
        curr = next;
    }

    return prev;
}
14. Merge Two Sorted Lists
JavaScript
function mergeTwoLists(l1, l2) {

    const dummy = {next:null};
    let current = dummy;

    while(l1 && l2){

        if(l1.val < l2.val){
            current.next = l1;
            l1 = l1.next;
        }else{
            current.next = l2;
            l2 = l2.next;
        }

        current = current.next;
    }

    current.next = l1 || l2;

    return dummy.next;
}

15. Maximum Depth Of Binary Tree
JavaScript
function maxDepth(root) {

    if(!root)
        return 0;

    return 1 + Math.max(
        maxDepth(root.left),
        maxDepth(root.right)
    );
}
16. Level Order Traversal
JavaScript
function levelOrder(root) {

    if(!root)
        return [];

    const queue = [root];
    const result = [];

    while(queue.length){

        const size = queue.length;
        const level = [];

        for(let i=0;i<size;i++){

            const node = queue.shift();

            level.push(node.val);

            if(node.left)
                queue.push(node.left);

            if(node.right)
                queue.push(node.right);
        }

        result.push(level);
    }

    return result;
}

17. Number Of Islands
JavaScript
function numIslands(grid) {

    let count = 0;

    function dfs(r,c){

        if(
            r < 0 ||
            c < 0 ||
            r >= grid.length ||
            c >= grid[0].length ||
            grid[r][c] === '0'
        ){
            return;
        }

        grid[r][c] = '0';

        dfs(r+1,c);
        dfs(r-1,c);
        dfs(r,c+1);
        dfs(r,c-1);
    }

    for(let r=0;r<grid.length;r++){
        for(let c=0;c<grid[0].length;c++){

            if(grid[r][c] === '1'){
                count++;
                dfs(r,c);
            }
        }
    }

    return count;
}

18. Climbing Stairs
JavaScript
function climbStairs(n){

    let a = 1;
    let b = 1;

    for(let i=0;i<n-1;i++){

        const temp = a;

        a = a + b;
        b = temp;
    }

    return a;
}
19. House Robber
JavaScript
function rob(nums){

    let rob1 = 0;
    let rob2 = 0;

    for(const n of nums){

        const temp = Math.max(
            n + rob1,
            rob2
        );

        rob1 = rob2;
        rob2 = temp;
    }

    return rob2;
}
20. Kth Largest Element
JavaScript
function findKthLargest(nums, k){

    nums.sort((a,b)=>b-a);

    return nums[k-1];
}
Must-do Top 10 For JPMorgan

If you have only 2-3 days before the interview, focus on:

Two Sum
Valid Parentheses
Best Time To Buy/Sell Stock
Longest Substring Without Repeating Characters
Missing Number
Merge Intervals
Binary Search
Reverse Linked List
Maximum Depth of Binary Tree
Number Of Islands
