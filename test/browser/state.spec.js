import { test, expect } from '@playwright/test';

for (const { defaultValue, prevent } of [
	{ defaultValue: '', prevent: false },
	{ defaultValue: 'A1', prevent: false },
	{ defaultValue: 'A1', prevent: true },
]) {
	test(`already-due typing work respects reset (default=${defaultValue}, prevented=${prevent})`, async ({
		page,
	}) => {
		await page.goto('/test/browser/fixture.html');
		const host = page.locator('form-validation-list');
		await expect(
			host.locator('.form-validation-list-rule-icon'),
		).toHaveCount(2);
		const result = await host.evaluate(
			async (node, options) => {
				const field = document.querySelector('#value');
				const form = field.form;
				node.inputThrottle = 25;
				field.defaultValue = options.defaultValue;
				field.value = 'bad';
				node.validate();
				const events = [];
				node.addEventListener(
					'form-validation-list:validated',
					(event) => events.push(event.detail.isValid),
				);
				if (options.prevent)
					form.addEventListener(
						'reset',
						(event) => event.preventDefault(),
						{ once: true },
					);
				field.dispatchEvent(new Event('input'));
				// Keep the timer due but unable to run until reset dispatch finishes.
				const deadline = performance.now() + 60;
				while (performance.now() < deadline) {
					/* Busy main thread. */
				}
				form.reset();
				await new Promise((resolve) => setTimeout(resolve, 100));
				return {
					events,
					value: field.value,
					valid: node.isValid,
					error: field.validity.customError,
				};
			},
			{ defaultValue, prevent },
		);
		expect(result).toEqual(
			prevent
				? { events: [false], value: 'bad', valid: false, error: true }
				: {
						events: defaultValue ? [true] : [],
						value: defaultValue,
						valid: Boolean(defaultValue),
						error: false,
					},
		);
	});
}

test('native reset restores neutral or default validation without losing focus, nodes or descriptions', async ({
	page,
}) => {
	await page.goto('/test/browser/fixture.html');
	const host = page.locator('form-validation-list');
	const field = page.locator('#value');
	await expect(host.locator('.form-validation-list-rule-icon')).toHaveCount(
		2,
	);
	await field.focus();
	await field.fill('bad');
	await expect
		.poll(() => field.evaluate((node) => node.validity.customError))
		.toBe(true);
	await host.evaluate((node) => {
		window.savedField = document.querySelector('#value');
		window.savedRule = node.querySelector('[data-pattern]');
		window.validated = [];
		node.addEventListener('form-validation-list:validated', (event) => {
			window.validated.push({
				valid: event.detail.isValid,
				value: event.detail.field.value,
			});
		});
		document.querySelector('form').reset();
	});
	await expect(field).toHaveValue('');
	await expect
		.poll(() => field.evaluate((node) => node.validity.customError))
		.toBe(false);
	await expect(host.locator('.form-validation-list-rule-state')).toHaveText([
		'',
		'',
	]);
	await expect(field).toBeFocused();
	expect(
		await host.evaluate((node) => ({
			sameField: window.savedField === document.querySelector('#value'),
			sameRule: window.savedRule === node.querySelector('[data-pattern]'),
			described:
				document
					.querySelector('#value')
					.getAttribute('aria-describedby') ===
				node.querySelector('ul').id,
			valid: node.isValid,
			events: window.validated,
		})),
	).toEqual({
		sameField: true,
		sameRule: true,
		described: true,
		valid: false,
		events: [],
	});
	await field.evaluate((node) => {
		node.defaultValue = 'A1';
		node.value = 'bad';
	});
	await host.evaluate((node) => {
		node.validate();
		window.validated = [];
		document.querySelector('form').reset();
	});
	await expect.poll(() => host.evaluate((node) => node.isValid)).toBe(true);
	expect(await page.evaluate(() => window.validated)).toEqual([
		{ valid: true, value: 'A1' },
	]);
	await expect(host.locator('[data-matched]')).toHaveCount(2);
	await expect(field).toBeFocused();
});

test('prevented resets and disconnection do not run deferred validation', async ({
	page,
}) => {
	await page.goto('/test/browser/fixture.html');
	const host = page.locator('form-validation-list');
	await expect(host.locator('.form-validation-list-rule-icon')).toHaveCount(
		2,
	);
	const result = await host.evaluate(async (node) => {
		const form = document.querySelector('form');
		const field = document.querySelector('#value');
		field.value = 'bad';
		node.validate();
		let events = 0;
		node.addEventListener('form-validation-list:validated', () => events++);
		form.addEventListener('reset', (event) => event.preventDefault(), {
			once: true,
		});
		form.reset();
		await new Promise((resolve) => setTimeout(resolve, 50));
		const prevented = {
			value: field.value,
			error: field.validity.customError,
			events,
		};
		form.reset();
		node.remove();
		await new Promise((resolve) => setTimeout(resolve, 50));
		return { prevented, events, error: field.validity.customError };
	});
	expect(result).toEqual({
		prevented: { value: 'bad', error: true, events: 0 },
		events: 0,
		error: false,
	});
});
