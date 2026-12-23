import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import cookieParser from 'cookie-parser';
import { createServer as createViteServer } from 'vite';
import {
  SESSION_COOKIE_NAME,
  STATE_COOKIE_NAME,
  consumeOAuthState,
  createOAuthState,
  deleteSession,
  getRedirectUri,
  getSession,
  isAllowedRequestOrigin,
  renderOAuthCallbackHtml,
  saveSession,
} from './server/oauthHelpers.ts';

const FACEBOOK_AUTHORIZE_URL = 'https://www.facebook.com/v19.0/dialog/oauth';
const FACEBOOK_TOKEN_URL = 'https://graph.facebook.com/v19.0/oauth/access_token';
const FACEBOOK_ME_URL = 'https://graph.facebook.com/v19.0/me';

// Single fixed administrator Google email (enforced on server + Firestore rules)
const ADMIN_EMAIL = 'truclinh3028@gmail.com';
const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB
const UPLOADS_DIR = path.resolve('uploads');

if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

function getFirebaseWebApiKey(): string | null {
  const fromEnv = process.env['FIREBASE_WEB_API_KEY'];
  if (fromEnv) return fromEnv;
  try {
    const configPath = path.resolve('firebase-applet-config.json');
    if (!fs.existsSync(configPath)) return null;
    const raw = JSON.parse(fs.readFileSync(configPath, 'utf8')) as { apiKey?: string };
    return typeof raw.apiKey === 'string' && raw.apiKey.length > 0 ? raw.apiKey : null;
  } catch {
    return null;
  }
}

async function verifyAdminBearerToken(authHeader: string | undefined): Promise<{ email: string } | null> {
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  const idToken = authHeader.slice('Bearer '.length).trim();
  if (!idToken || idToken.length > 4096) return null;

  const apiKey = getFirebaseWebApiKey();
  if (!apiKey) return null;

  try {
    const resp = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken }),
      },
    );
    if (!resp.ok) return null;
    const data = (await resp.json()) as {
      users?: Array<{ email?: string; emailVerified?: boolean }>;
    };
    const account = data.users?.[0];
    if (
      account?.email?.toLowerCase() === ADMIN_EMAIL &&
      account.emailVerified === true
    ) {
      return { email: account.email.toLowerCase() };
    }
    return null;
  } catch {
    return null;
  }
}

function detectImageType(buffer: Buffer): { ext: string; mimeType: string } | null {
  if (buffer.length < 12) return null;
  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return { ext: 'jpg', mimeType: 'image/jpeg' };
  }
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47
  ) {
    return { ext: 'png', mimeType: 'image/png' };
  }
  // GIF: 47 49 46 38
  if (
    buffer[0] === 0x47 &&
    buffer[1] === 0x49 &&
    buffer[2] === 0x46 &&
    buffer[3] === 0x38
  ) {
    return { ext: 'gif', mimeType: 'image/gif' };
  }
  // WebP: RIFF....WEBP
  if (
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return { ext: 'webp', mimeType: 'image/webp' };
  }
  return null;
}

const app = express();
// Nginx terminates TLS upstream and forwards X-Forwarded-Proto: https.
app.set('trust proxy', 1);
app.use(express.json({ limit: '8mb' }));
app.use(cookieParser());

// Serve uploaded cover images with nosniff protection
app.use(
  '/uploads',
  express.static(UPLOADS_DIR, {
    fallthrough: false,
    dotfiles: 'deny',
    setHeaders: (res) => {
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    },
  }),
);

const BASE_COOKIE_OPTIONS = {
  httpOnly: true,
  secure: true,
  sameSite: 'none' as const,
  path: '/',
};

const STATE_COOKIE_BASE = {
  httpOnly: true,
  secure: true,
  sameSite: 'none' as const,
  path: '/auth/callback',
};

