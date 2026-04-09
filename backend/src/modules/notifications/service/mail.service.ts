import {
  welcomeEmailTemplate,
  postFailedEmailTemplate,
  tokenExpiringSoonEmailTemplate,
  tokenExpiredEmailTemplate,
} from '../template/email.templates.js'
import transporter from '../../../config/nodemailer.js';
import { env } from '../../../config/env.js';


export const sendWelcomeEmail = async(name : string, email : string)=>{
const { subject, html, text } = welcomeEmailTemplate(name);
  try {
   await transporter.sendMail({
    from: `"LinkedPost" <${env.SENDER_EMAIL}>`, 
      to : email,
      text,
      subject,
      html
    })
  } catch (error) {
    console.error("Welcome email sending error ", error)
  }
}

export const sendPostFailedEmail = async (name : string,email : string, topicName : string, contentPreview : string, attemptedAt : string )=>{
const { subject, html, text } = postFailedEmailTemplate(
  name, topicName, contentPreview, attemptedAt
);
try {
   await transporter.sendMail({
    from: `"LinkedPost" <${env.SENDER_EMAIL}>`, 
      to : email,
      text,
      subject,
      html
    })
  } catch (error) {
    console.error("Post failed email sending error ", error)
  }

}

export const sendTokenExpiringSoonEmail = async (name : string, email : string, daysLeft : number, expiredDate : string)=>{
const { subject, html, text } = tokenExpiringSoonEmailTemplate(name, daysLeft, expiredDate)
try {
   await transporter.sendMail({
    from: `"LinkedPost" <${env.SENDER_EMAIL}>`, 
      to : email,
      text,
      subject,
      html
    })
  } catch (error) {
    console.error("token expiring soon email sending error ", error)
  }
}

export const sendTokenExpiredEmail = async (name : string, email : string, expiredDate : string, activeTopics : number, pendingPosts : number)=>{
const { subject, html, text } = tokenExpiredEmailTemplate(name, expiredDate, activeTopics, pendingPosts);
try {
   await transporter.sendMail({
    from: `"LinkedPost" <${env.SENDER_EMAIL}>`, 
      to : email,
      text,
      subject,
      html
    })
  } catch (error) {
    console.error("token expired  email sending error ", error)
  }
}

 

