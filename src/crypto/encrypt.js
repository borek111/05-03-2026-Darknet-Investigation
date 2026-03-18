const crypto = require('crypto');

const algo = 'aes-256-cbc';
const Crypto_key = process.env.CRYPTO_KEY;

function getKey() {
    if (!Crypto_key) throw new Error('CRYPTO_KEY is missing');
    const key = Buffer.from(Crypto_key.trim(), 'hex');
    if (key.length !== 32) throw new Error(`Key length ${key.length} is invalid`);
    return key;
}

function encrypt(text) {
    const iv = crypto.randomBytes(16);
    const cipher = crypto.createCipheriv(algo, getKey(), iv);
    const encrypted = Buffer.concat([cipher.update(text, 'utf8'), cipher.final()]);
    return iv.toString('hex') + ':' + encrypted.toString('hex');
}

function decrypt(data) {
    const [ivHex, encryptedHex] = data.split(':');
    const decipher = crypto.createDecipheriv(algo, getKey(), Buffer.from(ivHex, 'hex'));
    return Buffer.concat([
        decipher.update(Buffer.from(encryptedHex, 'hex')),
        decipher.final()
    ]).toString('utf8');
}

module.exports = { encrypt, decrypt };
