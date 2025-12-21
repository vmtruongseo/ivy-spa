
const { contentBlocks } = require('../src/modules/content/blocks/registry');

console.log('Checking contentBlocks...');
contentBlocks.forEach((block, index) => {
    if (!block) {
        console.error(`[ERROR] Block at index ${index} is UNDEFINED`);
    } else {
        console.log(`[OK] Block ${index}: ${block.slug}`);
    }
});
