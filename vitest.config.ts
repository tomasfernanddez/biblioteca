import { defineConfig } from 'vitest/config';

   export default defineConfig({
     test: {
       environment: 'node',
       "include": ["src//*.ts", "tests//*.ts", "vitest.config.ts"],
     },
   });