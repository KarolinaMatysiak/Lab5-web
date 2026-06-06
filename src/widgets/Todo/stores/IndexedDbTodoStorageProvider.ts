import Dexie, { type Table } from "dexie";
import type { TodoItem, TodoStorageProvider } from "../todo";

export class IndexedDbTodoStorageProvider implements TodoStorageProvider {
    private db = new Dexie("TodoDatabase");
    private items!: Table<TodoItem, string>

    constructor() {
        this.db.version(1).stores({
            'todos': '++id'
        })
        this.items = this.db.table('todos');
    }

    async loadItems() {
        const items: TodoItem[] = await this.items.toArray();

        return items
    };
    async updateItem(item: TodoItem) {
        await this.items.update(item.id, item)
        return item;
    };
    async createItem(item: TodoItem) {
        await this.items.add(item)
        return item;
    };

    async saveItems(_items: TodoItem[]) {
        // NOT Implemented
        throw new Error("Not implemented!");
        return [];
    };
    async deleteItem(id: string) {
        await this.items.delete(id);
    }
}