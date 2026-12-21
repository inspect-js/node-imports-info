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
	// `true` means a `require` target may resolve only to the exact file, with no extension or directory lookup: applies if `true` in any version
	requireESMFinalization: 'restriction'
});
