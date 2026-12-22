# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/)
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [v3.2.1](https://github.com/inspect-js/node-imports-info/compare/v3.2.0...v3.2.1) - 2026-12-22

### Commits

- [Fix] `esmMainRequiresPackageJSON`: also true in `pre-imports-hash-fragment` [`74a62ae`](https://github.com/inspect-js/node-imports-info/commit/74a62aed8b6b2c2c2c685c560009f987d61684c0)

## [v3.2.0](https://github.com/inspect-js/node-imports-info/compare/v3.1.0...v3.2.0) - 2026-12-21

### Commits

- [New] add `importTrailingSlashNotFound` flag; split categories so flags are homogeneous [`1c3fc35`](https://github.com/inspect-js/node-imports-info/commit/1c3fc35019c3a3d5ec96e07e266208a52135c924)
- [New] add `requireNumberBooleanImportsThrows` flag; split `pattern-trailers-no-dir-slash-node-modules-suffix+invalid-package-config` so flags are homogeneous [`02b2a40`](https://github.com/inspect-js/node-imports-info/commit/02b2a40b460b348f19d558a8977e61b6f637e3b9)
- [New] add `importHashFragment` flag; split `pre-imports` so flags are homogeneous [`a92af45`](https://github.com/inspect-js/node-imports-info/commit/a92af455fe7c60b6cccb60f21161619033a3ac67)
- [New] add `requireJSONSyntaxError` flag; split `pattern-trailers-no-dir-slash-node-modules-suffix` so flags are homogeneous [`985f104`](https://github.com/inspect-js/node-imports-info/commit/985f104ce7e3d7f5d6926429ab131107ade94424)
- [New] add `nodeModulesSuffix` flag; split categories so flags are homogeneous [`4c64e5c`](https://github.com/inspect-js/node-imports-info/commit/4c64e5cf812cd152b7b2f5bb293a5382fcda8d01)
- [New] add `patternDollarExpansion` flag; split `pattern-trailers` so flags are homogeneous [`24e23c5`](https://github.com/inspect-js/node-imports-info/commit/24e23c571345a9f6c7ec27dfb200861f477fc1fb)
- [readme] document that category names can be split in a minor; behavior is the contract [`ca7236e`](https://github.com/inspect-js/node-imports-info/commit/ca7236e17b304ec86edd63c3df2535f437c7ebea)

## [v3.1.0](https://github.com/inspect-js/node-imports-info/compare/v3.0.0...v3.1.0) - 2026-12-21

### Commits

- [New] add `requireESMFinalization` flag [`eb04c06`](https://github.com/inspect-js/node-imports-info/commit/eb04c06ea87a0037331bd60411d48220e24e9381)
- [New] add `bareTargetsFromImporter` flag [`85adf3f`](https://github.com/inspect-js/node-imports-info/commit/85adf3f3f33c9b1e885e19e9ea2b418dfe79e8fc)
- [New] add `esmMainRequiresPackageJSON` flag [`6a7f28a`](https://github.com/inspect-js/node-imports-info/commit/6a7f28a5e9e918c87493f6ca6db629b322837861)
- [Dev Deps] update `@arethetypeswrong/cli`, `@ljharb/eslint-config`, `@types/node`, `@types/semver`, `auto-changelog`, `eslint`, `npmignore`, `object-inspect`, `safe-publish-latest`, `semver`, `tape` [`7ee36f7`](https://github.com/inspect-js/node-imports-info/commit/7ee36f7a7f66ede5ce1add81313e68b5e44a2271)
- [readme] clarify `builtinTargets`: when false, a builtin-named target resolves as a bare package [`b83fb9c`](https://github.com/inspect-js/node-imports-info/commit/b83fb9cdf8a267e8e53a484156d07d38a1a9f138)

## [v3.0.0](https://github.com/inspect-js/node-imports-info/compare/v2.0.0...v3.0.0) - 2026-12-17

### Commits

- [New] add `getFlagsForRange`, `getConditionsForRange`, `getInfoForRange` [`c8979ee`](https://github.com/inspect-js/node-imports-info/commit/c8979ee06f6cd1d4bd625eee3b2fa96d0672ab21)
- [Breaking] add `dotSegmentTargets`, `strictSegments`, `builtinTargets` flags; split categories so flags are homogeneous [`a876314`](https://github.com/inspect-js/node-imports-info/commit/a876314fde07a870bb4aee6592ff82a7a4ffe6af)
- [Types] use `typeof import()` for JSDoc module types, for TypeScript 7 [`c26a25b`](https://github.com/inspect-js/node-imports-info/commit/c26a25bae2681a1a81d3237df60678a6749409ac)
- [actions] set least-privilege `cache-mode` [`2d5ade8`](https://github.com/inspect-js/node-imports-info/commit/2d5ade85e853f69f03d8965a6fa1fe99c7e700a1)

## [v2.0.0](https://github.com/inspect-js/node-imports-info/compare/v1.0.0...v2.0.0) - 2026-06-23

### Commits

- [Breaking] condition-aware categories + conditions API, via `node-package-field-info` [`9c69af5`](https://github.com/inspect-js/node-imports-info/commit/9c69af558244e4e5d4ea2860214bf58ffad2c978)
- [meta] npmignore some files [`73e728c`](https://github.com/inspect-js/node-imports-info/commit/73e728c891f2fb349397199e480077e4cb5f9c2a)
- [Dev Deps] update `eslint`, `@arethetypeswrong/cli` [`bc04d48`](https://github.com/inspect-js/node-imports-info/commit/bc04d483c6375842d46c78fe3c045fe8010f349d)
- [Dev Deps] add missing dep [`39bbba4`](https://github.com/inspect-js/node-imports-info/commit/39bbba4d2c76bb4294f2b60dcb7cb54364530603)
- [readme] add related package [`337c6b0`](https://github.com/inspect-js/node-imports-info/commit/337c6b0577660eaafc40ed970f43d2adde0b4c79)

## v1.0.0 - 2026-06-22

### Commits

- initial implementation, readme, types, etc [`2dcfd4e`](https://github.com/inspect-js/node-imports-info/commit/2dcfd4efe72ac8820f7378f8f334ad25aa560f42)
- Initial commit [`a3143d4`](https://github.com/inspect-js/node-imports-info/commit/a3143d403aabf54c0bae2283fb313698a3e0c240)
- [types] minor cleanup [`d86a438`](https://github.com/inspect-js/node-imports-info/commit/d86a438295dfeb9b99532b4f57b6a3395e78f57e)
