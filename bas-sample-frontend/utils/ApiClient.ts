import axios from 'axios';
import type ApiResponse from '~/types/ApiResponse';

class ApiClient {
// static call(url: string, data?: object)<T>:ApiResponse<T> => {
//     const response = await axios.post(url);
//     return response;
// }
    public static async call<T>(apiPath: string, data?: object): Promise<ApiResponse<T>> {
        const url = `http://localhost:8080/api/${apiPath}`;
        const response = await axios.post<ApiResponse<T>>(url, data);
        return response.data;
    }
}

export default ApiClient;
