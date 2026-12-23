import { afterEach, expect, it, vi } from 'vitest';
import { mount as mountSubmit } from '../examples/behaviors/submit-feedback.js';
import { mount as mountManual } from '../examples/behaviors/manual-validation.js';

afterEach(() => {
	document.body.replaceChildren();
	vi.restoreAllMocks();
});

it('uses authored submit messages and cleans up submit/reset listeners before remounting', () => {
	document.body.innerHTML = `<section><form data-success-message="Listo" data-error-message="Pendiente">
		<input required><button type="reset">Reset</button>
		<div class="validation-message" role="status"></div>
	</form></section>`;
	const root = document.querySelector('section');
	const form = root.querySelector('form');
	const result = root.querySelector('[role="status"]');
	const validity = vi.spyOn(form, 'checkValidity').mockReturnValue(true);
	let cleanup = mountSubmit(root);
	form.dispatchEvent(new Event('submit', { cancelable: true }));
	expect(result.textContent).toBe('Listo');
	expect(result.classList.contains('success')).toBe(true);
	form.dispatchEvent(new Event('reset'));
	expect(result.textContent).toBe('');
	expect(result.style.display).toBe('');
	cleanup();
	validity.mockClear();
	form.dispatchEvent(new Event('submit', { cancelable: true }));
	expect(validity).not.toHaveBeenCalled();
	cleanup = mountSubmit(root);
	validity.mockReturnValue(false);
	form.dispatchEvent(new Event('submit', { cancelable: true }));
	expect(validity).toHaveBeenCalledTimes(1);
	expect(result.textContent).toBe('Pendiente');
	expect(result.classList.contains('error')).toBe(true);
	cleanup();
});

it('scopes manual validation to its root, reports native validity and removes every listener', () => {
	document.body.innerHTML = `<div id="api-validation"></div><section>
		<form id="form4"><input id="api-field" required>
		<form-validation-list id="api-validation"></form-validation-list>
		<button type="button" id="check-validity">Check</button>
		<div id="message4" role="status" data-result-message="{matched}/{total}: {validity}"
			data-valid-message="valid" data-invalid-message="invalid"></div></form>
	</section>`;
	const root = document.querySelector('section');
	const host = root.querySelector('form-validation-list');
	const result = root.querySelector('#message4');
	host.validate = vi.fn(() =>
		host.dispatchEvent(
			new CustomEvent('form-validation-list:validated', {
				detail: { matchedRules: 2, totalRules: 2 },
			}),
		),
	);
	const cleanup = mountManual(root);
	root.querySelector('button').click();
	expect(host.validate).toHaveBeenCalledTimes(1);
	expect(result.textContent).toBe('2/2: invalid');
	root.querySelector('input').value = 'abc';
	root.querySelector('button').click();
	expect(result.textContent).toBe('2/2: valid');
	expect(
		root
			.querySelector('form')
			.dispatchEvent(new Event('submit', { cancelable: true })),
	).toBe(false);
	cleanup();
	root.querySelector('button').click();
	expect(host.validate).toHaveBeenCalledTimes(2);
	expect(
		root
			.querySelector('form')
			.dispatchEvent(new Event('submit', { cancelable: true })),
	).toBe(true);
});
