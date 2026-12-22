'use strict';

var makeGetCategoryFlags = require('node-package-field-info/makeGetCategoryFlags');

var isCategory = require('./isCategory');

/** @import { Category } from './types' */

// Categories that support patterns (wildcard *)
/** @type {{ [k in Category | '__proto__']?: k extends '__proto__' ? null : true }} */
var patternsCategories = {
	__proto__: null,
	patterns: true,
	'pattern-trailers-dollar-expansion': true,
	'pattern-trailers': true,
	'pattern-trailers+strict-segments': true,
	'pattern-trailers-no-dir-slash-loose-segments': true,
	'pattern-trailers-no-dir-slash-node-modules-suffix': true,
	'pattern-trailers-no-dir-slash-node-modules-suffix+invalid-package-config': true,
	'pattern-trailers-no-dir-slash-node-modules-suffix+ignore-number-boolean-imports': true,
	'pattern-trailers-no-dir-slash': true,
	'pattern-trailers-no-dir-slash-trailing-slash-not-found': true,
	'pattern-trailers-no-dir-slash+module-sync-node-modules-suffix': true,
	'pattern-trailers-no-dir-slash+module-sync': true,
	'pattern-trailers-no-dir-slash+module-sync-trailing-slash-not-found': true,
	'subpath-imports-slash-trailing-slash-not-found': true,
	'subpath-imports-slash': true
};

// Categories that support pattern trailers (suffix after *)
/** @type {{ [k in Category | '__proto__']?: k extends '__proto__' ? null : true }} */
var patternTrailersCategories = {
	__proto__: null,
	'pattern-trailers-dollar-expansion': true,
	'pattern-trailers': true,
	'pattern-trailers+strict-segments': true,
	'pattern-trailers-no-dir-slash-loose-segments': true,
	'pattern-trailers-no-dir-slash-node-modules-suffix': true,
	'pattern-trailers-no-dir-slash-node-modules-suffix+invalid-package-config': true,
	'pattern-trailers-no-dir-slash-node-modules-suffix+ignore-number-boolean-imports': true,
	'pattern-trailers-no-dir-slash': true,
	'pattern-trailers-no-dir-slash-trailing-slash-not-found': true,
	'pattern-trailers-no-dir-slash+module-sync-node-modules-suffix': true,
	'pattern-trailers-no-dir-slash+module-sync': true,
	'pattern-trailers-no-dir-slash+module-sync-trailing-slash-not-found': true,
	'subpath-imports-slash-trailing-slash-not-found': true,
	'subpath-imports-slash': true
};

// Categories that support directory slash imports (ending with /)
/** @type {{ [k in Category | '__proto__']?: k extends '__proto__' ? null : true }} */
var dirSlashCategories = {
	__proto__: null,
	'imports-dot-segments': true,
	imports: true,
	patterns: true,
	'pattern-trailers-dollar-expansion': true,
	'pattern-trailers': true,
	'pattern-trailers+strict-segments': true
};

// Categories that support subpath imports starting with `#/`
/** @type {{ [k in Category | '__proto__']?: k extends '__proto__' ? null : true }} */
var subpathSlashCategories = {
	__proto__: null,
	'subpath-imports-slash-trailing-slash-not-found': true,
	'subpath-imports-slash': true
};

// Categories whose targets may contain `.` or `..` path segments (rejected in 12.19 and 14.9+)
/** @type {{ [k in Category | '__proto__']?: k extends '__proto__' ? null : true }} */
var dotSegmentTargetsCategories = {
	__proto__: null,
	'imports-dot-segments': true
};

// Categories that reject percent-encoded dot segments (eg `%2e`) and case-insensitive `node_modules` segments,
// in targets and in `*` pattern matches (added in 17.1, backported to 16.14)
/** @type {{ [k in Category | '__proto__']?: k extends '__proto__' ? null : true }} */
var strictSegmentsCategories = {
	__proto__: null,
	'pattern-trailers+strict-segments': true,
	'pattern-trailers-no-dir-slash-node-modules-suffix': true,
	'pattern-trailers-no-dir-slash-node-modules-suffix+invalid-package-config': true,
	'pattern-trailers-no-dir-slash-node-modules-suffix+ignore-number-boolean-imports': true,
	'pattern-trailers-no-dir-slash': true,
	'pattern-trailers-no-dir-slash-trailing-slash-not-found': true,
	'pattern-trailers-no-dir-slash+module-sync-node-modules-suffix': true,
	'pattern-trailers-no-dir-slash+module-sync': true,
	'pattern-trailers-no-dir-slash+module-sync-trailing-slash-not-found': true,
	'subpath-imports-slash-trailing-slash-not-found': true,
	'subpath-imports-slash': true
};

