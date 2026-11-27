export class SerializedSaveQueue<T> {
  private latestValue: T | null = null;
  private drainPromise: Promise<void> | null = null;

  public constructor(private readonly save: (value: T) => Promise<void>) {}

  public enqueue(value: T): Promise<void> {
    this.latestValue = value;

    if (this.drainPromise === null) {
      this.drainPromise = this.drain().finally(() => {
        this.drainPromise = null;
      });
    }

    return this.drainPromise;
  }

  public cancel(): Promise<void> {
    this.latestValue = null;
    return this.drainPromise ?? Promise.resolve();
  }

  private async drain(): Promise<void> {
    while (this.latestValue !== null) {
      const value = this.latestValue;
      this.latestValue = null;
      await this.save(value);
    }
  }
}
