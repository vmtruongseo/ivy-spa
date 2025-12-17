import { registerAction } from '../registry/ActionRegistry';

export function registerHttpActions() {
    registerAction('http.request', async ({ input }) => {
        const { method = 'GET', url, headers = {}, body } = input;

        if (!url) {
            throw new Error('Missing required field: url');
        }

        try {
            const options: RequestInit = {
                method,
                headers: {
                    'Content-Type': 'application/json',
                    ...headers,
                },
            };

            if (body && (method === 'POST' || method === 'PUT' || method === 'PATCH')) {
                options.body = typeof body === 'string' ? body : JSON.stringify(body);
            }

            const response = await fetch(url, options);
            
            // Try to parse JSON, fallback to text
            let responseData;
            const contentType = response.headers.get('content-type');
            if (contentType && contentType.includes('application/json')) {
                responseData = await response.json();
            } else {
                responseData = await response.text();
            }

            return {
                status: response.status,
                statusText: response.statusText,
                headers: Object.fromEntries(response.headers.entries()),
                data: responseData,
            };
        } catch (error) {
            console.error('HTTP Request Error:', error);
            throw new Error(`HTTP Request failed: ${error instanceof Error ? error.message : String(error)}`);
        }
    });
}