// Categories where a bare builtin module name (eg `"#x": "fs"`) is a valid target, under `import` only
// (added in 17.1, backported to 16.14)
/** @type {{ [k in Category | '__proto__']?: k extends '__proto__' ? null : true }} */
var builtinTargetsCategories = {
	__proto__: null,
	'pattern-trailers+strict-segments': true,
	'pattern-trailers-no-dir-slash-node-modules-suffix': true,
	'pattern-trailers-no-dir-slash-node-modules-suffix+invalid-package-config': true,
	'pattern-trailers-no-dir-slash-node-modules-suffix+ignore-number-boolean-imports': true,
	'pattern-trailers-no-dir-slash': true,
	'pattern-trailers-no-dir-slash-trailing-slash-not-found': true,
	'pattern-trailers-no-dir-slash+module-sync-node-modules-suffix': true,
	'pattern-trailers-no-dir-slash+module-sync': true,
	'pattern-trailers-no-dir-slash+module-sync-trailing-slash-not-found': true,
	'subpath-imports-slash-trailing-slash-not-found': true,
	'subpath-imports-slash': true
};

// Categories whose package scope lookup stops at any directory whose name ends with `node_modules` (eg `foo_node_modules`),
// not only at a `node_modules` directory (fixed in 21.6, not backported)
/** @type {{ [k in Category | '__proto__']?: k extends '__proto__' ? null : true }} */
var nodeModulesSuffixCategories = {
	__proto__: null,
	'imports-dot-segments': true,
	imports: true,
	patterns: true,
	'pattern-trailers-dollar-expansion': true,
	'pattern-trailers': true,
	'pattern-trailers+strict-segments': true,
	'pattern-trailers-no-dir-slash-loose-segments': true,
	'pattern-trailers-no-dir-slash-node-modules-suffix': true,
	'pattern-trailers-no-dir-slash-node-modules-suffix+invalid-package-config': true,
	'pattern-trailers-no-dir-slash-node-modules-suffix+ignore-number-boolean-imports': true,
	'pattern-trailers-no-dir-slash+module-sync-node-modules-suffix': true
};

// Categories that substitute a `*` pattern match with `String.prototype.replace` and a string replacement,
// so `$$`, `$&`, `` $` ``, and `$'` in the matched part of the specifier are replacement patterns (fixed in 16.10, not backported)
/** @type {{ [k in Category | '__proto__']?: k extends '__proto__' ? null : true }} */
var patternDollarExpansionCategories = {
	__proto__: null,
	patterns: true,
	'pattern-trailers-dollar-expansion': true
};

// Categories where `require` finalizes an `imports` target with the ESM resolver, as `import` does: only the exact file,
// a directory throws `ERR_UNSUPPORTED_DIR_IMPORT`, and symlinks are not resolved (14.9 switched to the CJS finalizer; the 12.19 backport already had it)
/** @type {{ [k in Category | '__proto__']?: k extends '__proto__' ? null : true }} */
var requireESMFinalizationCategories = {
	__proto__: null,
	'imports-dot-segments': true
};

// Categories that resolve a bare package `imports` target (eg `"#dep": "dep"`) from the importing file's directory,
// not from the directory of the `package.json` that has the `imports` field (14.9 switched to the `package.json` URL; the 12.19 backport already had it)
/** @type {{ [k in Category | '__proto__']?: k extends '__proto__' ? null : true }} */
var bareTargetsFromImporterCategories = {
	__proto__: null,
	'imports-dot-segments': true
};

// Categories where the ESM resolver throws for a bare specifier under `import` (eg `dep`), or a bare package `imports` target under either
// module system (eg `"#dep": "dep"`), that names a package's main entry when the package directory has no `package.json`, instead of
// falling back to its `index.js` (the ESM resolver before 14.9; 14.9 removed the check, and the 12.19 backport never had it)
/** @type {{ [k in Category | '__proto__']?: k extends '__proto__' ? null : true }} */
var esmMainRequiresPackageJSONCategories = {
	__proto__: null,
	'pre-imports-hash-fragment': true,
	'imports-dot-segments': true
};

