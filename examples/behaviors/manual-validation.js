export function mount(root) {
	const form = root.querySelector('#form4');
	const validationList = root.querySelector('#api-validation');
	const field = root.querySelector('#api-field');
	const button = root.querySelector('#check-validity');
	const result = root.querySelector('#message4');
	if (
		!form ||
		!validationList ||
		!field ||
		!button ||
		!result ||
		result.dataset.resultMessage === undefined ||
		result.dataset.validMessage === undefined ||
		result.dataset.invalidMessage === undefined
	)
		throw new TypeError(
			'Manual validation requires its form, controls, result, and authored messages.',
		);

	const report = (event) => {
		const { matchedRules, totalRules } = event.detail;
		result.textContent = result.dataset.resultMessage
			.replaceAll('{matched}', String(matchedRules))
			.replaceAll('{total}', String(totalRules))
			.replaceAll(
				'{validity}',
				field.checkValidity()
					? result.dataset.validMessage
					: result.dataset.invalidMessage,
			);
	};
	const check = () => validationList.validate();
	const submit = (event) => event.preventDefault();
	validationList.addEventListener('form-validation-list:validated', report);
	button.addEventListener('click', check);
	form.addEventListener('submit', submit);
	return () => {
		validationList.removeEventListener(
			'form-validation-list:validated',
			report,
		);
		button.removeEventListener('click', check);
		form.removeEventListener('submit', submit);
	};
}
