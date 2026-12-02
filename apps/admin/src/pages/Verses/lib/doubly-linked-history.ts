export type HistoryNode<T> = {
  value: T;
  label?: string;
  prev: HistoryNode<T> | null;
  next: HistoryNode<T> | null;
};

export class DoublyLinkedHistoryList<T> {
  private head: HistoryNode<T> | null = null;

  private tail: HistoryNode<T> | null = null;

  private current: HistoryNode<T> | null = null;

  private count = 0;

  constructor(private readonly maxSize: number) {}

  reset(value: T, label?: string): void {
    const node: HistoryNode<T> = {
      value,
      label,
      prev: null,
      next: null,
    };

    this.head = node;
    this.tail = node;
    this.current = node;
    this.count = 1;
  }

  push(value: T, label?: string): void {
    if (!this.current) {
      this.reset(value, label);
      return;
    }

    let node = this.current.next;
    while (node) {
      this.count -= 1;
      node = node.next;
    }

    this.current.next = null;
    this.tail = this.current;

    const nextNode: HistoryNode<T> = {
      value,
      label,
      prev: this.current,
      next: null,
    };

    this.current.next = nextNode;
    this.current = nextNode;
    this.tail = nextNode;
    this.count += 1;

    this.trimToMaxSize();
  }

  undo(): T | null {
    if (!this.current?.prev) {
      return null;
    }

    this.current = this.current.prev;
    return this.current.value;
  }

  redo(): T | null {
    if (!this.current?.next) {
      return null;
    }

    this.current = this.current.next;
    return this.current.value;
  }

  canUndo(): boolean {
    return this.current?.prev != null;
  }

  canRedo(): boolean {
    return this.current?.next != null;
  }

  getCurrentLabel(): string | undefined {
    return this.current?.label;
  }

  peekNextLabel(): string | undefined {
    return this.current?.next?.label;
  }

  private trimToMaxSize(): void {
    while (this.count > this.maxSize && this.head?.next) {
      this.head = this.head.next;
      this.head.prev = null;
      this.count -= 1;
    }
  }
}
