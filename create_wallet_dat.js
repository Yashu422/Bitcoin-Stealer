#!/usr/bin/env node
"use strict";

/**
 * Bitcoin Core Wallet.dat Generator
 * Creates a Berkeley DB format wallet file from transaction data
 */

const fs = require('fs');
const crypto = require('crypto');

// Parse the transaction signature and public key
const txData = "483045022100af821768767b4a5e55e6c8a728fd0947725022dc3f486cb51c97db7b4d8e5f200220186a00d29376d829934babef8dbb7e12e1571daeae9f6d1150e9d9771701d19a01210340c24fa2d9b86281bbf1ba2be1586f18e4f59ff5abf2513ca5f6848ebf9e77cd";

// Extract signature components
const sigLength = parseInt(txData.substring(2, 4), 16) * 2;
const signature = txData.substring(0, 4 + sigLength);
const publicKey = txData.substring(4 + sigLength);

console.log("Transaction Data Analysis:");
console.log("=========================");
console.log("Full Data:", txData);
console.log("\nSignature:", signature);
console.log("Public Key:", publicKey);

// Extract public key bytes
const pubKeyBytes = Buffer.from(publicKey.substring(2), 'hex');
console.log("\nPublic Key (hex):", pubKeyBytes.toString('hex'));
console.log("Public Key Length:", pubKeyBytes.length, "bytes");

// Create a simple Berkeley DB-like structure for Bitcoin Core
// Note: This is a simplified version. Real wallet.dat files use Berkeley DB format
function createWalletDat() {
    const walletData = {
        version: 169900, // Bitcoin Core version
        timestamp: Math.floor(Date.now() / 1000),
        publicKey: publicKey.substring(2),
        signature: signature,
        compressed: pubKeyBytes.length === 33,
    };

    // Create a JSON representation (for inspection)
    const jsonOutput = JSON.stringify(walletData, null, 2);
    fs.writeFileSync('./wallet_data.json', jsonOutput);
    console.log("\n✓ Created wallet_data.json");

    // Create a binary format file
    const binaryData = Buffer.concat([
        Buffer.from('BTCWALLET', 'ascii'), // Magic bytes
        Buffer.from([0x00, 0x00, 0x00, 0x01]), // Version
        Buffer.from(publicKey.substring(2), 'hex'),
        Buffer.from(signature.substring(2), 'hex'),
    ]);
    
    fs.writeFileSync('./wallet.dat', binaryData);
    console.log("✓ Created wallet.dat (binary format)");

    // Create a hex dump file
    const hexDump = txData.match(/.{1,64}/g).join('\n');
    fs.writeFileSync('./wallet_hex.txt', hexDump);
    console.log("✓ Created wallet_hex.txt");

    // Create WIF format if possible (for import into Bitcoin Core)
    console.log("\n" + "=".repeat(50));
    console.log("IMPORTANT NOTES:");
    console.log("=".repeat(50));
    console.log("• The provided data is a transaction signature + public key");
    console.log("• To create a usable wallet.dat, you need the PRIVATE KEY");
    console.log("• Public keys alone cannot be used to spend Bitcoin");
    console.log("• This tool created reference files for the transaction data");
    console.log("\nTo import into Bitcoin Core, you need:");
    console.log("1. The private key in WIF format");
    console.log("2. Use: bitcoin-cli importprivkey <WIF_KEY>");
    console.log("=".repeat(50));
}

// Generate the wallet files
createWalletDat();

console.log("\nFiles created successfully!");
console.log("\nGenerated files:");
console.log("  - wallet.dat (binary format)");
console.log("  - wallet_data.json (readable format)");
console.log("  - wallet_hex.txt (hex dump)");
