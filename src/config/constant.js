
const EthMainnet = "https://mainnet.infura.io/v3/758874998f5bd0c393da094e1967a72b"
const PolygonMainnet = "https://polygon-mainnet.infura.io/v3/758874998f5bd0c393da094e1967a72b"
const BscMainnet = "https://bsc-dataseed.binance.org"
const ArbitrumMainnet = "https://arb1.arbitrum.io/rpc"
const Avalanche = "https://api.avax.network/ext/bc/C/rpc"
const Fantom = "https://rpcapi.fantom.network"
const Harmony = "https://api.harmony.one"
const Heco = "https://http-mainnet.hecochain.com"
const Klay = "https://node-api.klaytn.com"
const Matic = "https://rpc-mainnet.maticvigil.com"
const Moonbeam = "https://rpc.testnet.moonbeam.network"
const Optimism = "https://mainnet.optimism.io"
const Palm = "https://palm-mainnet.infura.io/v3/758874998f5bd0c393da094e1967a72b"
const Ronin = "https://api.roninchain.com"
const xDai = "https://rpc.xdaichain.com"

// Public RPC endpoint and contract metadata used by the assessment API.
const PublicEthereumRpc = 'https://ethereum-rpc.publicnode.com'
const DaiContractAddress = '0x6B175474E89094C44Da98b954EedeAC495271d0F'

// Standard ERC-20 selectors used for low-level eth_call requests.
const Erc20NameSelector = '0x06fdde03'
const Erc20SymbolSelector = '0x95d89b41'
const Erc20DecimalsSelector = '0x313ce567'
const Erc20TotalSupplySelector = '0x18160ddd'
const Erc20BalanceOfSelector = '0x70a08231'

module.exports =  {
  EthMainnet,
  PolygonMainnet,
  BscMainnet,
  ArbitrumMainnet,
  Avalanche,
  Fantom,
  Harmony,
  Heco,
  Klay,
  Matic,
  Moonbeam,
  Optimism,
  Palm,
  Ronin,
  xDai,
  PublicEthereumRpc,
  DaiContractAddress,
  Erc20NameSelector,
  Erc20SymbolSelector,
  Erc20DecimalsSelector,
  Erc20TotalSupplySelector,
  Erc20BalanceOfSelector
};
