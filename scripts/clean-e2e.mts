/** Deletes every "E2E*" book of the test user. Usage: npm run e2e:clean */
import { deleteE2eBooks, signInAsTestUser } from "./test-user.mts";

deleteE2eBooks(await signInAsTestUser()).then(
  (removed) => process.stdout.write(`Libros E2E eliminados: ${removed}\n`),
  (error: unknown) => {
    process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
    process.exit(1);
  },
);
