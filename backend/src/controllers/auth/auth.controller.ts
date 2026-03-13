
import type { Request, Response } from 'express'
import crypto from 'node:crypto'
import {scalekit, REDIRECT_URI} from '../../config/scalekit.js'
import { log } from 'node:console';


 

export const login = (req: Request, res: Response) => {
  const state = crypto.randomBytes(32).toString('hex');

  req.session.oauthState = state;
  req.session.save((err) => {
    if (err) {
      console.error('Session save error:', err);
      return res.status(500).json({ error: 'Session error' });
    }

    const authUrl = scalekit.getAuthorizationUrl(REDIRECT_URI, {
      scopes: ['openid', 'profile', 'email', 'offline_access'],
      state,
      prompt: 'login',
    });

    res.redirect(authUrl);
  });
};

export const register = (req: Request, res: Response) => {
  const state = crypto.randomBytes(32).toString('hex');

  req.session.oauthState = state;
  req.session.save((err) => {
    if (err) return res.status(500).json({ error: 'Session error' });

    const authUrl = scalekit.getAuthorizationUrl(REDIRECT_URI, {
      scopes: ['openid', 'profile', 'email', 'offline_access'],
      state,
      prompt: 'create',
    });

    res.redirect(authUrl);
  });
};

export const callback = async (req: Request, res: Response) => {
  const { code, state, error, error_description } = req.query as Record<string, string | undefined>;

  
  if (error) {
    return res.redirect(`/login?error=${encodeURIComponent(error_description ?? 'unknown_error')}`);
  }

 
  if (!code || !state) {
    return res.status(400).json({ error: 'Missing code or state parameter' });
  }
 
  console.log('Returned state :', state);
  console.log('Session state  :', req.session.oauthState);

  if (!req.session.oauthState || state !== req.session.oauthState) {
    return res.status(403).json({ error: 'Invalid state parameter' });
  }

  try {
    const authResult = await scalekit.authenticateWithCode(code, REDIRECT_URI);
    const { user, accessToken, refreshToken } = authResult;

    req.session.user = user;
     
 res.cookie('access_token', accessToken, {
      httpOnly: false,        
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 5 * 60 * 1000, 
    });

    
    res.cookie('refresh_token', refreshToken, {
      httpOnly: true,                   
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/auth/refresh',             
      maxAge: 30 * 24 * 60 * 60 * 1000,  
    })

    req.session.save((err) => {
      if (err) return res.status(500).json({ error: 'Session save error' });
      res.redirect(`${process.env.CLIENT_URL}/dashboard`);
    });
  } catch (err) {
    console.error('Code exchange failed:', err);
    res.redirect('/login?error=auth_failed');
  }
};

export const refreshToken = async (req: Request, res: Response) => {
  const token = req.cookies?.refresh_token;

  if (!token) {
    return res.status(401).json({ error: 'No refresh token found' });
  }

  try {
    const result = await scalekit.refreshAccessToken(token)

    res.cookie('access_token', result.accessToken, {
      httpOnly: false,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 5 * 60 * 1000,
    });

    return res.json({ message: 'Token refreshed' });
  } catch (err) {
  
    res.clearCookie('access_token');
    res.clearCookie('refresh_token');
    return res.status(401).json({ error: 'Session expired, please login again' });
  }
};

export const logout = (req: Request, res: Response) => {
  req.session.destroy(() => {
    res.clearCookie('connect.sid');
    res.clearCookie('access_token');
    res.clearCookie('refresh_token', { path: '/auth/refresh' });  
    res.redirect('/');
  });
};

 