export class ChooseWidget {
  #rootEl: HTMLElement | undefined;
  #selectEl: HTMLSelectElement | undefined;
  #options: ChooseOptions | undefined;

  constructor(options?: ChooseOptions) {
    this.#options = options;
  }

  mount(targetEl: HTMLElement) {
    this.#rootEl = document.createElement("div");
    this.#rootEl.classList.add("choose");
    targetEl.appendChild(this.#rootEl);

    this.#selectEl = document.createElement("select");
    this.#selectEl.name = `choose-select-${crypto.randomUUID()}`;
    this.#selectEl.classList.add("choose-select");
    this.#rootEl.appendChild(this.#selectEl);

    this.#updateOptions();

    this.#selectEl.addEventListener("change", (evt) => {
      const target = evt.target as HTMLSelectElement;
      const value = target.value;
      if (value === "") return;
      this.#options?.events?.onChange?.(value);
    });
  }

  #updateOptions() {
    if (!this.#selectEl) throw new Error("Widget is not mounted yet!");

    const items = this.#options?.items ?? [];
    items.forEach((item) => {
      const optionEl = document.createElement("option");
      optionEl.value = item.value;
      optionEl.textContent = item.text;
      this.#selectEl!.appendChild(optionEl);
    });
  }

  unmount() {
    this.#rootEl?.remove();
    this.#rootEl = undefined;
    this.#selectEl = undefined;
  }
}

export interface ChooseOptions {
  items?: ChooseItem[];
  events?: {
    onChange?: (value: string) => void;
  };
}

export interface ChooseItem {
  value: string;
  text: string;
}
