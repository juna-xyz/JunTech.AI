import { registerHooks } from 'node:module';

// Files under server/ and api/ import each other as .js, which is what Vercel runs after compiling.
// The tests run the .ts sources directly, so a missing .js file falls back to its source.
registerHooks({
  resolve(specifier, context, nextResolve) {
    try {
      return nextResolve(specifier, context);
    } catch (error) {
      if (!specifier.startsWith('.') || !specifier.endsWith('.js')) throw error;
      return nextResolve(specifier.replace(/\.js$/, '.ts'), context);
    }
  },
});
