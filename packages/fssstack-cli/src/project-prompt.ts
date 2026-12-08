/* eslint-disable import/extensions -- emitted Node ESM imports require .js */

import type { ProjectPromptConfig } from "./project-schema.js";
import { buildManifestYaml } from "./project-manifest.js";

export const defaultIncludePrerequisites = true;

export const buildPrompt = (
  config: ProjectPromptConfig,
  includePrerequisites: boolean = defaultIncludePrerequisites,
) => `${
  includePrerequisites
    ? `Before starting, make sure the \`npx\`, \`git\`, \`docker\`, \`node\`, \`pnpm\`, and \`zap\` commands are available. Install anything missing before continuing. Default to installing with Homebrew on macOS. For Zap, install globally with npm using package name \`@mp-lb/zapper\`. Bootstrap Forum CLI with \`npx -y @mp-lb/forum-cli\`, signed in with access to the \`mp-lb/stackforge\` store; the setup process installs it as a local project dev dependency and then uses \`pnpm exec fm\`.

`
    : ""
}To start setup:

1. Start in an empty folder.
2. Create \`fssstack.yaml\` from the YAML configuration shown below.
3. Follow the \`fssstack-setup\` skill. If it isn't installed, read it with \`npx -y @mp-lb/forum-cli skills read fssstack-setup --store mp-lb/stackforge --folder /\`.
4. Read shared standards and extensions remotely as the skill instructs; do not create a Forum sync configuration or local mirrors of skills or examples.

\`\`\`yaml
${buildManifestYaml(config)}
\`\`\``;
