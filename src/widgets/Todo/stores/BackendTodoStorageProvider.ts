import { TodoBackend } from "../../../backend/TodoBackend";
import type { ListItemDTO, UserCredentials } from "../../../backend/TodoBackendBase";
import type { TodoItem, TodoStorageProvider } from "../todo";

export class BackendStorageProvider implements TodoStorageProvider {
    private api: TodoBackend
    onUnauthenticated?: () => void;

    constructor(url: string) {
        this.api = new TodoBackend(url);
        this.api.onUnauthenticated = () => {
            this.onUnauthenticated?.();
        }

        (window as any).backendApi = this.api;
    }
    async connect(credentials: UserCredentials) {
        return this.api.authenticate(credentials)
    }
    async loadItems() {
        return (await this.api.getAllItems()).map(i => this.mapToTodoItem(i))
    }
    async updateItem(item: TodoItem) {
        const itemDTO = this.mapToListItem(item)
        const result = this.mapToTodoItem(await this.api.saveItem(itemDTO))

        return result;
    }
    async createItem(item: TodoItem) {
        const itemDTO = this.mapToListItem(item);
        itemDTO.id = 0;
        const itemDTOSaved = await this.api.saveItem(itemDTO);
        const result = this.mapToTodoItem(itemDTOSaved)

        return result;
    }
    async saveItems(items: TodoItem[]) {
        throw new Error("Not implemented");
        return items;
    }
    async deleteItem(id: string) {
        await this.api.deleteItem(parseInt(id))
    }

    private mapToTodoItem(itemDTO: ListItemDTO): TodoItem {
        return {
            id: itemDTO.id!.toString(),
            isDone: itemDTO.isChecked ?? false,
            text: itemDTO.text ?? "-none-"
        }
    }

    private mapToListItem(item: TodoItem): ListItemDTO {
        const id = parseInt(item.id);
        return {
            id,
            isChecked: item.isDone,
            text: item.text
        }
    }
}