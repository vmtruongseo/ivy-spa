// Custom ESM loader to handle CSS imports during Payload type generation
// This loader intercepts .css imports and returns an empty module

export async function resolve(specifier, context, nextResolve) {
    return nextResolve(specifier, context);
}

export async function load(url, context, nextLoad) {
    // If it's a CSS file, return an empty module
    if (url.endsWith('.css')) {
        return {
            format: 'module',
            shortCircuit: true,
            source: 'export default {};',
        };
    }

    return nextLoad(url, context);
}
