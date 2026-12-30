const mounts = [];
const root0 = document
	.getElementById('username-requirements')
	?.querySelector(
		':scope > .code-demo-pair > .demo, :scope > .code-demo-pair > tabbed-interface[data-demo-tabs] > .demo',
	);
if (root0) {
	mounts.push(
		import('../examples/./behaviors/submit-feedback.js')
			.then(({ mount: mount0 }) => {
				if (root0.isConnected) mount0(root0);
			})
			.catch((error) =>
				console.error(
					'Example behavior could not load:',
					'username-requirements',
					error,
				),
			),
	);
}
const root1 = document
	.getElementById('password-requirements')
	?.querySelector(
		':scope > .code-demo-pair > .demo, :scope > .code-demo-pair > tabbed-interface[data-demo-tabs] > .demo',
	);
if (root1) {
	mounts.push(
		import('../examples/./behaviors/submit-feedback.js')
			.then(({ mount: mount1 }) => {
				if (root1.isConnected) mount1(root1);
			})
			.catch((error) =>
				console.error(
					'Example behavior could not load:',
					'password-requirements',
					error,
				),
			),
	);
}
const root2 = document
	.getElementById('check-requirements-button')
	?.querySelector(
		':scope > .code-demo-pair > .demo, :scope > .code-demo-pair > tabbed-interface[data-demo-tabs] > .demo',
	);
if (root2) {
	mounts.push(
		import('../examples/./behaviors/manual-validation.js')
			.then(({ mount: mount2 }) => {
				if (root2.isConnected) mount2(root2);
			})
			.catch((error) =>
				console.error(
					'Example behavior could not load:',
					'check-requirements-button',
					error,
				),
			),
	);
}
const root3 = document
	.getElementById('spanish-validation-messages')
	?.querySelector(
		':scope > .code-demo-pair > .demo, :scope > .code-demo-pair > tabbed-interface[data-demo-tabs] > .demo',
	);
if (root3) {
	mounts.push(
		import('../examples/./behaviors/submit-feedback.js')
			.then(({ mount: mount3 }) => {
				if (root3.isConnected) mount3(root3);
			})
			.catch((error) =>
				console.error(
					'Example behavior could not load:',
					'spanish-validation-messages',
					error,
				),
			),
	);
}
const root4 = document
	.getElementById('custom-icons-and-colors')
	?.querySelector(
		':scope > .code-demo-pair > .demo, :scope > .code-demo-pair > tabbed-interface[data-demo-tabs] > .demo',
	);
if (root4) {
	mounts.push(
		import('../examples/./behaviors/submit-feedback.js')
			.then(({ mount: mount4 }) => {
				if (root4.isConnected) mount4(root4);
			})
			.catch((error) =>
				console.error(
					'Example behavior could not load:',
					'custom-icons-and-colors',
					error,
				),
			),
	);
}
await Promise.all(mounts);
