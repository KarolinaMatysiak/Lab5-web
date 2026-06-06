export class LoginDialogWidget {
  #rootEl: HTMLElement | undefined;
  #overlayEl: HTMLElement | undefined;
  #errorEl: HTMLElement | undefined;
  #userNameInputEl: HTMLInputElement | undefined;
  #passwordInputEl: HTMLInputElement | undefined;
  #formEl: HTMLFormElement | undefined;
  #onSubmitHandler: ((api: LoginDialogApi) => void) | undefined;

  mount() {
    if (this.#rootEl) return;

    this.#overlayEl = document.createElement("div");
    this.#overlayEl.classList.add("login-dialog-overlay");

    this.#rootEl = document.createElement("div");
    this.#rootEl.classList.add("login-dialog");
    this.#overlayEl.appendChild(this.#rootEl);

    const titleEl = document.createElement("h2");
    titleEl.classList.add("login-dialog-title");
    titleEl.textContent = "Logowanie";
    this.#rootEl.appendChild(titleEl);

    this.#errorEl = document.createElement("div");
    this.#errorEl.classList.add("login-dialog-error", "hidden");
    this.#rootEl.appendChild(this.#errorEl);

    this.#formEl = document.createElement("form");
    this.#formEl.classList.add("login-dialog-form");
    this.#rootEl.appendChild(this.#formEl);

    const userNameLabel = document.createElement("label");
    userNameLabel.textContent = "Użytkownik";
    userNameLabel.htmlFor = "login-dialog-username";
    this.#formEl.appendChild(userNameLabel);

    this.#userNameInputEl = document.createElement("input");
    this.#userNameInputEl.type = "text";
    this.#userNameInputEl.id = "login-dialog-username";
    this.#userNameInputEl.name = "userName";
    this.#userNameInputEl.autocomplete = "username";
    this.#formEl.appendChild(this.#userNameInputEl);

    const passwordLabel = document.createElement("label");
    passwordLabel.textContent = "Hasło";
    passwordLabel.htmlFor = "login-dialog-password";
    this.#formEl.appendChild(passwordLabel);

    this.#passwordInputEl = document.createElement("input");
    this.#passwordInputEl.type = "password";
    this.#passwordInputEl.id = "login-dialog-password";
    this.#passwordInputEl.name = "password";
    this.#passwordInputEl.autocomplete = "current-password";
    this.#formEl.appendChild(this.#passwordInputEl);

    const submitButton = document.createElement("button");
    submitButton.type = "submit";
    submitButton.textContent = "Zaloguj";
    this.#formEl.appendChild(submitButton);

    this.#formEl.addEventListener("submit", (evt) => {
      evt.preventDefault();
      this.setErrorMessage("");
      this.#onSubmitHandler?.(this.#createApi());
    });

    document.body.appendChild(this.#overlayEl);
  }

  unmount() {
    this.#overlayEl?.remove();
    this.#overlayEl = undefined;
    this.#rootEl = undefined;
    this.#errorEl = undefined;
    this.#userNameInputEl = undefined;
    this.#passwordInputEl = undefined;
    this.#formEl = undefined;
    this.#onSubmitHandler = undefined;
  }

  setErrorMessage(message: string) {
    if (!this.#errorEl) return;

    if (message) {
      this.#errorEl.textContent = message;
      this.#errorEl.classList.remove("hidden");
    } else {
      this.#errorEl.textContent = "";
      this.#errorEl.classList.add("hidden");
    }
  }

  hide() {
    this.#overlayEl?.classList.add("hidden");
  }

  show() {
    if (!this.#overlayEl) {
      this.mount();
      return;
    }
    this.#overlayEl.classList.remove("hidden");
  }

  clearInputs() {
    if (this.#userNameInputEl) this.#userNameInputEl.value = "";
    if (this.#passwordInputEl) this.#passwordInputEl.value = "";
  }

  reset() {
    this.clearInputs();
    this.setErrorMessage("");
  }

  onSubmit(handler: (api: LoginDialogApi) => void) {
    this.#onSubmitHandler = handler;
  }

  #createApi(): LoginDialogApi {
    return {
      userName: this.#userNameInputEl?.value ?? "",
      password: this.#passwordInputEl?.value ?? "",
      setErrorMessage: (message) => this.setErrorMessage(message),
      hide: () => this.hide(),
    };
  }
}

export interface LoginDialogApi {
  userName: string;
  password: string;
  setErrorMessage: (message: string) => void;
  hide: () => void;
}
