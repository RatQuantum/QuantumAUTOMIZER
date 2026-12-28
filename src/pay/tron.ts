// Payments go straight to this wallet on the Tron network. Nobody holds the money in between.
export const WALLET = 'TGkKXXfcTMHNefdGMwnNwGmArANynuw3Pg';
// The official USDT contract on Tron. It has six decimals.
export const USDT = 'TR7NHqjeKQxGTCi8q8ZY4pL8otSzgjLj6t';
const MAINNET = '0x2b6653dc';
const FEE_LIMIT = 100_000_000; // the most a transfer may cost: 100 TRX, counted in millionths

export const proofLink = (id: string) => `https://tronscan.org/#/transaction/${id}`;

type Param = { type: 'address' | 'uint256'; value: string };
interface TronWeb {
  transactionBuilder: {
    triggerConstantContract(contract: string, call: string, options: object, params: Param[], from: string): Promise<{ constant_result?: string[] }>;
    triggerSmartContract(contract: string, call: string, options: object, params: Param[], from: string): Promise<{ result?: { result?: boolean }; transaction: unknown }>;
  };
  trx: { sign(transaction: unknown): Promise<{ txID: string }>; sendRawTransaction(signed: unknown): Promise<{ result?: boolean; txid?: string }> };
}
interface TronProvider {
  request<T>(call: { method: string; params?: unknown }): Promise<T>;
  tronWeb?: TronWeb | false;
}

// TronLink and other Tron wallets place themselves here, in the browser or in the browser inside their app.
export const wallet = () => (window as unknown as { tron?: TronProvider }).tron ?? null;

export type Trouble = 'refused' | 'network' | 'balance' | 'unknown';
export class PayError extends Error {
  constructor(public trouble: Trouble) { super(trouble); }
}

const refused = (e: unknown) => {
  const { code, message } = (e ?? {}) as { code?: number; message?: string };
  return code === 4001 || /cancel|declin|denied|reject/i.test(String(message ?? e));
};

/** Asks the visitor's own wallet to send the amount in USDT. Returns the number of the transaction. */
export async function sendUsdt(dollars: number): Promise<string> {
  const tron = wallet();
  if (!tron) throw new PayError('unknown');
  try {
    const [from] = await tron.request<string[]>({ method: 'eth_requestAccounts' });
    if ((await tron.request<string>({ method: 'eth_chainId' })) !== MAINNET) {
      try { await tron.request({ method: 'wallet_switchEthereumChain', params: [{ chainId: MAINNET }] }); } catch { throw new PayError('network'); }
      if ((await tron.request<string>({ method: 'eth_chainId' })) !== MAINNET) throw new PayError('network');
    }
    const web = tron.tronWeb;
    if (!from || !web) throw new PayError('unknown');

    const units = BigInt(dollars) * 1_000_000n;
    const held = await web.transactionBuilder.triggerConstantContract(USDT, 'balanceOf(address)', {}, [{ type: 'address', value: from }], from);
    if (held.constant_result?.[0] && BigInt(`0x${held.constant_result[0]}`) < units) throw new PayError('balance');

    const built = await web.transactionBuilder.triggerSmartContract(USDT, 'transfer(address,uint256)', { feeLimit: FEE_LIMIT }, [{ type: 'address', value: WALLET }, { type: 'uint256', value: units.toString() }], from);
    if (!built.result?.result) throw new PayError('unknown');
    const signed = await web.trx.sign(built.transaction);
    const sent = await web.trx.sendRawTransaction(signed);
    if (!sent.result) throw new PayError('unknown');
    return sent.txid ?? signed.txID;
  } catch (e) {
    if (e instanceof PayError) throw e;
    throw new PayError(refused(e) ? 'refused' : 'unknown');
  }
}
