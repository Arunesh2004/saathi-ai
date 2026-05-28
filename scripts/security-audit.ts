import fs from 'fs';
import path from 'path';

function scanDirectory(dir: string, fileList: string[] = []): string[] {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const stat = fs.statSync(path.join(dir, file));
    if (stat.isDirectory() && file !== 'node_modules' && file !== '.next') {
      scanDirectory(path.join(dir, file), fileList);
    } else if (file.endsWith('.ts') || file.endsWith('.tsx') || file.endsWith('.js') || file.endsWith('.jsx')) {
      fileList.push(path.join(dir, file));
    }
  }
  return fileList;
}

function runAudit() {
  console.log('--- RUNNING DEPLOYMENT SECURITY AUDIT ---');
  let hasErrors = false;

  const allFiles = scanDirectory('./src');
  allFiles.push('next.config.ts');

  for (const file of allFiles) {
    const content = fs.readFileSync(file, 'utf8');

    // Check 1: dangerouslySetInnerHTML
    if (content.includes('dangerouslySetInnerHTML')) {
      console.error(`[CRITICAL] Found dangerouslySetInnerHTML in ${file}`);
      hasErrors = true;
    }

    // Check 2: Wildcard CORS
    if (file.includes('route.ts') || file.includes('route.js')) {
      if (content.includes('Access-Control-Allow-Origin') && content.includes('*')) {
        console.error(`[CRITICAL] Wildcard CORS detected in API route: ${file}`);
        hasErrors = true;
      }
    }
  }

  // Check 3: Env leakage
  if (fs.existsSync('.env.local')) {
    const envContent = fs.readFileSync('.env.local', 'utf8');
    if (envContent.includes('NEXT_PUBLIC_GEMINI_API_KEY')) {
      console.error('[CRITICAL] GEMINI_API_KEY is prefixed with NEXT_PUBLIC. This leaks the key to the frontend!');
      hasErrors = true;
    }
  }

  if (hasErrors) {
    console.error('\n❌ Security Audit Failed. Do not deploy.');
    process.exit(1);
  } else {
    console.log('\n✅ Security Audit Passed.');
  }
}

runAudit();
