import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { FormValidationListElement } from '../form-validation-list.js';

it('matches the CI browser image to the locked Playwright browser version', () => {
	const workflow = readFileSync('.github/workflows/ci.yml', 'utf8');
	const image = workflow.match(
		/image: mcr\.microsoft\.com\/playwright:v([\d.]+)-noble\b/,
	);
	expect(
		image,
		'A version-matched browser image is required.',
	).not.toBeNull();
	const lock = JSON.parse(readFileSync('package-lock.json', 'utf8'));
	expect(image[1]).toBe(
		lock.packages['node_modules/playwright-core'].version,
	);
	expect(image[1]).toBe(
		lock.packages['node_modules/@playwright/test'].version,
	);
});

it('authors permanent Code-first hosts and accurate field dependencies on every full demo', () => {
	for (const page of ['index', 'esm', 'unpkg']) {
		const template = document.createElement('template');
		template.innerHTML = readFileSync(`demo/${page}.html`, 'utf8');
		const doc = template.content;
		const ids = [...doc.querySelectorAll('[id]')].map((node) => node.id);
		expect(new Set(ids).size).toBe(ids.length);
		expect(doc.querySelector('#demo-tabs-controls')).not.toBeNull();
		for (const pair of doc.querySelectorAll('.code-demo-pair')) {
			const host = pair.querySelector(
				':scope > tabbed-interface[data-demo-tabs]',
			);
			expect(host?.getAttribute('presentation')).toBe('linear');
			expect(
				host.querySelectorAll(':scope > [data-demo-tab][hidden]'),
			).toHaveLength(2);
			expect(pair.closest('.demo-section').id).not.toBe('');
			const code = host.querySelector('pre');
			const live = host.querySelector('.demo');
			const shown = [
				...code.textContent.matchAll(
					/<form-validation-list\b([^>]*)>/g,
				),
			];
			const lists = [...live.querySelectorAll('form-validation-list')];
			expect(shown.length).toBe(lists.length);
			const fields = [
				...code.textContent.matchAll(
					/<(?:input|select|textarea)\b[^>]*\bid="([^"]+)"/g,
				),
			].map((match) => match[1]);
			for (const [index, match] of shown.entries()) {
				const reference = match[1].match(/\bfor="([^"]+)"/)?.[1];
				expect(reference).toBe(lists[index].getAttribute('for'));
				expect(fields).toContain(reference);
			}
			for (const id of fields)
				expect(
					[...live.querySelectorAll('input,select,textarea')].some(
						(field) => field.id === id,
					),
				).toBe(true);
			if (live.lang) {
				expect(code.lang || code.querySelector('code').lang).toBe(
					live.lang,
				);
				expect(code.getAttribute('data-language')).toBe('html');
				expect(code.textContent).not.toMatch(/\blang=/);
			}
		}
	}
});

it('describes every reflected accessor and both registration entry points', () => {
	const manifest = JSON.parse(readFileSync('custom-elements.json', 'utf8'));
	const source = manifest.modules.find(
		(module) => module.path === 'form-validation-list.js',
	);
	const declaration = source.declarations[0];
	for (const attribute of FormValidationListElement.observedAttributes) {
		const name = attribute.replace(/-([a-z])/g, (_, letter) =>
			letter.toUpperCase(),
		);
		expect(
			declaration.members.find((member) => member.name === name),
			attribute,
		).toMatchObject({
			kind: 'field',
			attribute,
			reflects: true,
		});
	}
	expect(
		declaration.members.find((member) => member.name === 'fieldId'),
	).toMatchObject({ attribute: 'for', reflects: true });
	expect(
		manifest.modules.find((module) => module.path === 'index.js').exports,
	).toContainEqual(
		expect.objectContaining({
			name: 'FormValidationListElement',
			declaration: {
				name: 'FormValidationListElement',
				module: 'form-validation-list.js',
			},
		}),
	);
	expect(
		manifest.modules.find((module) => module.path === 'define.js').exports,
	).toContainEqual(
		expect.objectContaining({
			kind: 'custom-element-definition',
			name: 'form-validation-list',
		}),
	);
});

it('keeps validated detail accurate on repeated passes before delayed presentation', () => {
	const field = document.createElement('input');
	field.id = 'contract-field';
	field.required = true;
	document.body.append(field);
	const host = document.createElement('form-validation-list');
	host.fieldId = field.id;
	host.innerHTML =
		'<ul><li data-pattern="^$">Empty permitted by this rule</li></ul>';
	document.body.append(host);
	const events = [];
	host.addEventListener('form-validation-list:validated', (event) => {
		events.push(event);
		expect(host.querySelector('[data-matched]')).toBeNull();
		expect(host.isValid).toBe(true);
		expect(field.validity.valueMissing).toBe(true);
	});
	expect(host.validate()).toBe(true);
	expect(host.validate()).toBe(true);
	expect(events).toHaveLength(2);
	for (const event of events) {
		expect([event.bubbles, event.composed, event.cancelable]).toEqual([
			true,
			true,
			false,
		]);
		expect(event.detail).toEqual({
			isValid: true,
			matchedRules: 1,
			totalRules: 1,
			field,
		});
	}
	host.remove();
	field.remove();
});
