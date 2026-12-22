'use strict';

var test = require('tape');
var forEach = require('for-each');

var getConditionsForCategory = require('../getConditionsForCategory');
var getRangePairs = require('../getRangePairs');

test('getConditionsForCategory', function (t) {
	t['throws'](
		// @ts-expect-error
		function () { getConditionsForCategory('not a category'); },
		RangeError,
		'invalid category throws'
	);

	forEach(getRangePairs(), function (pair) {
		var category = pair[1];
		t.test('category: ' + category, function (st) {
			if (category === 'pre-imports' || category === 'pre-imports-hash-fragment') {
				st.equal(
					getConditionsForCategory(category),
					null,
					'a category without the imports field yields null'
				);
			} else {
				st.ok(Array.isArray(getConditionsForCategory(category)), 'moduleSystem none: returns an array');
				st.ok(Array.isArray(getConditionsForCategory(category, 'require')), 'moduleSystem require: returns an array');
				st.ok(Array.isArray(getConditionsForCategory(category, 'import')), 'moduleSystem import: returns an array');

				st['throws'](
					// @ts-expect-error
					function () { getConditionsForCategory(category, 'not a thing'); },
					TypeError,
					'invalid moduleSystem throws'
				);
			}

			st.end();
		});
	});

	t.deepEqual(
		getConditionsForCategory('imports'),
		['import', 'node', 'require', 'default'],
		'`imports` has the base conditions'
	);
	t.deepEqual(
		getConditionsForCategory('imports-dot-segments'),
		['import', 'node', 'require', 'default'],
		'`imports-dot-segments` has the base conditions'
	);
	t.deepEqual(
		getConditionsForCategory('patterns'),
		['import', 'node', 'require', 'default'],
		'`patterns` has the base conditions'
	);
	t.deepEqual(
		getConditionsForCategory('pattern-trailers-dollar-expansion'),
		['import', 'node-addons', 'node', 'require', 'default'],
		'`pattern-trailers-dollar-expansion` adds the `node-addons` condition'
	);
	t.deepEqual(
		getConditionsForCategory('pattern-trailers'),
		['import', 'node-addons', 'node', 'require', 'default'],
		'`pattern-trailers` adds the `node-addons` condition'
	);
	t.deepEqual(
		getConditionsForCategory('pattern-trailers+strict-segments'),
		['import', 'node-addons', 'node', 'require', 'default'],
		'`pattern-trailers+strict-segments` has the `node-addons` condition'
	);
	t.deepEqual(
		getConditionsForCategory('pattern-trailers-no-dir-slash-loose-segments'),
		['import', 'node-addons', 'node', 'require', 'default'],
		'`pattern-trailers-no-dir-slash-loose-segments` has the `node-addons` condition'
	);
	t.deepEqual(
		getConditionsForCategory('pattern-trailers-no-dir-slash-node-modules-suffix'),
		['import', 'node-addons', 'node', 'require', 'default'],
		'`pattern-trailers-no-dir-slash-node-modules-suffix` has the `node-addons` condition'
	);
	t.deepEqual(
		getConditionsForCategory('pattern-trailers-no-dir-slash-node-modules-suffix+invalid-package-config'),
		['import', 'node-addons', 'node', 'require', 'default'],
		'`pattern-trailers-no-dir-slash-node-modules-suffix+invalid-package-config` has the `node-addons` condition'
	);
	t.deepEqual(
		getConditionsForCategory('pattern-trailers-no-dir-slash-node-modules-suffix+ignore-number-boolean-imports'),
		['import', 'node-addons', 'node', 'require', 'default'],
		'`pattern-trailers-no-dir-slash-node-modules-suffix+ignore-number-boolean-imports` has the `node-addons` condition'
	);
	t.deepEqual(
		getConditionsForCategory('pattern-trailers-no-dir-slash'),
		['import', 'node-addons', 'node', 'require', 'default'],
		'`pattern-trailers-no-dir-slash` has the `node-addons` condition'
	);
	t.deepEqual(
		getConditionsForCategory('pattern-trailers-no-dir-slash-trailing-slash-not-found'),
		['import', 'node-addons', 'node', 'require', 'default'],
		'`pattern-trailers-no-dir-slash-trailing-slash-not-found` has the `node-addons` condition'
	);
	t.deepEqual(
		getConditionsForCategory('pattern-trailers-no-dir-slash+module-sync-node-modules-suffix'),
		['import', 'node-addons', 'node', 'require', 'module-sync', 'default'],
		'`pattern-trailers-no-dir-slash+module-sync-node-modules-suffix` adds both `node-addons` and `module-sync`'
	);
	t.deepEqual(
		getConditionsForCategory('pattern-trailers-no-dir-slash+module-sync'),
		['import', 'node-addons', 'node', 'require', 'module-sync', 'default'],
		'`pattern-trailers-no-dir-slash+module-sync` adds both `node-addons` and `module-sync`'
	);
	t.deepEqual(
		getConditionsForCategory('pattern-trailers-no-dir-slash+module-sync-trailing-slash-not-found'),
		['import', 'node-addons', 'node', 'require', 'module-sync', 'default'],
		'`pattern-trailers-no-dir-slash+module-sync-trailing-slash-not-found` adds both `node-addons` and `module-sync`'
	);
	t.deepEqual(
		getConditionsForCategory('subpath-imports-slash-trailing-slash-not-found'),
		['import', 'node-addons', 'node', 'require', 'module-sync', 'default'],
		'`subpath-imports-slash-trailing-slash-not-found` has both `node-addons` and `module-sync`'
	);
	t.deepEqual(
		getConditionsForCategory('subpath-imports-slash'),
		['import', 'node-addons', 'node', 'require', 'module-sync', 'default'],
		'`subpath-imports-slash` has both `node-addons` and `module-sync`'
	);

	t.end();
});
