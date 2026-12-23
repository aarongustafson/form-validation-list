import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';

it('publishes the complete walkthrough with fields, rules, configuration and language scopes', () => {
	const catalog = JSON.parse(readFileSync('examples/catalog.json', 'utf8'));
	expect(catalog.examples.map(({ id }) => id)).toEqual([
		'username-requirements',
		'password-requirements',
		'validate-on-blur',
		'check-requirements-button',
		'shared-validation-messages',
		'spanish-validation-messages',
		'custom-icons-and-colors',
		'custom-css-classes',
		'esm-class-registration',
		'unpkg-guarded-registration',
	]);
	expect(
		catalog.examples.filter(({ storybook }) => storybook !== false),
	).toHaveLength(8);
	for (const example of catalog.examples) {
		const fragment = document.createElement('template');
		fragment.innerHTML = example.html;
		for (const host of fragment.content.querySelectorAll(
			'form-validation-list',
		)) {
			const field = fragment.content.querySelector(
				`[id="${host.getAttribute('for')}"]`,
			);
			expect(field, example.id).not.toBeNull();
			expect(
				host.querySelectorAll('[data-pattern]').length,
			).toBeGreaterThan(0);
			expect(
				example.sources.map(({ code }) => code).join('\n'),
				example.id,
			).toContain(field.id);
			if (field.required)
				expect(field.closest('form'), example.id).not.toBeNull();
		}
		for (const link of example.description.matchAll(/href="([^"]+)"/g))
			expect(link[1]).toMatch(/^https:\/\//);
	}
	const shared = catalog.examples.find(
		({ id }) => id === 'shared-validation-messages',
	);
	expect(shared.html).toContain('data-form-validation-list-config');
	expect(shared.html).toContain('Reference ready');
	const spanish = catalog.examples.find(
		({ id }) => id === 'spanish-validation-messages',
	);
	expect(spanish.lang).toBe('es');
	expect(spanish.html).not.toMatch(/\blang=/);
	expect(spanish.html).toContain('Por favor, cumple todos los requisitos');
	const pkg = JSON.parse(readFileSync('package.json', 'utf8'));
	expect(pkg.exports['./examples/catalog.json']).toBe(
		'./examples/catalog.json',
	);
	expect(pkg.files).toContain('examples/catalog.json');
});
