/**
 * Custom ESM loader hooks for handling CSS imports during Payload type generation.
 * Register this with: node --import ./skip-css-hooks.mjs
 */

import { register } from 'node:module';
import { pathToFileURL } from 'node:url';

// Register the loader
register('./skip-css-loader.mjs', pathToFileURL('./'));
