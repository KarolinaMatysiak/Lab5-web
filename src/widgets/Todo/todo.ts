export class TodoWidget {
  // #items:;
  #rootEl: HTMLElement | undefined;
  #listEl: HTMLUListElement | undefined;
  #footerEl: HTMLElement | undefined;
  #inputEl: HTMLTextAreaElement | undefined;
  #addButtonEl: HTMLButtonElement | undefined;
  #options: TodoOptions | undefined;

  constructor(options?: TodoOptions) {
    this.#options = options;
  }

  get #storage() {
    return this.#options?.storageProvider;
  }

  async #handleStorageOperation(operationType: "create" | "update" | "delete", operationHandler: () => void) {
    try {
      await operationHandler();
    } catch (error) {
      this.#options?.events?.onStorageOperationError?.(operationType, error);
      throw error;
    }
  }

  mount(targetEl: HTMLElement) {
    this.#rootEl = document.createElement("div");
    this.#rootEl.classList.add("todo");
    targetEl.appendChild(this.#rootEl);

    this.#listEl = document.createElement("ul");
    this.#listEl.classList.add("todo-list")
    this.#rootEl.appendChild(this.#listEl);

    this.#footerEl = document.createElement("form");
    this.#footerEl.classList.add("todo-footer")
    this.#rootEl.appendChild(this.#footerEl);

    this.#inputEl = document.createElement("textarea");
    this.#inputEl.name = "todo-input"
    this.#footerEl.appendChild(this.#inputEl);

    this.#addButtonEl = document.createElement("button");
    this.#addButtonEl.textContent = "Dodaj";
    this.#addButtonEl.addEventListener("click", (evt) => {
      const itemText = this.#inputEl!.value;
      this.addItem(itemText);
      evt.preventDefault();
    });

    this.#footerEl.appendChild(this.#addButtonEl);

    this.init();
  }

  unmount() {
    this.#rootEl?.remove();
    this.#rootEl = undefined;
    this.#listEl = undefined;
    this.#footerEl = undefined;
    this.#inputEl = undefined;
    this.#addButtonEl = undefined;
  }

  async init() {
    const storedItems = await this.#storage?.loadItems();

    if (!storedItems) return;

    storedItems.forEach(i => {
      this.#addItemInner(i, false)
    })
  }

  async #addItemInner(item: TodoItem, writeToStorage: boolean = false) {
    let createdItem: TodoItem = item;
    if (!this.#listEl) throw new Error('Widget is not mounted yet!');

    if (writeToStorage) {
      await this.#handleStorageOperation("create", async () => {
        if (this.#storage) {
          await this.#storage.createItem(item)
        }
      });
      this.#options?.events?.onStorageOperationSuccess?.("create", createdItem);
    }

    const itemEl = document.createElement("li");
    const check = document.createElement("input");
    check.checked = createdItem.isDone ?? false;
    check.type = "checkbox";
    check.addEventListener("change", async () => {
      itemEl.classList.toggle("todo-item-done");
      const expectedItem = { ...createdItem, isDone: check.checked };
      await this.#handleStorageOperation("update", async () => await this.#storage?.updateItem(expectedItem));
      this.#options?.events?.onStorageOperationSuccess?.("update", expectedItem);
    })
    itemEl.appendChild(check);

    const textContainer = document.createElement("div");
    textContainer.classList.add("todo-item-text");
    textContainer.textContent = createdItem.text;
    itemEl.appendChild(textContainer);

    const textEdit = document.createElement("textarea");
    textEdit.name = "item-edit"
    textEdit.classList.add('hidden');
    itemEl.appendChild(textEdit)

    const deleteButton = document.createElement("button");
    deleteButton.textContent = "Usuń"
    deleteButton.classList.add("todo-button-delete");
    deleteButton.addEventListener("click", async () => {
      itemEl.remove();
      await this.#handleStorageOperation("delete", async () => await this.#storage?.deleteItem(createdItem.id))
      this.#options?.events?.onStorageOperationSuccess?.("delete", createdItem);
    })
    itemEl.appendChild(deleteButton)

    let isEditing = false;
    const editButton = document.createElement("button");
    editButton.textContent = "Edytuj"
    editButton.classList.add("todo-button-edit");

    editButton.addEventListener("click", async () => {
      if (isEditing) {
        if (textContainer.textContent !== textEdit.value) {
          const expectedItem = { ...createdItem, text: textEdit.value };
          await this.#handleStorageOperation("update", async () => await this.#storage?.updateItem(expectedItem));
          this.#options?.events?.onStorageOperationSuccess?.("update", expectedItem);
          textContainer.textContent = textEdit.value;
        }
        editButton.textContent = "Edytuj"
        textEdit.classList.add('hidden');
        textContainer.classList.remove('hidden');
        isEditing = false;
      } else {
        textEdit.value = textContainer.textContent ?? '';
        editButton.textContent = "Zapisz"
        textEdit.classList.remove('hidden');
        textContainer.classList.add('hidden');
        isEditing = true;
      }
    })
    itemEl.appendChild(editButton)

    itemEl.classList.add("todo-item")

    this.#listEl.appendChild(itemEl);
  }

  async addItem(itemText: string) {
    const item: TodoItem = {
      id: crypto.randomUUID(),
      isDone: false,
      text: itemText
    }
    await this.#addItemInner(item, true);
    if (this.#inputEl) {
      this.#inputEl.value = "";
    }
  }
}

export interface TodoStorageProvider {
  loadItems: () => Promise<TodoItem[]>;
  updateItem: (item: TodoItem) => Promise<TodoItem>;
  createItem: (item: TodoItem) => Promise<TodoItem>;
  saveItems: (items: TodoItem[]) => Promise<TodoItem[]>;
  deleteItem: (id: string) => Promise<void>;
}

export interface TodoOptions {
  storageProvider?: TodoStorageProvider,
  events?: {
    onStorageOperationSuccess?: (operationType: "create" | "update" | "delete", item: TodoItem) => void
    onStorageOperationError?: (operationType: "create" | "update" | "delete", error: unknown) => void
  }
}

export interface TodoItem {
  id: string,
  text: string,
  isDone: boolean;
}