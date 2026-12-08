import {defineConfig,globalIgnores} from 'eslint/config';
import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTs from 'eslint-config-next/typescript';
export default defineConfig([...nextVitals,...nextTs,{rules:{'@next/next/no-img-element':'off','react-hooks/set-state-in-effect':'off'}},globalIgnores(['components/ui/vendor/bilal/**','.local/**','data/**','backups/**','.next/**','node_modules/**','next-env.d.ts','test-results/**','playwright-report/**'])]);
