const express = require('express');

const { getDaiTokenSnapshot } = require('../services/blockchainService');

const router = express.Router();

/**
 * @route    GET /api/tawsifApiTest
 * @desc     Fetches read-only data from the DAI ERC-20 contract on Ethereum mainnet
 *           through a public JSON-RPC provider.
 *           The caller supplies the wallet address as a query parameter.
 * @author   Tawsi
 * @access   public
 * @returns  {JSON} Contract metadata, total supply, and balance for the requested address
 */
router.get('/', async (req, res) => {
    try {
        const { address } = req.query;

        if (!address) {
            return res.status(400).json({
                success: false,
                message: 'Provide an Ethereum address using the address query parameter.',
                example: '/api/tawsifApiTest?address=0x0000000000000000000000000000000000000000',
            });
        }

        // The route accepts user input, then delegates contract reads to the service layer.
        const contractSnapshot = await getDaiTokenSnapshot(address);

        // The assessment asks for the result to be printed to the console.
        console.log('tawsifApiTest contract snapshot:', contractSnapshot);

        res.status(200).json({
            success: true,
            message: 'Successfully fetched on-chain data from a public smart contract.',
            data: contractSnapshot,
        });
    } catch (error) {
        console.error('tawsifApiTest failed:', error.message);

        const statusCode = error.message.includes('Invalid Ethereum address') ? 400 : 500;

        res.status(statusCode).json({
            success: false,
            message: 'Failed to fetch smart contract data.',
            error: error.message,
        });
    }
});

module.exports = router;
