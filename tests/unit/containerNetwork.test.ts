import { expect, test, vi } from 'vitest';
import { session } from 'electron';
import { ContainerNetwork } from '../../src/main/network/ContainerNetwork';
import { createDefaultWorkspace } from '../../src/main/domain/workspace';
import type { SavedNetwork } from '../../src/shared/network';

vi.mock('electron', () => ({ session: { fromPartition: vi.fn() }, webContents: { getAllWebContents: () => [] } }));

function fixture() {
  const network = new ContainerNetwork('unused', vi.fn());
  const container = createDefaultWorkspace().containers[0];
  const webRequest = {
    onBeforeRequest: vi.fn(), onBeforeRedirect: vi.fn(), onErrorOccurred: vi.fn(), onCompleted: vi.fn()
  };
  const resolveProxy = vi.fn<() => Promise<string>>();
  const setProxy = vi.fn();
  vi.mocked(session.fromPartition).mockReturnValue({ webRequest, resolveProxy, setProxy,
    closeAllConnections: vi.fn(), clearAuthCache: vi.fn() } as unknown as Electron.Session);
  const ses = network.watch(container.id);
  const request = (url = 'https://example.test/') => new Promise<boolean>(resolve => {
    webRequest.onBeforeRequest.mock.calls[0][0]({ id: 1, url }, ({ cancel }: { cancel: boolean }) => resolve(cancel));
  });
  return { network, container, ses, resolveProxy, setProxy, request };
}

const profile = { mode: 'proxy', protocol: 'http', host: 'proxy.test', port: 80, username: '' } as const;

test('only accepts the configured hop, including for WebSockets, after restore', async () => {
  const { network, ses, container, resolveProxy, request } = fixture();
  expect(await request()).toBe(true);
  await network.restore(ses, { ...container, network: profile }, []);
  for (const result of ['DIRECT', 'PROXY proxy.test:80; DIRECT', 'PROXY other.test:80', 'SOCKS5 proxy.test:80', '']) {
    resolveProxy.mockResolvedValueOnce(result);
    expect(await request('wss://example.test/socket')).toBe(true);
  }
  resolveProxy.mockRejectedValueOnce(new Error('resolution failed'));
  expect(await request()).toBe(true);
  expect(network.hasRequests(container.id)).toBe(false);
  resolveProxy.mockResolvedValueOnce('PROXY proxy.test:80');
  expect(await request()).toBe(false);
});

test.each(['system', 'direct'])('rejects a shared profile corrupted to %s', async mode => {
  const { network, ses, container, request, setProxy } = fixture();
  const profiles = [{ id: 'shared', name: 'test', profile: { mode } }] as unknown as SavedNetwork[];
  await network.restore(ses, { ...container, networkProfileId: 'shared' }, profiles);
  expect(await request()).toBe(true);
  expect(setProxy).not.toHaveBeenCalled();
  expect(network.status(container.id)).toContain('已暂停联网');
});

test('blocks traffic during a failed change and restores only the previous proxy', async () => {
  const { network, ses, container, request, setProxy, resolveProxy } = fixture();
  await network.restore(ses, { ...container, network: profile }, []);
  resolveProxy.mockResolvedValue('PROXY proxy.test:80');
  const change = network.update(container, { profile: { ...profile, port: 81 } }, [], () => null);
  expect(await request()).toBe(true);
  await expect(change).rejects.toThrow('无法保存');
  expect(setProxy).toHaveBeenLastCalledWith(expect.objectContaining({ proxyRules: 'http://proxy.test:80' }));
  expect(await request()).toBe(false);
});
