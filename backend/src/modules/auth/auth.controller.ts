
import type { Request, Response } from 'express'
import crypto from 'node:crypto'
import {scalekit, REDIRECT_URI} from '../../config/scalekit.js'
 
import db from '../../db/db.js';
import users from '../../db/schema/user_schema.js'

import { eq } from 'drizzle-orm';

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
  req.session.save(async (err) => {
    if (err) return res.status(500).json({ error: 'Session error' });

    try {
      const org = await scalekit.organization.createOrganization( 'My Organization');

    if(!org){
      return res.status(400).json({
        success : false,
        msg :  "Failed to create org"
      })
    }
      req.session.pendingOrgId = org?.organization?.id as string;

      const authUrl = scalekit.getAuthorizationUrl(REDIRECT_URI, {
        scopes: ['openid', 'profile', 'email', 'offline_access'],
        state,
        prompt: 'create',
        organizationId: org?.organization?.id as string,   
      });

      res.redirect(authUrl);
    } catch (err) {
      console.error('Org creation failed:', err);
      return res.status(500).json({ error: 'Failed to create organization' });
    }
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
 
  

  if (!req.session.oauthState || state !== req.session.oauthState) {
    return res.status(403).json({ error: 'Invalid state parameter' });
  }

  try {
    const authResult = await scalekit.authenticateWithCode(code, REDIRECT_URI);

     
    const { user, accessToken, refreshToken } = authResult;

    req.session.user = user;

    const [existingUser] = await db
  .select()
  .from(users)
  .where(eq(users.email, authResult.user.email))
  .limit(1);

 

 if (existingUser) {
       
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
      });

      return req.session.save((err) => {
        if (err) return res.status(500).json({ error: 'Session save error' });
        return res.redirect(`${process.env.CLIENT_URL}/dashboard`);
      });
    }
  const orgId = req.session.pendingOrgId ?? "";
    await db.insert(users).values({
      name : user.name,
      email : user.email,
      scalekit_key : user.id,
      scalekit_org_id :  orgId,
      updated_at : new Date()
    })
     
    delete req.session.pendingOrgId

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

 