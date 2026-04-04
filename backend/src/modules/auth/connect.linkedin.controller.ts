import type { Request, Response } from "express";
import crypto from 'node:crypto'
import { env } from "../../config/env.js";

export const initiateLinkedInConnect = (req:Request, res : Response)=>{

    if(!req.user?.id){
        return res.status(401).json({
            success : false,
            msg : "Unauthorized"
        })
    }

    const state = crypto.randomBytes(32).toString('hex');
    req.session.oauthState = state;

    req.session.pendingUserId = req.user?.id;

    const params = new URLSearchParams({
    response_type: 'code',
    client_id:     env.LINKEDIN_CLIENT_ID,
    redirect_uri:  env.LINKEDIN_CONNECT_REDIRECT_URI,  // different from login callback
    state,
    scope:         'openid profile email w_member_social',
  });

   req.session.save((err) => {
    if (err) return res.status(500).json({ error: 'Session error' })
    res.redirect(`https://www.linkedin.com/oauth/v2/authorization?${params}`)
  })
}