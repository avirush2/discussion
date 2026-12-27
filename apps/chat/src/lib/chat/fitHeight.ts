/**
 * Makes a text box as high as its text, in browsers that do not know the CSS
 * `field-sizing: content` (Safari before 26.2, Firefox before 152). There the box
 * stays one line high and hides the rest. The CSS `max-height` still limits it.
 */
export function fitHeight(box: HTMLTextAreaElement) {
	if (CSS.supports('field-sizing', 'content')) return;
	// The row keeps its height while the box is measured, or the messages above would move.
	const row = box.parentElement;
	if (row) row.style.minHeight = `${row.offsetHeight}px`;
	// Back to one line first: the height of the text is never less than that of the box.
	box.style.height = 'auto';
	box.style.height = `${box.scrollHeight}px`;
	if (row) row.style.minHeight = '';
}
