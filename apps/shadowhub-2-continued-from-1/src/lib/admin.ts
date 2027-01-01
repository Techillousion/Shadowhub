import { ZiteError } from 'zitejs/backend';

export const ADMINS = ['vnguyen2033@spencerschools.org', 'verne0411ia@gmail.com'];
export const PROTECTED = ['verne0411ia@gmail.com'];
export const isAdmin = (email?: string) => !!email && ADMINS.includes(email.toLowerCase());
export const isProtected = (email: string) => PROTECTED.includes(email.toLowerCase()) || email.toLowerCase().split('@')[0] === 'verne0411ia';

export function assertAdmin(email: string, password?: string) {
  if (!isAdmin(email)) throw new ZiteError({ code: 'FORBIDDEN', message: 'Not an admin', userFacingMessage: 'Access denied.' });
  if (password !== undefined && password !== process.env.ZITE_ADMIN_PASSWORD)
    throw new ZiteError({ code: 'UNAUTHORIZED', message: 'Bad admin password', userFacingMessage: 'Wrong password.' });
}

export const DEVS = ['jules0411ia@gmail.com', 'jnguyen2033@spencerschools.org', 'waltonchase2014@gmail.com'];
export const isDev = (email?: string) => !!email && DEVS.includes(email.toLowerCase());
export const isStaff = (email?: string) => isAdmin(email) || isDev(email);
export function assertStaff(email: string) {
  if (!isStaff(email)) throw new ZiteError({ code: 'FORBIDDEN', message: 'Not staff', userFacingMessage: 'Only admins and devs can do this.' });
}
