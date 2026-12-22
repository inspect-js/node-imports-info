# node-imports-info <sup>[![Version Badge][npm-version-svg]][package-url]</sup>

[![github actions][actions-image]][actions-url]
[![coverage][codecov-image]][codecov-url]
[![License][license-image]][license-url]
[![Downloads][downloads-image]][downloads-url]

[![npm badge][npm-badge-png]][package-url]

Info about node `imports` field support: version ranges, categories, etc.

The `imports` field (subpath imports, with specifiers prefixed by `#`) shares most of its resolution behavior with the `exports` field, but its features arrived on a different timeline. This package tracks `imports`-specific syntax support; for `exports`, see [`node-exports-info`](https://www.npmjs.com/package/node-exports-info).

`imports` resolution also uses conditions (`node`, `node-addons`, `require`, `import`, `module-sync`, `default`); these are field-agnostic, so `getConditionsForCategory`/`getCategoryInfo` share their implementation (in [`node-package-field-info`](https://www.npmjs.com/package/node-package-field-info)) with [`node-exports-info`](https://www.npmjs.com/package/node-exports-info).

## Categories
 - `pre-imports`: versions that do not support the `imports` field, and whose `import` (only behind `--experimental-modules`, if at all) does not treat `#` as a URL fragment (`< 12`)
 - `pre-imports-hash-fragment`: versions that do not support the `imports` field, whose ESM resolver treats the `#` in a `#` specifier as the start of a URL fragment under `import` (`12.0 - 12.18 || 13 - 14.5`). The field was added in 14.6.0 and backported to 12.19.0, so the 13.x line and 14.0 - 14.5 never received it, despite being newer than 12.19
 - `imports-dot-segments`: the first versions to support the `imports` field, which did not yet reject `.` / `..` path segments in targets, e.g. `"#x": "./src/../src/x.js"`, and which look up a bare package target from the importing file’s directory (`14.6 - 14.8`). They also throw `ERR_MODULE_NOT_FOUND` under `import` for a target ending in `/` that is not an existing directory
 - `imports`: support for the `imports` field, including conditions and trailing-slash folder mappings, but not `*` patterns; `.` / `..` target segments are rejected (`~12.19 || 14.9 - 14.12`)
 - `patterns`: support for `*` subpath patterns was added in these versions, which treat `$` sequences in the part of the specifier matched by `*` as replacement patterns (`^12.20 || 14.13 - 14.18 || 15.x || 16.0 - 16.9`)
 - `pattern-trailers-dollar-expansion`: support for “pattern trailers” (a suffix after the `*`) was backported to these versions, which still treat `$` sequences in a `*` match as replacement patterns (`^14.19`)
 - `pattern-trailers`: support for pattern trailers was added in these versions, and a `*` match is substituted literally (`16.10 - 16.13`)
 - `pattern-trailers+strict-segments`: these versions additionally reject percent-encoded dot segments and case-insensitive `node_modules` segments, and allow bare builtin module targets under `import` (`16.14 - 16`)
 - `pattern-trailers-no-dir-slash-loose-segments`: support for trailing-slash folder mappings (ending in `/`) was removed in these versions, which do not yet have strict segment validation or builtin targets (`17.0.x`)
 - `pattern-trailers-no-dir-slash-node-modules-suffix`: no trailing-slash folder mappings, with strict segment validation and builtin targets, but the package scope lookup still stops at any directory whose name ends with `node_modules` (`17.1 - 20.18`)
 - `pattern-trailers-no-dir-slash-node-modules-suffix+invalid-package-config`: same syntax support and scope lookup, but `require` throws `ERR_INVALID_PACKAGE_CONFIG` for a malformed `package.json`, as `import` does (`21.0 - 21.4`)
 - `pattern-trailers-no-dir-slash-node-modules-suffix+ignore-number-boolean-imports`: same, but `require` ignores an `imports` field that is a number or boolean (`21.5.x`)
 - `pattern-trailers-no-dir-slash`: same syntax support, but the package scope lookup only stops at a directory named exactly `node_modules` (`21.6 - 21 || 22.0 - 22.9`)
 - `pattern-trailers-no-dir-slash-trailing-slash-not-found`: same, but under `import`, a target ending in `/` that is not an existing directory throws `ERR_MODULE_NOT_FOUND` instead of `ERR_UNSUPPORTED_DIR_IMPORT` (`22.10 - 22.11`)
 - `pattern-trailers-no-dir-slash+module-sync-node-modules-suffix`: the `module-sync` condition was backported to these versions, which still stop the package scope lookup at any directory whose name ends with `node_modules` (`^20.19`)
 - `pattern-trailers-no-dir-slash+module-sync-trailing-slash-not-found`: the `module-sync` condition was added in these versions, which also throw `ERR_MODULE_NOT_FOUND` under `import` for a target ending in `/` that is not an existing directory (`22.12 - 22.22.2 || 23 - 24.13 || 25 - 25.3`)
 - `pattern-trailers-no-dir-slash+module-sync`: the `module-sync` condition, and `ERR_UNSUPPORTED_DIR_IMPORT` for any target ending in `/` under `import` (`22.22.3 - 22`)
 - `subpath-imports-slash-trailing-slash-not-found`: these versions support subpath imports keys starting with `#/`, e.g. `"#/*": "./src/*.js"`, and throw `ERR_MODULE_NOT_FOUND` under `import` for a target ending in `/` that is not an existing directory (`24.14.x || 25.4 - 25.8`)
 - `subpath-imports-slash`: `#/` keys, and `ERR_UNSUPPORTED_DIR_IMPORT` for any target ending in `/` under `import` (`^24.15 || >= 25.9`)

### Stability
Categories describe behavior; which category a node version is in is not part of this package’s API. When versions in a category turn out to behave differently, the category is split: some of its versions move to a new category, and its range narrows. This can happen in a minor release. The results of `getCategoriesForRange`, `getRange`, and `getRangePairs`, and the `Category` and `Range` types, change accordingly, so do not rely on a fixed list of them (e.g. in an exhaustive `switch`).

Outside of a major version, an existing category name remains valid, and the existing flags and conditions for a given category, version, or range only change to fix an incorrect value, or to account for a node version released since (e.g. for an open-ended range like `>= 22`).

So, use the flags and conditions, rather than comparing category names or keeping your own list of them. In particular, `pre-imports` is not the only category that lacks support for the `imports` field; to check for support, use the conditions, which are `null` when the field is unsupported:

```js
var getCategory = require('node-imports-info/getCategory');
var getConditionsForCategory = require('node-imports-info/getConditionsForCategory');

var supportsImports = getConditionsForCategory(getCategory('14.5.0')) !== null; // false
```

## Flags
`getCategoryFlags` (and the `flags` property of `getCategoryInfo`) returns an object of booleans:
 - `patterns`: `*` subpath patterns are supported
 - `patternTrailers`: a suffix after the `*` in a pattern is supported
 - `dirSlash`: trailing-slash folder mappings (keys and targets ending in `/`) are supported
 - `subpathSlash`: keys starting with `#/` are supported
 - `dotSegmentTargets`: targets may contain `.` or `..` path segments, e.g. `"./src/../src/x.js"`; when `false`, such targets are invalid (`ERR_INVALID_PACKAGE_TARGET`). Lowercase `node_modules` segments are invalid in every category that supports the `imports` field
 - `strictSegments`: percent-encoded dot segments (e.g. `%2e`, `%2E`, `.%2e`, `%2e%2e`) and case-insensitive `node_modules` segments (e.g. `NODE_MODULES`) are invalid in targets (`ERR_INVALID_PACKAGE_TARGET`) and in the part of a specifier matched by a `*` pattern (`ERR_INVALID_MODULE_SPECIFIER`). When `false`, percent-encoded dots are URL-normalized as dot segments, and non-lowercase `node_modules` is treated as an ordinary directory name
 - `builtinTargets`: a bare builtin module name (e.g. `"#x": "fs"`) is a valid target under `import`, resolving to the builtin module; under `require`, such a target is an error (`ERR_INVALID_URL_SCHEME`). When `false`, such a target is treated as an ordinary bare package target under both `require` and `import`: it resolves to a package of that name in `node_modules` (e.g. `node_modules/fs`), and fails if there is none (`MODULE_NOT_FOUND` under `require`, `ERR_MODULE_NOT_FOUND` under `import`)
 - `nodeModulesSuffix`: when looking for the `package.json` whose `imports` field applies (walking up from the importing file), the lookup stops at any directory whose name *ends with* `node_modules` (e.g. `foo_node_modules`), not only at a directory named exactly `node_modules`. That directory’s own `package.json` is not read either, so a `#` specifier from inside it fails (`ERR_PACKAGE_IMPORT_NOT_DEFINED`) instead of using that `package.json` or one further up. This applies to both `require` and `import`. When `false`, only a `node_modules` directory stops the lookup
 - `patternDollarExpansion`: the part of a specifier matched by `*` is substituted into the target with `String.prototype.replace` and a string replacement, so `$$`, `$&`, `` $` ``, and `$'` in it are replacement patterns. For example, with `"#p/*": "./src/*.js"`, `#p/a$$b` resolves to `./src/a$b.js`, and `#p/x$&y` to `./src/x*y.js`. This applies to both `require` and `import`, and to both relative targets and bare package targets (e.g. `"#q/*": "dep/*.js"`). When `false`, the matched part is substituted literally
 - `requireESMFinalization`: under `require`, a target is finalized by the ESM resolver, as under `import`: it resolves only to the exact file it names, even through a trailing-slash folder mapping (e.g. with `"#dir/": "./src/"`, `#dir/a` does not find `./src/a.js`, and `#dir/sub` does not find `./src/sub/index.js`); a target that is a directory throws `ERR_UNSUPPORTED_DIR_IMPORT`; and, unlike under `import`, the resolved path is not passed through `realpath`, so a symlink is not resolved. When `false`, under `require`, a folder mapping target gets extension and directory (`main`, `index`) lookup, any other target resolves only to the exact file, a directory is not found (`MODULE_NOT_FOUND`), and the resolved path is a real path (unless `--preserve-symlinks`). Under `import`, in every version, a target resolves only to the exact file, and a directory throws `ERR_UNSUPPORTED_DIR_IMPORT`
 - `bareTargetsFromImporter`: a bare package target (e.g. `"#dep": "dep"`, or a folder mapping like `"#dep/": "dep/"`) is looked up in `node_modules` starting from the directory of the importing file, not from the directory of the `package.json` that has the `imports` field. For example, a `#dep` from `src/x.js` finds `src/node_modules/dep` before `node_modules/dep`. This applies to both `require` and `import`. When `false`, the lookup starts from the directory of that `package.json`
 - `esmMainRequiresPackageJSON`: a bare specifier under `import` (e.g. `import 'dep'`), or a bare package target (e.g. `"#dep": "dep"`), that names a package’s main entry throws when the package’s directory has no `package.json` (`ERR_MODULE_NOT_FOUND` under `import`, `MODULE_NOT_FOUND` under `require`), instead of resolving its `index.js`. A specifier or target with a subpath (e.g. `dep/x.js`, or `"#x": "dep/x.js"`) is not affected. For a bare target, this applies to both `require` and `import`, since both resolve bare targets with the ESM resolver; a bare specifier under `require` is never affected. This is true in versions without `imports` support too, where it applies to bare specifiers under `import`. When `false`, such a package’s main entry is its `index.js` (or `index.json`, `index.node`)
 - `importHashFragment`: in a version without `imports` support, under `import`, the ESM package lookup puts a `#` specifier into the URL `./node_modules/<specifier>/package.json`, where the `#` starts a fragment, so the lookup only ever sees `./node_modules/`, relative to the importing file, without walking up. A `#` specifier with no `/` (e.g. `#a`) throws `ERR_MODULE_NOT_FOUND`; one with a `/` (e.g. `#a/b/c.js`) resolves the part after the first `/` as a file in that `node_modules` directory (e.g. `./node_modules/b/c.js`), like any ESM file URL: only the exact file, and an error (`ERR_MODULE_NOT_FOUND`, or `ERR_UNSUPPORTED_DIR_IMPORT` in some versions) otherwise. A package named like `#a` in `node_modules` is never found. When `false`, in a version without `imports` support, a `#` specifier under `import` is not resolved this way. Under `require`, in every version without `imports` support, a `#` specifier is an ordinary bare package name (e.g. `node_modules/#a`)
 - `requireJSONSyntaxError`: under `require`, when the `package.json` read to find the `imports` field is malformed JSON, the error thrown is the `SyntaxError` from `JSON.parse`, with its message prefixed by `Error parsing <path>: `. When `false`, it is `ERR_INVALID_PACKAGE_CONFIG`. Under `import`, it is `ERR_INVALID_PACKAGE_CONFIG` in every version that supports the `imports` field. Either way, resolution fails; only the error differs. This is not specific to `#` specifiers: a relative or bare specifier required from inside that `package.json`’s scope fails with the same error
 - `requireNumberBooleanImportsThrows`: under `require`, when the `package.json` whose `imports` field applies has an `imports` that is a number or a boolean (e.g. `"imports": 42`), every `#` specifier throws `ERR_PACKAGE_IMPORT_NOT_DEFINED`. When `false`, `require` ignores such an `imports` field, as if it were absent, and resolves the `#` specifier as an ordinary bare package name in `node_modules` (e.g. `node_modules/#a`). In every version that supports the `imports` field, an `imports` that is a string or an array throws `ERR_PACKAGE_IMPORT_NOT_DEFINED` under `require`, `"imports": null` is ignored under `require`, and under `import` all of these throw `ERR_PACKAGE_IMPORT_NOT_DEFINED`
 - `importTrailingSlashNotFound`: under `import`, when a target resolves to a path ending in `/` (e.g. `"#x": "./src/a.js/"`, or `"./src/missing/"`) that is not an existing directory, it throws `ERR_MODULE_NOT_FOUND`; with `requireESMFinalization`, so does `require` (`MODULE_NOT_FOUND`). When `false`, any target path ending in `/` throws `ERR_UNSUPPORTED_DIR_IMPORT` under `import`, whether or not it exists. In every version, under `import`, a target ending in `/` that is an existing directory throws `ERR_UNSUPPORTED_DIR_IMPORT`; under `require`, a target ending in `/` (for a key that does not itself end in `/`) is not found (`MODULE_NOT_FOUND`), except that with `requireESMFinalization` an existing directory throws `ERR_UNSUPPORTED_DIR_IMPORT`

## Ranges
A consumer that supports a range of node versions (e.g. its `engines.node`) needs the behavior guaranteed across *every* version in that range. That is not necessarily the behavior of any one category, nor of the oldest or newest: for example, `>= 14.6` includes `14.6 - 14.8`, which allows `.` / `..` target segments, and `^16.14 || >= 17.1`, which reject percent-encoded dot segments.

`getFlagsForRange` combines the flags of every category that overlaps the range, according to each flag’s polarity:
 - a **feature** flag (`true` is the permissive behavior: something is supported or allowed) is `true` only if it is `true` in every overlapping category, ie, it can be relied on everywhere in the range
 - a **restriction** flag (`true` is the strict behavior: something is rejected) is `true` if it is `true` in any overlapping category, ie, it must be respected somewhere in the range

| flag | polarity | `true` means |
| --- | --- | --- |
| `patterns` | feature | `*` patterns work |
| `patternTrailers` | feature | pattern trailers work |
| `dirSlash` | feature | trailing-slash folder mappings work |
| `subpathSlash` | feature | `#/` keys work |
| `dotSegmentTargets` | feature | `.` / `..` target segments are allowed |
| `builtinTargets` | feature | bare builtin targets are allowed (under `import`) |
| `strictSegments` | restriction | percent-encoded dot segments and case-insensitive `node_modules` segments are rejected |
| `nodeModulesSuffix` | restriction | the package scope lookup may stop at a directory whose name ends with `node_modules` |
| `patternDollarExpansion` | restriction | `$` sequences in a `*` match may be treated as replacement patterns |
| `requireESMFinalization` | restriction | under `require`, a target may resolve only to the exact file (no extension or directory lookup) |
| `bareTargetsFromImporter` | restriction | a bare package target may be looked up from the importing file’s directory |
| `esmMainRequiresPackageJSON` | restriction | a bare specifier (under `import`) or bare target naming the main entry of a package with no `package.json` may throw |
| `importHashFragment` | restriction | without `imports` support, a `#` specifier under `import` may be resolved as a URL fragment |
| `requireJSONSyntaxError` | restriction | under `require`, a malformed `package.json` may throw a `SyntaxError` |
| `requireNumberBooleanImportsThrows` | restriction | under `require`, a number or boolean `imports` field may make every `#` specifier throw |
| `importTrailingSlashNotFound` | restriction | under `import`, a target ending in `/` that is not a directory may throw `ERR_MODULE_NOT_FOUND` |

`nodeModulesSuffix` is a restriction because a version with it stops the lookup earlier, and so finds no `imports` field in a case where other versions find one; it never finds a different one. An `imports` field above such a directory can only be relied on if no version in the range has it.

`patternDollarExpansion` is neither more nor less permissive: when it differs, a specifier whose `*` match contains `$$`, `$&`, `` $` ``, or `$'` resolves to *different* files, so neither result is guaranteed. It is a restriction so that `false` means every version in the range substitutes literally; `true` means at least one version does not, and such a specifier can only be relied on if every version in the range agrees (check the flags of each of `getCategoriesForRange`).

`requireESMFinalization` is a restriction because a version with it resolves a folder mapping target only when the exact file exists, which every other version also resolves; extension and directory lookup can only be relied on if no version in the range has it. Its other differences (the error code for a directory target, and whether the resolved path is a real path) are neither more nor less permissive; to tell whether *every* version in the range has them, check each of `getCategoriesForRange(range)` with `getCategoryFlags`.

`requireJSONSyntaxError` and `importTrailingSlashNotFound` are neither more nor less permissive, since every version fails; they are restrictions so that `false` means every version in the range throws `ERR_INVALID_PACKAGE_CONFIG` (`requireJSONSyntaxError`) or `ERR_UNSUPPORTED_DIR_IMPORT` (`importTrailingSlashNotFound`).

`bareTargetsFromImporter` is neither more nor less permissive: when a `node_modules` between the importing file and the `package.json` has a copy of the package, the two behaviors resolve to *different* files. It is a restriction so that `false` means every version in the range starts the lookup from the `package.json`’s directory.

For example, `getFlagsForRange('>= 14.6')` has `dotSegmentTargets: false` and `strictSegments: true`, and `getFlagsForRange('^16')` has `dirSlash: true` and `strictSegments: true`, but `builtinTargets: false`. `getFlagsForRange('^21')` has `nodeModulesSuffix: true`, but `getFlagsForRange('>= 21.6')` has `nodeModulesSuffix: false`. `getFlagsForRange('^14.19 || 16.10 - 16.13')` has `patternDollarExpansion: true`, but `getFlagsForRange('>= 16.10')` has `patternDollarExpansion: false`. `getFlagsForRange('^14.6')` has `dirSlash: true` and `requireESMFinalization: true`, but `getFlagsForRange('14.9 - 16')` has `requireESMFinalization: false`.

`getConditionsForRange` returns the conditions supported in every overlapping category (narrowed by `moduleSystem`, if given), in the same order as `getConditionsForCategory`. If the range includes any version that does not support the `imports` field at all (`pre-imports` or `pre-imports-hash-fragment`), it returns `null`, since no conditions are honored there; narrow the range first to get the conditions that apply wherever the field is supported.

## Entry points
 - `node-imports-info/getCategoriesForRange`: takes a node semver version range; returns an array of categories that overlap it
 - `node-imports-info/getCategory`: takes an optional node semver version (defaults to the current node version); returns the latest category that matches it
 - `node-imports-info/getCategoryFlags`: takes a category; returns an object with boolean flags `{ patterns, patternTrailers, dirSlash, subpathSlash, dotSegmentTargets, strictSegments, builtinTargets, nodeModulesSuffix, patternDollarExpansion, requireESMFinalization, bareTargetsFromImporter, esmMainRequiresPackageJSON, importHashFragment, requireJSONSyntaxError, requireNumberBooleanImportsThrows, importTrailingSlashNotFound }` indicating which `imports` features are supported (see [Flags](#flags))
 - `node-imports-info/getConditionsForCategory`: takes a category and an optional `moduleSystem` (`'require'` or `'import'`); returns the array of supported conditions, or `null` if the `imports` field is unsupported
 - `node-imports-info/getCategoryInfo`: takes a category and an optional `moduleSystem`; returns an object with `conditions` and `flags`
 - `node-imports-info/getFlagsForRange`: takes a node semver version range; returns the same shape as `getCategoryFlags`, with each flag guaranteed across every version in the range (see [Ranges](#ranges)). Throws for an invalid range, or one that matches no category
 - `node-imports-info/getConditionsForRange`: takes a node semver version range and an optional `moduleSystem`; returns the array of conditions supported in every version in the range, or `null` if any version in it does not support the `imports` field (see [Ranges](#ranges))
 - `node-imports-info/getInfoForRange`: takes a node semver version range and an optional `moduleSystem`; returns an object with `conditions` and `flags`, like `getCategoryInfo` does for a category
 - `node-imports-info/getRange`: takes a category; returns the node semver version range that matches it
 - `node-imports-info/getRangePairs`: returns an array of entries - each a tuple of “semver range” and “category”
 - `node-imports-info/isCategory`: takes a category; returns true if it’s a known category

## Related packages
 - [`node-exports-info`](https://www.npmjs.com/package/node-exports-info): the same, for the `exports` field
 - [`has-package-imports`](https://www.npmjs.com/package/has-package-imports): feature-detect your node version’s `imports` support

## Tests
Simply clone the repo, `npm install`, and run `npm test`

[package-url]: https://npmjs.org/package/node-imports-info
[npm-version-svg]: https://versionbadg.es/inspect-js/node-imports-info.svg
[npm-badge-png]: https://nodei.co/npm/node-imports-info.png?downloads=true&stars=true
[license-image]: https://img.shields.io/npm/l/node-imports-info.svg
[license-url]: LICENSE
[downloads-image]: https://img.shields.io/npm/dm/node-imports-info.svg
[downloads-url]: https://npm-stat.com/charts.html?package=node-imports-info
[codecov-image]: https://codecov.io/gh/inspect-js/node-imports-info/branch/main/graphs/badge.svg
[codecov-url]: https://app.codecov.io/gh/inspect-js/node-imports-info/
[actions-image]: https://img.shields.io/github/check-runs/inspect-js/node-imports-info/main
[actions-url]: https://github.com/inspect-js/node-imports-info/actions
