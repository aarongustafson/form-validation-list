import '@aarongustafson/form-validation-list/define.js';

const list = document.createElement('form-validation-list');
const valid: boolean = list.validate();
list.addEventListener('form-validation-list:validated', (event) => {
	const total: number = event.detail.totalRules;
	void total;
});
void valid;
