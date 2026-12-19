// Node 24 strips type annotations. Resolve the app's extensionless TypeScript
// imports locally so validation needs neither a bundler nor a running server.
import { registerHooks } from 'node:module';

const source = new URL('../src/', import.meta.url).href;
registerHooks({
  resolve(specifier, context, next) {
    if (context.parentURL?.startsWith(source) && specifier.startsWith('.') && !specifier.endsWith('.ts')) {
      return next(specifier + '.ts', context);
    }
    return next(specifier, context);
  },
});

const { validateReferences } = await import('../src/utils/referenceValidator.ts');
const { metrics, warnings, errors } = validateReferences();
console.table(metrics);
for (const warning of warnings) console.warn(warning);
for (const error of errors) console.error(error);
if (errors.length) process.exitCode = 1;
else console.log('All catalog references and destination domains passed validation.');
