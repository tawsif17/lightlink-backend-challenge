const axios = require('axios');
const {
    PublicEthereumRpc,
    DaiContractAddress,
    Erc20NameSelector,
    Erc20SymbolSelector,
    Erc20DecimalsSelector,
    Erc20TotalSupplySelector,
    Erc20BalanceOfSelector,
} = require('../config/constant');

// Allowing an env override keeps the code portable if the reviewer wants to swap providers.
const ETH_RPC_URL = process.env.ETH_RPC_URL || PublicEthereumRpc;

// Checks that the RPC result is a valid hex string.
function assertHexResult(hexValue, methodName) {
    if (typeof hexValue !== 'string' || !hexValue.startsWith('0x')) {
        throw new Error(`Unexpected hex response for ${methodName}`);
    }
}

// Converts a hex to a BigInt number.
function decodeUint256(hexValue, methodName) {
    assertHexResult(hexValue, methodName);
    return BigInt(hexValue);
}

// Converts an ABI-encoded string response into plain text.
function decodeAbiString(hexValue, methodName) {
    assertHexResult(hexValue, methodName);

    const normalized = hexValue.slice(2);

    if (normalized.length < 128) {
        throw new Error(`Unexpected ABI string response for ${methodName}`);
    }

    // Dynamic ABI strings are returned as: offset | length | data.
    const stringLength = Number(BigInt(`0x${normalized.slice(64, 128)}`));
    const stringDataStart = 128;
    const stringDataEnd = stringDataStart + (stringLength * 2);
    const stringData = normalized.slice(stringDataStart, stringDataEnd);

    return Buffer.from(stringData, 'hex').toString('utf8');
}

// Validates and cleans an Ethereum address provided by the user.
function normalizeAddress(address) {
    if (typeof address !== 'string') {
        throw new Error('Address must be a string.');
    }

    const trimmedAddress = address.trim();

    if (!/^0x[a-fA-F0-9]{40}$/.test(trimmedAddress)) {
        throw new Error('Invalid Ethereum address format. Provide a 20-byte hex address.');
    }

    return trimmedAddress;
}

// Builds the encoded input data for the ERC-20 balanceOf(address) call.
function encodeAddressForBalanceOf(address) {
    const normalizedAddress = normalizeAddress(address);
    const addressWithoutPrefix = normalizedAddress.slice(2).toLowerCase();

    // Solidity ABI encodes addresses as 32-byte values left-padded with zeros.
    return `${Erc20BalanceOfSelector}${addressWithoutPrefix.padStart(64, '0')}`;
}

// Formats a raw token amount using the token decimals.
function formatUnits(value, decimals) {
    const negative = value < 0n;
    const absoluteValue = negative ? -value : value;
    const divisor = 10n ** decimals;
    const whole = absoluteValue / divisor;
    const fraction = absoluteValue % divisor;

    if (fraction === 0n) {
        return `${negative ? '-' : ''}${whole.toString()}`;
    }

    const paddedFraction = fraction.toString().padStart(Number(decimals), '0');
    const trimmedFraction = paddedFraction.replace(/0+$/, '');

    return `${negative ? '-' : ''}${whole.toString()}.${trimmedFraction}`;
}

// Sends a JSON-RPC request to the Ethereum provider.
async function rpcCall(method, params) {
    const response = await axios.post(
        ETH_RPC_URL,
        {
            jsonrpc: '2.0',
            id: 1,
            method,
            params,
        },
        {
            headers: {
                'Content-Type': 'application/json',
            },
            timeout: 10000,
        }
    );

    if (response.data.error) {
        throw new Error(`RPC error: ${response.data.error.message}`);
    }

    return response.data.result;
}

// Reads a uint256 value from a smart contract using eth_call.
async function readContractUint256(contractAddress, data, methodName) {
    const result = await rpcCall('eth_call', [
        {
            to: contractAddress,
            data,
        },
        'latest',
    ]);

    return decodeUint256(result, methodName);
}

// Reads a string value from a smart contract using eth_call.
async function readContractString(contractAddress, data, methodName) {
    const result = await rpcCall('eth_call', [
        {
            to: contractAddress,
            data,
        },
        'latest',
    ]);

    return decodeAbiString(result, methodName);
}

// Fetches DAI token details and the balance for the requested address.
async function getDaiTokenSnapshot(address) {
    const normalizedAddress = normalizeAddress(address);

    // Read metadata and the requested wallet balance from the same ERC-20 contract.
    const [name, symbol, decimals, totalSupply, balance] = await Promise.all([
        readContractString(DaiContractAddress, Erc20NameSelector, 'name'),
        readContractString(DaiContractAddress, Erc20SymbolSelector, 'symbol'),
        readContractUint256(DaiContractAddress, Erc20DecimalsSelector, 'decimals'),
        readContractUint256(DaiContractAddress, Erc20TotalSupplySelector, 'totalSupply'),
        readContractUint256(
            DaiContractAddress,
            encodeAddressForBalanceOf(normalizedAddress),
            'balanceOf'
        ),
    ]);

    return {
        network: 'ethereum-mainnet',
        contractAddress: DaiContractAddress,
        name,
        symbol,
        decimals: Number(decimals),
        totalSupplyRaw: totalSupply.toString(),
        totalSupplyFormatted: formatUnits(totalSupply, decimals),
        requestedAddress: normalizedAddress,
        balanceRaw: balance.toString(),
        balanceFormatted: formatUnits(balance, decimals),
        rpcUrl: ETH_RPC_URL,
    };
}

module.exports = {
    getDaiTokenSnapshot,
};
