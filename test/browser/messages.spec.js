import { test, expect } from '@playwright/test';

test('message sources preserve native focus and the existing typing/blur announcement process', async ({
	page,
}) => {
	await page.goto('/test/browser/fixture.html');
	const host = page.locator('form-validation-list');
	const field = page.locator('#value');
	await expect(host.locator('.form-validation-list-rule-icon')).toHaveCount(
		2,
	);
	await host.evaluate((node) => {
		const script = document.createElement('script');
		script.type = 'application/json';
		script.setAttribute('data-form-validation-list-config', '');
		script.textContent = JSON.stringify({
			'announcement-message': '{total} requisitos; {matched} cumplidos',
			'rule-unmatched-message': 'Pendiente',
			'validation-message': '{matched} de {total}',
		});
		document.body.append(script);
		node.inputThrottle = 80;
		node.validate();
		window.savedRule = node.querySelector('[data-pattern]');
	});
	await field.focus();
	await field.fill('bad');
	await expect(field).not.toHaveAttribute('aria-describedby');
	const region = host.locator('[aria-live="polite"][aria-atomic="true"]');
	await expect(region).toHaveText('2 requisitos; 0 cumplidos');
	await expect(host.locator('.form-validation-list-rule-state')).toHaveText([
		'Pendiente ',
		'Pendiente ',
	]);
	await host.evaluate((node) => {
		node.ruleUnmatchedMessage = '<strong>Pending</strong>';
		node.announcementMessage = 'Next {matched}/{total}';
	});
	await expect(field).toBeFocused();
	await expect(field).toHaveValue('bad');
	await expect(region).toHaveText('2 requisitos; 0 cumplidos');
	expect(
		await host.evaluate(
			(node) => window.savedRule === node.querySelector('[data-pattern]'),
		),
	).toBe(true);
	await expect(host.locator('strong')).toHaveCount(0);
	await page.getByRole('button', { name: 'Submit' }).focus();
	await expect(region).toBeEmpty();
	await expect
		.poll(() => field.getAttribute('aria-describedby'))
		.toBeTruthy();
	await host.evaluate((node) => node.validate());
	await expect(region).toBeEmpty();
	await field.focus();
	await field.fill('A1');
	await expect(region).toHaveText('Next 2/2');
	await expect
		.poll(() => field.evaluate((node) => node.validity.customError))
		.toBe(false);
});