// Admin-verified image upload endpoint (no IAM or service-role key exposed)
app.post('/api/admin/upload', async (req, res) => {
  const admin = await verifyAdminBearerToken(req.headers.authorization);
  if (!admin) {
    res.status(403).json({ error: 'Chỉ tài khoản quản trị được phép tải ảnh lên.' });
    return;
  }

  const dataUrl = typeof req.body?.['dataUrl'] === 'string' ? req.body['dataUrl'] : '';
  const match = dataUrl.match(/^data:image\/(jpeg|jpg|png|webp|gif);base64,([A-Za-z0-9+/=]+)$/);
  if (!match) {
    res.status(400).json({ error: 'Định dạng ảnh không hợp lệ. Chỉ hỗ trợ JPG, PNG, WebP, GIF.' });
    return;
  }

  const buffer = Buffer.from(match[2], 'base64');
  if (buffer.length === 0 || buffer.length > MAX_UPLOAD_BYTES) {
    res.status(400).json({ error: 'Kích thước ảnh phải nhỏ hơn 5 MB.' });
    return;
  }

  const detected = detectImageType(buffer);
  if (!detected) {
    res.status(400).json({ error: 'Nội dung tệp không khớp định dạng ảnh hợp lệ.' });
    return;
  }

  const filename = `${crypto.randomUUID()}.${detected.ext}`;
  const targetPath = path.resolve(UPLOADS_DIR, filename);
  if (!targetPath.startsWith(UPLOADS_DIR + path.sep)) {
    res.status(400).json({ error: 'Đường dẫn tệp không hợp lệ.' });
    return;
  }

  try {
    fs.writeFileSync(targetPath, buffer);
    res.status(201).json({
      url: `/uploads/${filename}`,
      filename,
      mimeType: detected.mimeType,
      sizeBytes: buffer.length,
      uploadedBy: admin.email,
    });
  } catch (err) {
    console.error('Upload write error:', err);
    res.status(500).json({ error: 'Không thể lưu tệp ảnh. Vui lòng thử lại.' });
  }
});

// Admin-verified upload deletion endpoint
app.delete('/api/admin/upload/:filename', async (req, res) => {
  const admin = await verifyAdminBearerToken(req.headers.authorization);
  if (!admin) {
    res.status(403).json({ error: 'Chỉ tài khoản quản trị được phép xóa ảnh.' });
    return;
  }

  const rawName = String(req.params['filename'] || '');
  if (!/^[a-f0-9\-]+\.(jpg|png|webp|gif)$/i.test(rawName)) {
    res.status(400).json({ error: 'Tên tệp không hợp lệ.' });
    return;
  }

  const targetPath = path.resolve(UPLOADS_DIR, rawName);
  if (!targetPath.startsWith(UPLOADS_DIR + path.sep)) {
    res.status(400).json({ error: 'Đường dẫn tệp không hợp lệ.' });
    return;
  }

  try {
    if (fs.existsSync(targetPath)) {
      fs.unlinkSync(targetPath);
    }
    res.json({ ok: true });
  } catch (err) {
    console.error('Upload delete error:', err);
    res.status(500).json({ error: 'Không thể xóa tệp ảnh.' });
  }
});

// 1. Return official Facebook OAuth authorization URL and bind CSRF state nonce cookie
app.get('/api/auth/facebook/url', (_req, res) => {
  const appId = process.env['FACEBOOK_APP_ID'];
  const appSecret = process.env['FACEBOOK_APP_SECRET'];
  if (!appId || !appSecret) {
    res.status(400).json({
      configured: false,
      error:
        'Đăng nhập Facebook chưa được cấu hình. Vui lòng thiết lập FACEBOOK_APP_ID và FACEBOOK_APP_SECRET trong Settings > Secrets.',
    });
    return;
  }

  const { state, nonce } = createOAuthState();
  res.cookie(STATE_COOKIE_NAME, nonce, {
    ...STATE_COOKIE_BASE,
    maxAge: 10 * 60 * 1000,
  });

  const params = new URLSearchParams({
    client_id: appId,
    redirect_uri: getRedirectUri('/auth/callback'),
    response_type: 'code',
    scope: 'public_profile,email',
    state,
  });

  res.json({ url: `${FACEBOOK_AUTHORIZE_URL}?${params.toString()}` });
});

