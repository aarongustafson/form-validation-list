export function mount(root) {
	const form = root.querySelector('form');
	const result = form?.querySelector('.validation-message');
	if (
		!form ||
		!result ||
		form.dataset.successMessage === undefined ||
		form.dataset.errorMessage === undefined
	)
		throw new TypeError(
			'Submit feedback requires a form, result, and authored messages.',
		);

	const submit = (event) => {
		event.preventDefault();
		const valid = form.checkValidity();
		result.style.display = 'block';
		result.className = `validation-message ${valid ? 'success' : 'error'}`;
		result.textContent = valid
			? form.dataset.successMessage
			: form.dataset.errorMessage;
	};
	const reset = () => {
		result.textContent = '';
		result.className = 'validation-message';
		result.style.removeProperty('display');
	};
	const hasReset = Boolean(form.querySelector('button[type="reset"]'));
	form.addEventListener('submit', submit);
	if (hasReset) form.addEventListener('reset', reset);
	return () => {
		form.removeEventListener('submit', submit);
		if (hasReset) form.removeEventListener('reset', reset);
	};
}
