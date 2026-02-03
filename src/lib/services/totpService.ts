import * as OTPAuth from 'otpauth'
import QRCode from 'qrcode'

const APP_NAME = 'WealthCheck'

export interface TOTPSetupData {
  secret: string
  qrCodeUrl: string
  otpauthUrl: string
}

export function generateTOTPSecret(): string {
  // Generate a random secret
  const secret = new OTPAuth.Secret({ size: 20 })
  return secret.base32
}

export function createTOTP(secret: string, email: string): OTPAuth.TOTP {
  return new OTPAuth.TOTP({
    issuer: APP_NAME,
    label: email,
    algorithm: 'SHA1',
    digits: 6,
    period: 30,
    secret: OTPAuth.Secret.fromBase32(secret),
  })
}

export function verifyTOTPCode(secret: string, email: string, code: string): boolean {
  const totp = createTOTP(secret, email)
  const delta = totp.validate({ token: code, window: 1 })
  return delta !== null
}

export async function generateQRCode(secret: string, email: string): Promise<string> {
  const totp = createTOTP(secret, email)
  const otpauthUrl = totp.toString()

  try {
    const qrCodeUrl = await QRCode.toDataURL(otpauthUrl, {
      width: 256,
      margin: 2,
      color: {
        dark: '#000000',
        light: '#ffffff',
      },
    })
    return qrCodeUrl
  } catch (error) {
    console.error('Error generating QR code:', error)
    throw error
  }
}

export async function setupTOTP(email: string): Promise<TOTPSetupData> {
  const secret = generateTOTPSecret()
  const totp = createTOTP(secret, email)
  const otpauthUrl = totp.toString()
  const qrCodeUrl = await generateQRCode(secret, email)

  return {
    secret,
    qrCodeUrl,
    otpauthUrl,
  }
}

export function getCurrentCode(secret: string, email: string): string {
  const totp = createTOTP(secret, email)
  return totp.generate()
}
