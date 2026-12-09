# npm-lock-drift-check

A dependency-free Node.js CLI that checks whether the root dependency declarations in package.json match package-lock.json.

## Usage

```sh
npx npm-lock-drift-check .
npx npm-lock-drift-check ./packages/service --json
```

The checker compares dependencies, devDependencies and optionalDependencies, plus root package name/version metadata. It supports npm lockfile versions 2 and 3.

Exit codes: 0 no errors (warnings may remain), 1 dependency or metadata drift, 2 missing files or invalid JSON.

## Why it matters

A stale lockfile can make CI, deployments and local installs resolve different dependency graphs. Run this check before install/build steps in a reproducible pipeline.

## Limitations

This checks root package declarations only. It does not validate workspace package manifests, peer dependency resolution, integrity hashes, registry availability or the full transitive dependency graph. Use npm ci as an additional installation check.

## Development

```sh
npm test
npm run check
```

## License

MIT.