// 2. Callback handler for Facebook OAuth (supports both with and without trailing slash)
app.get(['/auth/callback', '/auth/callback/'], async (req, res) => {
  const error =
    typeof req.query['error_description'] === 'string'
      ? req.query['error_description']
      : typeof req.query['error'] === 'string'
        ? req.query['error']
        : undefined;
  const code = typeof req.query['code'] === 'string' ? req.query['code'] : undefined;
  const state = typeof req.query['state'] === 'string' ? req.query['state'] : undefined;
  const stateNonce = req.cookies?.[STATE_COOKIE_NAME] as string | undefined;

  res.clearCookie(STATE_COOKIE_NAME, STATE_COOKIE_BASE);

  if (error || !code || !consumeOAuthState(state, stateNonce)) {
    res
      .status(400)
      .type('html')
      .send(renderOAuthCallbackHtml(false, error || 'Phiên xác thực không hợp lệ hoặc đã hết hạn.'));
    return;
  }

  try {
    const tokenParams = new URLSearchParams({
      client_id: process.env['FACEBOOK_APP_ID'] || '',
      client_secret: process.env['FACEBOOK_APP_SECRET'] || '',
      redirect_uri: getRedirectUri('/auth/callback'),
      code,
    });

    const tokenResp = await fetch(`${FACEBOOK_TOKEN_URL}?${tokenParams.toString()}`, {
      method: 'GET',
      headers: { Accept: 'application/json' },
    });

    const tokenData = (await tokenResp.json()) as {
      access_token?: string;
      error?: { message?: string };
    };

    if (!tokenResp.ok || !tokenData.access_token) {
      throw new Error(tokenData.error?.message || 'Không thể trao đổi mã xác thực Facebook.');
    }

    const profileParams = new URLSearchParams({
      fields: 'id,name,email,picture.type(large)',
      access_token: tokenData.access_token,
    });

    const profileResp = await fetch(`${FACEBOOK_ME_URL}?${profileParams.toString()}`, {
      method: 'GET',
      headers: { Accept: 'application/json' },
    });

    const profileData = (await profileResp.json()) as {
      id?: string;
      name?: string;
      email?: string;
      picture?: { data?: { url?: string } };
    };

    if (!profileResp.ok || !profileData.id) {
      throw new Error('Không thể tải thông tin hồ sơ từ Facebook.');
    }

    const pictureRaw = profileData.picture?.data?.url;
    const safePictureUrl =
      pictureRaw && (pictureRaw.startsWith('https://') || pictureRaw.startsWith('http://'))
        ? pictureRaw
        : null;

    const sessionId = crypto.randomBytes(32).toString('hex');
    saveSession(sessionId, tokenData.access_token, {
      id: profileData.id,
      provider: 'facebook',
      name: profileData.name || 'Quý khách Hoàng gia',
      email: profileData.email || null,
      pictureUrl: safePictureUrl,
    });

    res.cookie(SESSION_COOKIE_NAME, sessionId, {
      ...BASE_COOKIE_OPTIONS,
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });
    res.type('html').send(renderOAuthCallbackHtml(true));
  } catch (err) {
    console.error('Facebook OAuth callback error:', err);
    res
      .status(500)
      .type('html')
      .send(renderOAuthCallbackHtml(false, 'Quá trình xác thực Facebook gặp sự cố. Vui lòng thử lại.'));
  }
});

// 3. Session status (never exposes OAuth access tokens to the client)
app.get('/api/auth/status', (req, res) => {
  const sid = req.cookies?.[SESSION_COOKIE_NAME] as string | undefined;
  const session = getSession(sid);
  const facebookConfigured = Boolean(
    process.env['FACEBOOK_APP_ID'] && process.env['FACEBOOK_APP_SECRET'],
  );

  res.json({
    connected: Boolean(session),
    user: session ? session.user : null,
    configured: {
      facebook: facebookConfigured,
    },
  });
});

// 4. Logout endpoint with strict Origin verification for SameSite=None cookie mutations
app.post('/api/auth/logout', (req, res) => {
  if (!isAllowedRequestOrigin(req.headers.origin)) {
    res.status(403).json({ error: 'Forbidden origin' });
    return;
  }
  const sid = req.cookies?.[SESSION_COOKIE_NAME] as string | undefined;
  deleteSession(sid);
  res.clearCookie(SESSION_COOKIE_NAME, BASE_COOKIE_OPTIONS);
  res.json({ ok: true });
});

async function startServer() {
  const port = Number(process.env['PORT'] || 3000);
  if (process.env['NODE_ENV'] !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve('dist');
    app.use(express.static(distPath));
    app.get(/.*/, (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }
  app.listen(port, '0.0.0.0', () => {
    console.log(`GOLDEN APPLE server listening on http://0.0.0.0:${port}`);
  });
}

startServer();
