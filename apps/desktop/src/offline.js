/** Shown when the site cannot be loaded. Goes back to it by itself when the connection returns. */
if (navigator.language.startsWith('he')) {
	document.documentElement.lang = 'he';
	document.documentElement.dir = 'rtl';
	document.getElementById('text').textContent = 'אין גישה ל-WizCol-Chat. בדקו את החיבור לאינטרנט.';
	document.getElementById('retry').textContent = 'ניסיון נוסף';
}

const retry = () => location.replace(new URLSearchParams(location.search).get('address'));
document.getElementById('retry').addEventListener('click', retry);
window.addEventListener('online', retry);
