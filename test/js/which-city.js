const at = typeof location === 'undefined' ? null : location, asked = at && new URLSearchParams(at.search).get('city');
export const NEW_CITY = !!at && (asked ? asked === 'one' : /\/play\//.test(at.pathname));
