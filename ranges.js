'use strict';

/** @type {typeof import('./ranges.d.ts')} */
module.exports = {
	__proto__: null,
	'^24.15 || >= 25.9': 'subpath-imports-slash', // trailing-slash `ERR_UNSUPPORTED_DIR_IMPORT` restored in 25.9, backported to 24.15 and 22.22.3
	'24.14.x || 25.4 - 25.8': 'subpath-imports-slash-trailing-slash-not-found', // `#/` allowed in 25.4, backported to 24.14
	'22.22.3 - 22': 'pattern-trailers-no-dir-slash+module-sync', // trailing-slash `ERR_UNSUPPORTED_DIR_IMPORT` restored in 22.22.3
	'22.12 - 22.22.2 || 23 - 24.13 || 25 - 25.3': 'pattern-trailers-no-dir-slash+module-sync-trailing-slash-not-found', // module-sync added in 22.12, backported to 20.19
	'^20.19': 'pattern-trailers-no-dir-slash+module-sync-node-modules-suffix', // module-sync backported to 20.19, which lacks the exact `node_modules` scope boundary
	'22.10 - 22.11': 'pattern-trailers-no-dir-slash-trailing-slash-not-found', // `import` of a trailing-slash non-directory gives `ERR_MODULE_NOT_FOUND` in 22.10 (also in 23.0)
	'21.6 - 21 || 22.0 - 22.9': 'pattern-trailers-no-dir-slash', // exact `node_modules` scope boundary in 21.6, not backported
	'21.5.x': 'pattern-trailers-no-dir-slash-node-modules-suffix+ignore-number-boolean-imports', // `require` ignores a number or boolean `imports` in 21.5 (C++ `package.json` reader), not backported
	'21.0 - 21.4': 'pattern-trailers-no-dir-slash-node-modules-suffix+invalid-package-config', // `require` throws `ERR_INVALID_PACKAGE_CONFIG` for a malformed `package.json` in 21.0, not backported
	'17.1 - 20.18': 'pattern-trailers-no-dir-slash-node-modules-suffix', // strict segment validation and builtin targets added in 17.1, backported to 16.14
	'17.0.x': 'pattern-trailers-no-dir-slash-loose-segments', // folder mappings removed in 17.0
	'16.14 - 16': 'pattern-trailers+strict-segments', // strict segment validation and builtin targets backported to 16.14
	'16.10 - 16.13': 'pattern-trailers', // pattern trailers added in 16.10; `$` in a `*` match substituted literally since 16.10, not backported
	'^14.19': 'pattern-trailers-dollar-expansion', // pattern trailers backported to 14.19
	'^12.20 || 14.13 - 14.18 || 15.x || 16.0 - 16.9': 'patterns', // `*` patterns added in 12.20, 14.13
	'~12.19 || 14.9 - 14.12': 'imports', // `.`/`..` target segments rejected in 14.9 (and in 12.19)
	'14.6 - 14.8': 'imports-dot-segments', // `imports` field added in 14.6, backported to 12.19
	'12.0 - 12.18 || 13 - 14.5': 'pre-imports-hash-fragment', // the ESM resolver of 12.0 - 14.5 puts a `#` specifier in a URL, where `#` starts a fragment
	'< 12': 'pre-imports'
};