// Categories without `imports` support where, under `import`, the ESM package lookup builds the URL `./node_modules/<name>/package.json`
// from a `#` specifier, so the `#` starts a URL fragment: `#a` throws `ERR_MODULE_NOT_FOUND`, and `#a/b.js` resolves to `./node_modules/b.js`,
// relative to the importing file (the ESM resolver of 12.0 - 14.5; the earlier experimental loader did not)
/** @type {{ [k in Category | '__proto__']?: k extends '__proto__' ? null : true }} */
var importHashFragmentCategories = {
	__proto__: null,
	'pre-imports-hash-fragment': true
};

// Categories where, under `require`, a malformed `package.json` throws the `SyntaxError` from `JSON.parse` (with its message prefixed),
// not `ERR_INVALID_PACKAGE_CONFIG` (changed in 21.0, not backported)
/** @type {{ [k in Category | '__proto__']?: k extends '__proto__' ? null : true }} */
var requireJSONSyntaxErrorCategories = {
	__proto__: null,
	'imports-dot-segments': true,
	imports: true,
	patterns: true,
	'pattern-trailers-dollar-expansion': true,
	'pattern-trailers': true,
	'pattern-trailers+strict-segments': true,
	'pattern-trailers-no-dir-slash-loose-segments': true,
	'pattern-trailers-no-dir-slash-node-modules-suffix': true,
	'pattern-trailers-no-dir-slash+module-sync-node-modules-suffix': true
};

// Categories where, under `require`, a number or boolean `imports` field throws `ERR_PACKAGE_IMPORT_NOT_DEFINED` for every `#` specifier,
// instead of being ignored (21.5's C++ `package.json` reader ignores it, so `require` falls back to `node_modules`; not backported)
/** @type {{ [k in Category | '__proto__']?: k extends '__proto__' ? null : true }} */
var requireNumberBooleanImportsThrowsCategories = {
	__proto__: null,
	'imports-dot-segments': true,
	imports: true,
	patterns: true,
	'pattern-trailers-dollar-expansion': true,
	'pattern-trailers': true,
	'pattern-trailers+strict-segments': true,
	'pattern-trailers-no-dir-slash-loose-segments': true,
	'pattern-trailers-no-dir-slash-node-modules-suffix': true,
	'pattern-trailers-no-dir-slash-node-modules-suffix+invalid-package-config': true,
	'pattern-trailers-no-dir-slash+module-sync-node-modules-suffix': true
};

// Categories where, under `import`, a target path ending in `/` that is not an existing directory throws `ERR_MODULE_NOT_FOUND`,
// not `ERR_UNSUPPORTED_DIR_IMPORT`: the path is stat'ed as is (before 14.9; the 12.19 backport never did), or a `StringPrototypeEndsWith`
// call has the wrong receiver (added in 22.10 and 23.0, fixed in 25.9, and backported to 24.15 and 22.22.3)
/** @type {{ [k in Category | '__proto__']?: k extends '__proto__' ? null : true }} */
var importTrailingSlashNotFoundCategories = {
	__proto__: null,
	'imports-dot-segments': true,
	'pattern-trailers-no-dir-slash-trailing-slash-not-found': true,
	'pattern-trailers-no-dir-slash+module-sync-trailing-slash-not-found': true,
	'subpath-imports-slash-trailing-slash-not-found': true
};

module.exports = makeGetCategoryFlags(isCategory, {
	patterns: patternsCategories,
	patternTrailers: patternTrailersCategories,
	dirSlash: dirSlashCategories,
	subpathSlash: subpathSlashCategories,
	dotSegmentTargets: dotSegmentTargetsCategories,
	strictSegments: strictSegmentsCategories,
	builtinTargets: builtinTargetsCategories,
	nodeModulesSuffix: nodeModulesSuffixCategories,
	patternDollarExpansion: patternDollarExpansionCategories,
	requireESMFinalization: requireESMFinalizationCategories,
	bareTargetsFromImporter: bareTargetsFromImporterCategories,
	esmMainRequiresPackageJSON: esmMainRequiresPackageJSONCategories,
	importHashFragment: importHashFragmentCategories,
	requireJSONSyntaxError: requireJSONSyntaxErrorCategories,
	requireNumberBooleanImportsThrows: requireNumberBooleanImportsThrowsCategories,
	importTrailingSlashNotFound: importTrailingSlashNotFoundCategories
});
