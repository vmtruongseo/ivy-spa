
export async function load(url, context, nextLoad) {
  // console.log('Loading:', url);
  if (url.endsWith('.css')) {
    return {
      format: 'module',
      source: 'export default undefined;',
      shortCircuit: true,
    };
  }
  return nextLoad(url, context);
}
