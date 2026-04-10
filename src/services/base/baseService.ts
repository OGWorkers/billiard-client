export type EntityWithId = {
  id: string | number;
};

export class BaseService<TEntity extends EntityWithId> {
  protected readonly items: TEntity[];

  constructor(initialItems: TEntity[] = []) {
    this.items = [...initialItems];
  }

  getAll(): TEntity[] {
    return [...this.items];
  }

  getById(id: string | number): TEntity | null {
    return this.items.find((item) => item.id === id) ?? null;
  }

  create(item: TEntity): TEntity {
    this.items.push(item);
    return item;
  }
}
