// import { IndexedDbTodoStorageProvider } from './widgets/stores/IndexedDbTodoStorageProvider';
// import { LocalTodoStorageProvider } from './widgets/stores/LocalTodoStorageProvider';
import { TodoWidget, type TodoStorageProvider } from './widgets/Todo/todo'
import { ChooseWidget } from './widgets/Choose/choose';
import { BackendStorageProvider } from './widgets/Todo/stores/BackendTodoStorageProvider';
import Toastify from 'toastify-js'
import { LocalTodoStorageProvider } from './widgets/Todo/stores/LocalTodoStorageProvider';
import { IndexedDbTodoStorageProvider } from './widgets/Todo/stores/IndexedDbTodoStorageProvider';
import { LoginDialogWidget } from './widgets/LoginDialog/loginDialog';
import { ApiException } from './backend/TodoBackendBase';

const app = document.getElementById('app')!;

const w1 = document.createElement('div')
w1.id = "w1"
app.appendChild(w1);

let todoWidget: TodoWidget | undefined;

const storageChoose = new ChooseWidget({
    items: [
        { value: "", text: "-choose-" },
        { value: "back", text: "Backend" },
        { value: "local", text: "LocalStorage" },
        { value: "indexed", text: "IndexedDb" },
    ],
    events: {
        onChange: async (value) => {
            // reset widget state
            todoWidget?.unmount();
            todoWidget = undefined;

            // initialize the provider and the widget
            if (value === "local") {
                todoWidget = showTodo(new LocalTodoStorageProvider());
            } else if (value === "indexed") {
                todoWidget = showTodo(new IndexedDbTodoStorageProvider());
            } else if (value === "back") {
                const backProv = new BackendStorageProvider("https://todo-back.runasp.net");
                const loginDialog = new LoginDialogWidget()
                // handle provider connection (initial authentication)
                loginDialog.onSubmit(async (api) => {
                    backProv.connect({
                        userName: api.userName,
                        password: api.password,
                    }).then(() => {
                        loginDialog.hide();
                        loginDialog.reset();
                        // initialize the widget if it is not already initialized
                        // prevents double initialization in unauthorized scenario
                        if (!todoWidget) {
                            todoWidget = showTodo(backProv);
                        }
                    }).catch((error) => {
                        let errorMessage = "Wystąpił nieoczekiwany błąd";
                        let isUnexpectedError = true;
                        if (error instanceof ApiException) {
                            if (error.status === 400) {
                                errorMessage = "Błędny login lub hasło";
                                isUnexpectedError = false;
                            }
                        }
                        if (isUnexpectedError) {
                            console.error(error);
                        }
                        loginDialog.setErrorMessage(errorMessage);
                    })
                });
                loginDialog.show();

                // handle provider authentication expiration
                backProv.onUnauthenticated = () => {
                    loginDialog.show();
                    Toastify({
                        text: `Zaloguj się i spróbuj ponownie`,
                        duration: 5000
                    }).showToast();
                };
            } else {
                throw new Error(`'${value}' is not supported as todo provider`);
            }
        },
    },
});

storageChoose.mount(w1);

function showTodo(provider: TodoStorageProvider): TodoWidget {
    const todoWidget = new TodoWidget({
        storageProvider: provider,
        events: {
            onStorageOperationSuccess: (operationType, item) => {
                let message = "";
                switch (operationType) {
                    case "create":
                        message = `Dodano element '${item.text}'`;
                        break;
                    case "update":
                        message = `Zaktualizowano element '${item.text}'`;
                        break;
                    case "delete":
                        message = `Usunięto element '${item.text}'`;
                        break;
                    default:
                        throw new Error(`'${operationType}' is not supported as operation type`);
                }
                Toastify({
                    text: message,
                    position: "center",
                    gravity: "top",
                    className: "toastify-success",
                    duration: 3000
                }).showToast();
            },
            onStorageOperationError: (_, error) => {
                console.error(error);
                Toastify({
                    text: `Wystąpił nieoczekiwany błąd`,
                    position: "center",
                    gravity: "top",
                    className: "toastify-error",
                    duration: 3000
                }).showToast();
            }
        }
    });

    todoWidget.mount(w1);

    return todoWidget;
}