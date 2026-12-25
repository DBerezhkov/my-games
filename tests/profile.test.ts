// @vitest-environment happy-dom
import { expect, it, vi } from 'vitest'
vi.mock('socket.io-client', () => ({ io: () => ({ emit() {} }) }))
it('«Две души»: профиль со старого адреса приходит ссылкой, прежний не теряется', async () => {
  localStorage.setItem('twosouls_token', 'nyneshniy-token-000001'); location.hash = '#profile=staryy-token-0123456789'; const n = await import('../games/two-souls/client/src/net')
  expect(n.getToken()).toBe('staryy-token-0123456789'); expect(localStorage.getItem('twosouls_token_old')).toBe('nyneshniy-token-000001'); expect(location.hash).toBe('')
})
