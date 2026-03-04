/**
 * Priority Queue implementation using a binary min-heap.
 * Used by A*, IDA*, Beam Search.
 *
 * Time Complexity: O(log n) insert/extract, O(1) peek
 * Space Complexity: O(n)
 */
export class PriorityQueue<T> {
  private heap: Array<{ item: T; priority: number }> = [];

  get size(): number {
    return this.heap.length;
  }

  isEmpty(): boolean {
    return this.heap.length === 0;
  }

  /**
   * Insert an item with a priority
   * @param item - the item to insert
   * @param priority - lower = higher priority (min-heap)
   */
  enqueue(item: T, priority: number): void {
    this.heap.push({ item, priority });
    this.bubbleUp(this.heap.length - 1);
  }

  /**
   * Remove and return the item with lowest priority value
   */
  dequeue(): T | undefined {
    if (this.heap.length === 0) return undefined;
    const top = this.heap[0].item;
    const last = this.heap.pop()!;
    if (this.heap.length > 0) {
      this.heap[0] = last;
      this.sinkDown(0);
    }
    return top;
  }

  /**
   * Peek at the item with lowest priority without removing it
   */
  peek(): T | undefined {
    return this.heap[0]?.item;
  }

  peekPriority(): number | undefined {
    return this.heap[0]?.priority;
  }

  /**
   * Convert heap contents to an array (unsorted)
   */
  toArray(): T[] {
    return this.heap.map(h => h.item);
  }

  /**
   * Check if an item exists (using equality)
   */
  has(predicate: (item: T) => boolean): boolean {
    return this.heap.some(h => predicate(h.item));
  }

  /**
   * Update priority of an existing item (O(n) scan + re-heapify)
   */
  updatePriority(predicate: (item: T) => boolean, newPriority: number): void {
    const idx = this.heap.findIndex(h => predicate(h.item));
    if (idx !== -1) {
      this.heap[idx].priority = newPriority;
      this.bubbleUp(idx);
      this.sinkDown(idx);
    }
  }

  private bubbleUp(i: number): void {
    while (i > 0) {
      const parent = Math.floor((i - 1) / 2);
      if (this.heap[parent].priority <= this.heap[i].priority) break;
      [this.heap[parent], this.heap[i]] = [this.heap[i], this.heap[parent]];
      i = parent;
    }
  }

  private sinkDown(i: number): void {
    const n = this.heap.length;
    while (true) {
      let smallest = i;
      const l = 2 * i + 1;
      const r = 2 * i + 2;
      if (l < n && this.heap[l].priority < this.heap[smallest].priority) smallest = l;
      if (r < n && this.heap[r].priority < this.heap[smallest].priority) smallest = r;
      if (smallest === i) break;
      [this.heap[smallest], this.heap[i]] = [this.heap[i], this.heap[smallest]];
      i = smallest;
    }
  }
}
