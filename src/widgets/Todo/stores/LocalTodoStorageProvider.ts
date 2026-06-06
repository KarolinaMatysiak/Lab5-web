import type { TodoItem, TodoStorageProvider } from "../todo";

export class LocalTodoStorageProvider implements TodoStorageProvider {
    loadItems() {
        const rawItems = localStorage.getItem('TodoItems');
        const items: TodoItem[] = rawItems ? JSON.parse(rawItems) : [];

        return Promise.resolve(items)
    };
    updateItem(item: TodoItem) {
        return this.loadItems().then(items => {
            const updateIndex = items.findIndex(i => i.id === item.id);
            items[updateIndex] = item;
            return this.saveItems(items)
                .then(() => item)
        })
    };
    createItem(item: TodoItem) {
        return this.loadItems().then(items => {
            items.push(item)
            this.saveItems(items)
            return item;
        });
    };
    saveItems(items: TodoItem[]) {
        localStorage.setItem('TodoItems', JSON.stringify(items))
        return Promise.resolve(items)
    };
    deleteItem(id: string) {
        return this.loadItems().then(items => {
            const deleteIndex = items.findIndex(i => i.id === id);
            items.splice(deleteIndex);

            return items
        })
            .then(items => this.saveItems(items))
            .then(() => { })
    }
}