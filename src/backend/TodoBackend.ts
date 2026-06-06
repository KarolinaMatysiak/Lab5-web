// import { AuthResponse, TodoApiBase, UserCredentials } from "./TodoApiBase";
import { TodoBackendBase, type UserCredentials, type AuthResponse } from "./TodoBackendBase"

export class TodoBackend extends TodoBackendBase {
    private authToken: string | null = null;
    onUnauthenticated?: () => void;

    constructor(url: string) {
        const http: unknown = {
            fetch: null
        }
        super(url, http as ApiHttpClient);
        (http as ApiHttpClient).fetch = this.fetchWrapper.bind(this)
    }

    override authenticate(body: UserCredentials): Promise<AuthResponse> {
        return super.authenticate(body).then(r => {
            this.authToken = r.token!
            return r;
        })
    }

    private fetchWrapper(url: RequestInfo, init?: RequestInit): Promise<Response> {
        const opts: RequestInit = {
            ...init,
        }

        if (this.authToken) {
            opts.headers = {
                ...opts.headers,
                'Authorization': `Bearer ${this.authToken}`
            }
        }

        return fetch(url, opts).then(response => {
            if (response.status === 401) {
                this.authToken = null;
                this.onUnauthenticated?.();
            }
            return response;
        });
    }
}

type ApiHttpClient = { fetch(url: RequestInfo, init?: RequestInit): Promise<Response> }