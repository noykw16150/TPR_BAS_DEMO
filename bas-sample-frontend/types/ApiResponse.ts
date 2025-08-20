type ApiResponse<T> = {
    message: string;
    data: T;
    code: number;
};

export type { ApiResponse as default };
