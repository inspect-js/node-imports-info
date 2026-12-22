'use strict';

var makeGetFlagsForRange = require('node-package-field-info/makeGetFlagsForRange');

var getCategoriesForRange = require('./getCategoriesForRange');
var getCategoryFlags = require('./getCategoryFlags');

/** @type {typeof import('./getFlagsForRange')} */
module.exports = makeGetFlagsForRange(getCategoriesForRange, getCategoryFlags, {
	// `true` means something is supported or allowed: only guaranteed if `true` in every version
	patterns: 'feature',
	patternTrailers: 'feature',
	dirSlash: 'feature',
	subpathSlash: 'feature',
	dotSegmentTargets: 'feature',
	builtinTargets: 'feature',
	// `true` means something is rejected: applies if `true` in any version
	strictSegments: 'restriction',
	// `true` means the package scope lookup can stop early, so an `imports` field further up is not found: applies if `true` in any version
	nodeModulesSuffix: 'restriction',
	// `true` means a `*` match containing `$` may resolve differently somewhere in the range: applies if `true` in any version
	patternDollarExpansion: 'restriction',
	// `true` means a `require` target may resolve only to the exact file, with no extension or directory lookup: applies if `true` in any version
	requireESMFinalization: 'restriction',
	// `true` means a bare package target may resolve to a different copy of the package: applies if `true` in any version
	bareTargetsFromImporter: 'restriction',
	// `true` means a bare specifier or target naming a package without a `package.json` may fail to resolve: applies if `true` in any version
	esmMainRequiresPackageJSON: 'restriction',
	// `true` means a `#` specifier under `import` may be resolved as a URL fragment, not as a package name: applies if `true` in any version
	importHashFragment: 'restriction',
	// `true` means a malformed `package.json` may throw a `SyntaxError` under `require`: applies if `true` in any version
	requireJSONSyntaxError: 'restriction',
	// `true` means a number or boolean `imports` field may make `require` of a `#` specifier throw: applies if `true` in any version
	requireNumberBooleanImportsThrows: 'restriction',
	// `true` means a trailing-slash target that is not a directory may throw `ERR_MODULE_NOT_FOUND` under `import`: applies if `true` in any version
	importTrailingSlashNotFound: 'restriction'
});
