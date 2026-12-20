
import api from "../../../lib/api";


const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:3000";

export const twoFactorService = {

    async twoFactorSetupPage(){
        const {data} = await api.post(`${API_BASE}/api/v2/auth/2fa/setup`,{},{withCredentials : true});  
        return data;
    },

    async verifyTwoFactor(token: string){
        const {data} = await api.post(`${API_BASE}/api/v2/auth/2fa/setup/verify`,{
            token
        },{withCredentials : true});
        return data;
    },

    async verifyTwoFactorLogin(type: string, token: string){
        const {data} = await api.post(`${API_BASE}/api/v2/auth/2fa/login/verify`,{type, token},{withCredentials : true});
        console.log(data);
        return data;
    },

    /** Request an email OTP so a passwordless user can verify sensitive 2FA actions */
    async requestDisableOtp(){
        const {data} = await api.post(`${API_BASE}/api/v2/auth/2fa/disable/request-otp`,{},{withCredentials : true});
        return data;
    },

    /** Generate fresh backup codes — verifyType: 'password' | 'otp', token: the password or OTP */
    async generateBackupCodes(verifyType: string, token: string){
        const {data} = await api.post(`${API_BASE}/api/v2/auth/2fa/backup-codes/regenerate`,{
            verifyType, token
        },{withCredentials : true});
        return data;
    },

    /** Disable 2FA — verifyType: 'password' | 'otp', token: the password or OTP */
    async disableTwoFactor(verifyType: string, token: string){
        const {data} = await api.post(`${API_BASE}/api/v2/auth/2fa/disable`,{
            verifyType, token
        },{withCredentials : true});
        console.log('data',data);
        
        return data;
    },
}
