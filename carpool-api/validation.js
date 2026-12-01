export function validText(value, maxLength) {
    return typeof value === 'string' && value.trim().length > 0 && value.length <= maxLength;
}

export function validPassword(value) {
    return validText(value, 72) && Buffer.byteLength(value, 'utf8') <= 72;
}
