import {
	FormValidationListElement,
	type FormValidationListValidatedDetail,
} from '@aarongustafson/form-validation-list';

const list = new FormValidationListElement();
list.announcementMessage = '';
list.ruleMatchedMessage = 'Done';
list.ruleUnmatchedMessage = null;
const authored: string | null = list.announcementMessage;
void authored;
list.fieldId = undefined;
list.inputThrottle = null;
list.addEventListener('form-validation-list:validated', function (event) {
	const detail: FormValidationListValidatedDetail = event.detail;
	const field: HTMLElement = detail.field;
	const matched: number = detail.matchedRules;
	const valid: boolean = this.isValid;
	void [field, matched, valid];
});
const listener = (event: CustomEvent<FormValidationListValidatedDetail>) => {
	void event.detail.totalRules;
};
list.addEventListener('form-validation-list:validated', listener);
list.removeEventListener('form-validation-list:validated', listener);
list.addEventListener('keydown', function (event) {
	void [event.key, this.validate()];
});
list.addEventListener('application:event', null);
// @ts-expect-error State is read only.
list.isValid = true;
// @ts-expect-error A class-only import does not register the default tag.
document.createElement('form-validation-list').validate();
