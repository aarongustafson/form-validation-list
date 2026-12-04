import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { FormValidationListElement } from '../form-validation-list.js';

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
