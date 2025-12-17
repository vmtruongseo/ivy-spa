import { Payload } from 'payload';

export interface ActionContext {
    payload: Payload;
    trigger: any;
    input: any;
    variables: Record<string, any>;
}

export type ActionHandler = (ctx: ActionContext) => Promise<any>;

const registry = new Map<string, ActionHandler>();

export function registerAction(type: string, handler: ActionHandler) {
    registry.set(type, handler);
}

export function getAction(type: string) {
    return registry.get(type);
}

export function getAvailableActions() {
    return Array.from(registry.keys());
}
